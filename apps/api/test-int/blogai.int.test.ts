// Limits on the admin blog AI helper: a burst limit per admin and a daily cap for all
// admins, both checked before the AI provider is called. The provider is stubbed; nothing
// leaves the machine.
import assert from 'node:assert/strict';
import { randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { after, before, test } from 'node:test';
import { account, auditLog, rateCounters, tenants, user } from '@eqence/db';
import { and, eq, inArray } from 'drizzle-orm';

process.env.BETTER_AUTH_SECRET ||= 'test-only-secret-not-used-for-anything-real';
process.env.AI_PROVIDER = 'openai';
process.env.OPENAI_API_KEY ||= 'test-key';

const outside: string[] = [];
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: any, init?: any) => {
  const url = new URL(String(input));
  if (url.origin === 'https://api.openai.com' || url.origin === 'https://api.anthropic.com') {
    outside.push(url.pathname);
    return new Response(JSON.stringify({
      id: 'chatcmpl-test', object: 'chat.completion', created: 0, model: 'gpt-4o',
      choices: [{ index: 0, finish_reason: 'stop', message: { role: 'assistant', content: 'Stub title one\nStub title two' } }],
      usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  return realFetch(input, init);
}) as typeof fetch;

const { app } = await import('../src/app');
const { db, pool } = await import('../src/db');
const { BLOG_AI_LIMITS } = await import('../src/cms');

const ORIGIN = 'https://www.eqence.com';
const tag = randomBytes(4).toString('hex');
const ids: string[] = [];
const cookies: Record<string, string> = {};

async function makeAdmin(name: string) {
  const id = `blogai-${tag}-${name}`, email = `${id}@example.invalid`;
  const pw = `Pw-${randomBytes(10).toString('hex')}!`, salt = randomBytes(16).toString('hex');
  await db.insert(user).values({ id, name, email, emailVerified: true, role: 'admin' });
  await db.insert(account).values({ id: randomUUID(), accountId: id, providerId: 'credential', userId: id, password: `c2c-scrypt$${salt}:${scryptSync(pw, salt, 64).toString('hex')}` });
  ids.push(id);
  const r = await app.request('/api/auth/sign-in/email', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: ORIGIN }, body: JSON.stringify({ email, password: pw }) });
  assert.equal(r.status, 200, `sign in ${name}`);
  cookies[name] = r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  // Two factor setup is tested in admin2fa.int.test.ts; here it is marked as done.
  await db.update(user).set({ twoFactorEnabled: true }).where(eq(user.id, id));
}

const ask = (who: string, body: unknown = { action: 'titles', topic: 'Replying to reviews' }) => app.request('/api/v1/admin/blog-ai', {
  method: 'POST', headers: { cookie: cookies[who], Origin: ORIGIN, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});
const D = BLOG_AI_LIMITS.daily, M = BLOG_AI_LIMITS.perAdmin;
const clearDaily = () => db.delete(rateCounters).where(and(eq(rateCounters.bucket, D.bucket), eq(rateCounters.key, D.key)));

before(async () => { await clearDaily(); await makeAdmin('a'); await makeAdmin('b'); });

after(async () => {
  await clearDaily();
  await db.delete(rateCounters).where(and(eq(rateCounters.bucket, M.bucket), inArray(rateCounters.key, ids)));
  await db.delete(auditLog).where(inArray(auditLog.actorUserId, ids));
  await db.delete(tenants).where(inArray(tenants.ownerUserId, ids));
  await db.delete(user).where(inArray(user.id, ids));
  await pool.end();
  globalThis.fetch = realFetch;
});

test('a request that fails validation does not count and never reaches the AI provider', async () => {
  const before = outside.length;
  assert.equal((await ask('a', { action: 'write_my_essay' })).status, 400);
  assert.equal((await ask('a', { action: 'full_post', length: 'huge' })).status, 400);
  assert.equal(outside.length, before);
  const [row] = await db.select().from(rateCounters).where(and(eq(rateCounters.bucket, M.bucket), eq(rateCounters.key, ids[0])));
  assert.equal(row, undefined);
});

test('burst limit per admin, checked before the AI provider; another admin is unaffected', async () => {
  const before = outside.length;
  const statuses: number[] = [];
  for (let i = 0; i < M.max + 2; i++) statuses.push((await ask('a')).status);
  assert.deepEqual(statuses, [...Array(M.max).fill(200), 429, 429]);
  assert.equal(outside.length - before, M.max, 'a limited request never reaches the AI provider');
  const r = await ask('a');
  assert.match(((await r.json()) as { error: string }).error, /wait a minute/);
  assert.equal((await ask('b')).status, 200, 'admin b has their own burst limit');
});

test('daily cap for all admins together', async () => {
  await db.update(rateCounters).set({ count: D.max }).where(and(eq(rateCounters.bucket, D.bucket), eq(rateCounters.key, D.key)));
  const before = outside.length;
  const r = await ask('b');
  assert.equal(r.status, 429);
  assert.match(((await r.json()) as { error: string }).error, /daily limit/);
  assert.equal(outside.length, before, 'the AI provider is not called once the day is used up');
});

test('the limits stay generous enough for one full post at a time', () => {
  assert.ok(M.max >= 8, 'a post needs about eight calls, three of them at once');
  assert.ok(D.max >= M.max * 10);
});
