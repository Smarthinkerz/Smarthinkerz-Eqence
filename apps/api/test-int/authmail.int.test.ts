// Reset and confirmation emails are capped per recipient address (AUTH_MAIL_LIMIT in
// src/auth.ts), whatever client address asks. Over the cap the request still succeeds,
// so it reveals nothing, but no email goes out. The mail provider is stubbed: no
// request leaves this process.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, beforeEach, test } from 'node:test';

process.env.BETTER_AUTH_SECRET ||= 'test-only-secret-not-used-for-anything-real';
process.env.PUBLIC_URL = 'https://api.eqence.com';
process.env.RESEND_API_KEY = 'test-only-resend-key-not-real';

const sent: Array<{ to: string[]; subject: string }> = [];
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: any, init?: any) => {
  const url = new URL(String(input));
  if (url.origin === 'https://api.resend.com') {
    const body = JSON.parse(init.body);
    sent.push({ to: body.to, subject: body.subject });
    return new Response(JSON.stringify({ id: `stub-${sent.length}` }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return realFetch(input, init);
  throw new Error(`unexpected outbound request in test: ${url.origin}`);
}) as typeof fetch;

const { app } = await import('../src/app');
const { db, pool } = await import('../src/db');
const { AUTH_MAIL_LIMIT } = await import('../src/auth');
const { user } = await import('@eqence/db');
const { inArray } = await import('drizzle-orm');

const ORIGIN = 'https://www.eqence.com';
const ids: string[] = [];

async function makeUser(verified: boolean) {
  const id = `authmail-${randomUUID()}`;
  ids.push(id);
  const email = `${id}@example.invalid`;
  await db.insert(user).values({ id, name: 'Mail Cap', email, emailVerified: verified });
  return email;
}

const post = (path: string, body: unknown, ip: string) => app.request(path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: ORIGIN, 'x-real-ip': ip },
  body: JSON.stringify(body),
});
const reset = (email: string, ip: string) =>
  post('/api/auth/request-password-reset', { email, redirectTo: `${ORIGIN}/app/reset-password` }, ip);
const resend = (email: string, ip: string) =>
  post('/api/auth/send-verification-email', { email, callbackURL: `${ORIGIN}/app` }, ip);

beforeEach(() => { sent.length = 0; });
after(async () => {
  globalThis.fetch = realFetch;
  if (ids.length) await db.delete(user).where(inArray(user.id, ids));
  await pool.end();
});

test('password reset emails stop at the hourly cap for one recipient, from any address', async () => {
  const email = await makeUser(true);
  const max = AUTH_MAIL_LIMIT.max;
  for (let i = 0; i < max + 3; i++) {
    const r = await reset(email, `198.51.100.${10 + i}`);
    assert.equal(r.status, 200, 'the request itself always succeeds');
  }
  assert.equal(sent.length, max, `only ${max} emails go out`);
  assert.ok(sent.every((m) => m.to[0] === email));

  const other = await makeUser(true);
  assert.equal((await reset(other, '198.51.100.99')).status, 200);
  assert.equal(sent.length, max + 1, 'another recipient is not affected');
});

test('the cap ignores letter case in the address', async () => {
  const email = await makeUser(true);
  for (let i = 0; i < AUTH_MAIL_LIMIT.max; i++) await reset(email, `203.0.113.${10 + i}`);
  sent.length = 0;
  await reset(email.toUpperCase(), '203.0.113.200');
  assert.equal(sent.length, 0);
});

test('confirmation email resends share the same cap', async () => {
  const email = await makeUser(false);
  const max = AUTH_MAIL_LIMIT.max;
  for (let i = 0; i < max + 2; i++) {
    const r = await resend(email, `192.0.2.${10 + i}`);
    assert.equal(r.status, 200);
  }
  assert.equal(sent.length, max);
  assert.ok(sent.every((m) => m.subject === 'Confirm your Eqence email'));
});
