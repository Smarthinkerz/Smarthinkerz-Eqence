// The worker's job handlers against a real PostgreSQL, with Judge.me, the credential vault
// and the mail provider stubbed: no request leaves the machine. Pins how a reply publish
// fails (4xx at once, 5xx retried, and marked failed on the last attempt instead of
// staying "approved" forever), that a post the store took but the database never recorded
// is not sent twice, how a failed sync marks its store, and the alert mail.
// Run: DATABASE_URL=<a throwaway test database> pnpm --filter ./apps/api test:int
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import type { ConnectionContext } from '@eqence/connectors';
import { connections, createDb, interactions, responses, tenants, user } from '@eqence/db';
import { eq } from 'drizzle-orm';
import { buildHandlers, PUBLISH_UNCONFIRMED, type HandlerDeps } from '../src/handlers';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL (a throwaway test database) is required');
const { db, pool } = createDb(url);

const uid = `wk-${randomUUID()}`;
const ownerEmail = `${uid}@example.invalid`;
let tenantId = '';
let connId = '';

before(async () => {
  await db.insert(user).values({ id: uid, name: 'Worker Test', email: ownerEmail });
  const [t] = await db.insert(tenants).values({ name: 'Worker Test Store', ownerUserId: uid }).returning();
  tenantId = t.id;
  const [c] = await db.insert(connections).values({
    tenantId, source: 'judgeme', externalAccount: 'wk.myshopify.com', credentialsRef: 'vlt_00000000-0000-0000-0000-000000000000',
  }).returning();
  connId = c.id;
});

after(async () => {
  await db.delete(tenants).where(eq(tenants.id, tenantId));
  await db.delete(user).where(eq(user.id, uid));
  await pool.end();
});

// Stands in for the vault: the row is real, the credentials are fake.
const fakeLoad: HandlerDeps['loadConnection'] = async (_db, id) => {
  const [row] = await db.select().from(connections).where(eq(connections.id, id));
  if (!row) return null;
  const ctx: ConnectionContext = { id: row.id, tenantId: row.tenantId, externalAccount: row.externalAccount, cursor: null, credentials: { apiToken: 'fake' } };
  return { row, ctx };
};

const noNetwork = (async () => { throw new Error('unexpected outbound request'); }) as typeof fetch;

function connector(publish: HandlerDeps['connector']['publish'], ingest?: HandlerDeps['connector']['ingest']): HandlerDeps['connector'] {
  return {
    publish,
    ingest: ingest ?? (async () => { throw new Error('ingest not stubbed'); }),
    fetchReview: async () => { throw new Error('fetchReview not stubbed'); },
  };
}

let n = 0;
async function approvedReply(body = 'Thank you for the kind words!') {
  const [it] = await db.insert(interactions).values({
    tenantId, connectionId: connId, source: 'judgeme', channelType: 'review', externalId: `wk-r${++n}`,
    subject: 'Scarf <b>blue</b>', body: 'Terrible & late', rating: 1, postedAt: new Date('2026-11-01T00:00:00Z'), isPublic: true, raw: {},
  }).returning();
  const [r] = await db.insert(responses).values({ tenantId, interactionId: it.id, body, generatedBy: 'ai', status: 'approved' }).returning();
  return { it, r };
}
const reply = async (id: string) => (await db.select().from(responses).where(eq(responses.id, id)))[0];

test('a successful publish marks the reply published and the review responded', async () => {
  const { it, r } = await approvedReply();
  const calls: Array<{ target: unknown; body: string }> = [];
  const h = buildHandlers(db, { loadConnection: fakeLoad, fetchImpl: noNetwork, connector: connector(async (_c, target, body) => { calls.push({ target, body }); return { externalId: 'jm-77' }; }) });
  await h['response.publish']({ responseId: r.id }, { attempt: 1, final: false });
  assert.deepEqual(calls, [{ target: { interactionExternalId: it.externalId, channelType: 'review' }, body: r.body }]);
  const after1 = await reply(r.id);
  assert.equal(after1.status, 'published');
  assert.equal(after1.externalId, 'jm-77');
  assert.ok(after1.publishedAt);
  const [it2] = await db.select().from(interactions).where(eq(interactions.id, it.id));
  assert.equal(it2.status, 'responded');
});

test('a 4xx from the store fails the reply at once, without a retry', async () => {
  const { r } = await approvedReply();
  const h = buildHandlers(db, { loadConnection: fakeLoad, fetchImpl: noNetwork, connector: connector(async () => { throw new Error('Judge.me returned 422: reply too long'); }) });
  await h['response.publish']({ responseId: r.id }, { attempt: 1, final: false }); // resolves: nothing to retry
  const row = await reply(r.id);
  assert.equal(row.status, 'failed');
  assert.match(row.error!, /returned 422/);
});

test('a 5xx is retried and keeps the reply approved until the last attempt', async () => {
  const { r } = await approvedReply();
  const h = buildHandlers(db, { loadConnection: fakeLoad, fetchImpl: noNetwork, connector: connector(async () => { throw new Error('Judge.me returned 503'); }) });
  await assert.rejects(h['response.publish']({ responseId: r.id }, { attempt: 2, final: false }), /returned 503/);
  assert.equal((await reply(r.id)).status, 'approved');
});

test('on the last attempt a 5xx marks the reply failed so the merchant can see it and retry', async () => {
  const { r } = await approvedReply();
  const h = buildHandlers(db, { loadConnection: fakeLoad, fetchImpl: noNetwork, connector: connector(async () => { throw new Error('fetch failed: ECONNRESET'); }) });
  await assert.rejects(h['response.publish']({ responseId: r.id }, { attempt: 6, final: true }), /ECONNRESET/);
  const row = await reply(r.id);
  assert.equal(row.status, 'failed');
  assert.match(row.error!, /ECONNRESET/);
});

test('a retry after a 5xx posts again, and the post then records as published', async () => {
  const { r } = await approvedReply();
  let calls = 0;
  const h = buildHandlers(db, { loadConnection: fakeLoad, fetchImpl: noNetwork, connector: connector(async () => {
    if (++calls === 1) throw new Error('Judge.me returned 502');
    return { externalId: null };
  }) });
  await assert.rejects(h['response.publish']({ responseId: r.id }, { attempt: 1, final: false }), /returned 502/);
  const mid = await reply(r.id);
  assert.equal(mid.status, 'approved');
  assert.match(mid.error!, /returned 502/); // the failure replaced the in flight marker
  await h['response.publish']({ responseId: r.id }, { attempt: 2, final: false });
  assert.equal(calls, 2);
  const row = await reply(r.id);
  assert.equal(row.status, 'published');
  assert.equal(row.error, null);
});

test('when the store took the reply but recording it failed, a retry does not post a second time', async () => {
  const { r } = await approvedReply();
  // Make the "published" update fail for this one reply, as if the database dropped out
  // right after the store accepted the post.
  const fn = `wk_fail_${r.id.replace(/-/g, '')}`;
  await pool.query(`create function ${fn}() returns trigger language plpgsql as $$
    begin if new.id = '${r.id}' and new.status = 'published' then raise exception 'database went away'; end if; return new; end $$`);
  await pool.query(`create trigger ${fn} before update on responses for each row execute function ${fn}()`);
  let calls = 0;
  const h = buildHandlers(db, { loadConnection: fakeLoad, fetchImpl: noNetwork, connector: connector(async () => { calls++; return { externalId: null }; }) });
  try {
    await assert.rejects(h['response.publish']({ responseId: r.id }, { attempt: 1, final: false }), /Failed query: update "responses"/);
  } finally {
    await pool.query(`drop trigger ${fn} on responses`);
    await pool.query(`drop function ${fn}()`);
  }
  assert.equal(calls, 1);
  assert.equal((await reply(r.id)).status, 'approved');
  await h['response.publish']({ responseId: r.id }, { attempt: 2, final: false });
  assert.equal(calls, 1, 'the store must not be called again');
  const row = await reply(r.id);
  assert.equal(row.status, 'failed');
  assert.equal(row.error, PUBLISH_UNCONFIRMED);
  // Approving again clears the marker, so the merchant can still send it on purpose.
  await db.update(responses).set({ status: 'approved', error: null }).where(eq(responses.id, r.id));
  await h['response.publish']({ responseId: r.id }, { attempt: 1, final: false });
  assert.equal(calls, 2);
  assert.equal((await reply(r.id)).status, 'published');
});

test('a reply that is no longer approved is not published', async () => {
  const { r } = await approvedReply();
  await db.update(responses).set({ status: 'rejected' }).where(eq(responses.id, r.id));
  let called = false;
  const h = buildHandlers(db, { loadConnection: fakeLoad, fetchImpl: noNetwork, connector: connector(async () => { called = true; return { externalId: 'x' }; }) });
  await h['response.publish']({ responseId: r.id }, { attempt: 1, final: false });
  assert.equal(called, false);
  assert.equal((await reply(r.id)).status, 'rejected');
});

test('a sync that fails marks the store connection with the error and is retried', async () => {
  const h = buildHandlers(db, {
    loadConnection: fakeLoad, fetchImpl: noNetwork,
    connector: connector(async () => ({ externalId: null }), async () => { throw new Error('Judge.me returned 401: bad token'); }),
  });
  await assert.rejects(h['connection.sync']({ connectionId: connId }, { attempt: 1, final: false }), /401/);
  const [c] = await db.select().from(connections).where(eq(connections.id, connId));
  assert.equal(c.status, 'error');
  assert.match(c.error!, /bad token/);
  await db.update(connections).set({ status: 'active', error: null }).where(eq(connections.id, connId));
});

test('the negative review alert stays queued without a mail key, and escapes the review in the mail', async () => {
  const { it } = await approvedReply();
  const saved = { key: process.env.RESEND_API_KEY, web: process.env.WEB_URL };
  try {
    delete process.env.RESEND_API_KEY;
    const sent: Array<{ url: string; body: Record<string, unknown> }> = [];
    const fetchStub = (async (input: RequestInfo | URL, init?: RequestInit) => {
      sent.push({ url: String(input), body: JSON.parse(String(init?.body)) });
      return new Response('{"id":"stub"}', { status: 200 });
    }) as typeof fetch;
    const h = buildHandlers(db, { loadConnection: fakeLoad, fetchImpl: fetchStub, connector: connector(async () => ({ externalId: null })) });
    await assert.rejects(h['alert.negative']({ interactionId: it.id }, { attempt: 1, final: false }), /RESEND_API_KEY is not set/);
    assert.equal(sent.length, 0);

    process.env.RESEND_API_KEY = 'test-only-not-a-real-key';
    process.env.WEB_URL = 'https://www.eqence.com';
    await h['alert.negative']({ interactionId: it.id }, { attempt: 2, final: false });
    assert.equal(sent.length, 1);
    assert.equal(sent[0].url, 'https://api.resend.com/emails');
    assert.deepEqual(sent[0].body.to, [ownerEmail]);
    assert.equal(sent[0].body.subject, 'Negative review needs a reply (1/5 stars)');
    const html = String(sent[0].body.html);
    assert.ok(html.includes('Scarf &#60;b&#62;blue&#60;/b&#62;'), html);
    assert.ok(html.includes('Terrible &#38; late'), html);
    assert.ok(html.includes(`https://www.eqence.com/app/inbox?i=${it.id}`));
  } finally {
    if (saved.key === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = saved.key;
    if (saved.web === undefined) delete process.env.WEB_URL; else process.env.WEB_URL = saved.web;
  }
});

test('a mail provider error keeps the alert queued for a retry', async () => {
  const { it } = await approvedReply();
  const saved = process.env.RESEND_API_KEY;
  try {
    process.env.RESEND_API_KEY = 'test-only-not-a-real-key';
    const h = buildHandlers(db, {
      loadConnection: fakeLoad, connector: connector(async () => ({ externalId: null })),
      fetchImpl: (async () => new Response('rate limited', { status: 429 })) as typeof fetch,
    });
    await assert.rejects(h['alert.negative']({ interactionId: it.id }, { attempt: 1, final: false }), /Resend returned 429/);
  } finally {
    if (saved === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = saved;
  }
});
