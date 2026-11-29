// Limits on merchant writes that reach an outside service or queue work: connecting a
// Judge.me store (each attempt is a token check against Judge.me), queuing a sync and
// drafting an AI reply. Judge.me and the AI provider are stubbed; nothing leaves the machine.
import assert from 'node:assert/strict';
import { randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { after, before, test } from 'node:test';
import { account, connections, interactions, outbox, rateCounters, tenants, user } from '@eqence/db';
import { and, eq, inArray, sql } from 'drizzle-orm';

process.env.BETTER_AUTH_SECRET ||= 'test-only-secret-not-used-for-anything-real';
process.env.OPENAI_API_KEY ||= 'test-key';

const outside: string[] = [];
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: any, init?: any) => {
  const url = new URL(String(input));
  if (url.origin === 'https://api.judge.me' || url.origin === 'https://api.openai.com') {
    outside.push(`${url.origin}${url.pathname}`);
    return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  return realFetch(input, init);
}) as typeof fetch;

const { app } = await import('../src/app');
const { db, pool } = await import('../src/db');
const { WRITE_LIMITS } = await import('../src/routes');

const ORIGIN = 'https://www.eqence.com';
const id = `limits-${randomUUID()}`;
const password = `Pw-${randomBytes(10).toString('hex')}!`;
let cookie = '';
let tenantId = '';
const connIds: string[] = [];

const req = (method: string, path: string, body?: unknown) => app.request(path, {
  method, headers: { Origin: ORIGIN, cookie, 'Content-Type': 'application/json' },
  body: body === undefined ? undefined : JSON.stringify(body),
});

before(async () => {
  const salt = randomBytes(16).toString('hex');
  await db.insert(user).values({ id, name: 'Limits Store', email: `${id}@example.invalid`, emailVerified: true });
  await db.insert(account).values({ id: randomUUID(), accountId: id, providerId: 'credential', userId: id, password: `c2c-scrypt$${salt}:${scryptSync(password, salt, 64).toString('hex')}` });
  const [t] = await db.insert(tenants).values({ name: 'Limits Store', ownerUserId: id }).returning();
  tenantId = t.id;
  const r = await req('POST', '/api/auth/sign-in/email', { email: `${id}@example.invalid`, password });
  assert.equal(r.status, 200, 'sign-in');
  cookie = r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  for (const n of [1, 2]) {
    const [c] = await db.insert(connections).values({ tenantId, source: 'judgeme', externalAccount: `limits-${n}-${randomBytes(3).toString('hex')}.myshopify.com`, credentialsRef: 'vlt_test_unused' }).returning();
    connIds.push(c.id);
  }
});

after(async () => {
  await db.delete(outbox).where(sql`${outbox.payload}->>'connectionId' in (${sql.join(connIds.map((x) => sql`${x}`), sql`, `)})`);
  await db.delete(rateCounters).where(inArray(rateCounters.key, [tenantId, ...connIds]));
  await db.delete(tenants).where(eq(tenants.id, tenantId));
  await db.delete(user).where(eq(user.id, id));
  await pool.end();
  globalThis.fetch = realFetch;
});

test('connect attempts are limited per workspace, failed ones included, before Judge.me is called', async () => {
  const before = outside.length;
  const statuses: number[] = [];
  for (let i = 0; i < WRITE_LIMITS.connect.max + 2; i++) {
    statuses.push((await req('POST', '/api/v1/connections/judgeme', { shopDomain: 'guess.myshopify.com', apiToken: `guess-${i}` })).status);
  }
  assert.deepEqual(statuses.slice(0, WRITE_LIMITS.connect.max), Array(WRITE_LIMITS.connect.max).fill(400), 'wrong tokens are refused');
  assert.deepEqual(statuses.slice(WRITE_LIMITS.connect.max), [429, 429], 'then the workspace is cut off');
  assert.equal(outside.length - before, WRITE_LIMITS.connect.max, 'a limited attempt never reaches Judge.me');
});

test('sync now is limited per store; another store is unaffected', async () => {
  const [a, b] = connIds;
  const statuses: number[] = [];
  for (let i = 0; i < WRITE_LIMITS.sync.max + 1; i++) statuses.push((await req('POST', `/api/v1/connections/${a}/sync`, {})).status);
  assert.deepEqual(statuses, [...Array(WRITE_LIMITS.sync.max).fill(200), 429]);
  const queued = await db.select().from(outbox).where(and(eq(outbox.topic, 'connection.sync'), sql`${outbox.payload}->>'connectionId' = ${a}`));
  assert.equal(queued.length, WRITE_LIMITS.sync.max, 'the limited request queued nothing');
  assert.equal((await req('POST', `/api/v1/connections/${b}/sync`, {})).status, 200);
});

test('an unknown store is still not found, and does not use up the limit', async () => {
  assert.equal((await req('POST', `/api/v1/connections/${randomUUID()}/sync`, {})).status, 404);
  assert.equal((await req('POST', `/api/v1/connections/${connIds[1]}/sync`, {})).status, 200);
});

test('drafting is limited per workspace before the AI provider is called', async () => {
  const [row] = await db.insert(interactions).values({
    tenantId, source: 'judgeme', channelType: 'review', externalId: `limits-${randomUUID()}`, body: 'Do you ship to Muscat?', postedAt: new Date(), isPublic: true, raw: {},
  }).returning();
  await db.insert(rateCounters).values({ bucket: WRITE_LIMITS.draft.bucket, key: tenantId, count: WRITE_LIMITS.draft.max });
  const before = outside.length;
  const r = await req('POST', `/api/v1/interactions/${row.id}/draft`, {});
  assert.equal(r.status, 429);
  assert.match((await r.json() as { error: string }).error, /wait a minute/);
  assert.equal(outside.length, before, 'no AI call');
});
