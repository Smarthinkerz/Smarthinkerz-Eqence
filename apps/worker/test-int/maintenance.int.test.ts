// The worker's hourly housekeeping against a real PostgreSQL: what it deletes, what it
// keeps, and when it queues the periodic store sync. No outside services are involved.
// Run: DATABASE_URL=<a throwaway test database> pnpm --filter ./apps/api test:int
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import pg from 'pg';
import { maintain } from '../src/maintenance';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL (a throwaway test database) is required');
const pool = new pg.Pool({ connectionString: url });

const uid = `mt-${randomUUID()}`;
let tenantId = '';
const ids = { stale: '', fresh: '', never: '', revoked: '', queued: '' };

async function conn(account: string, status: string, lastSync: string | null) {
  const { rows } = await pool.query(
    `insert into connections (tenant_id, source, external_account, credentials_ref, status, last_sync_at)
     values ($1, 'judgeme', $2, 'vlt_00000000-0000-0000-0000-000000000000', $3, ${lastSync ?? 'null'}) returning id`,
    [tenantId, account, status]);
  return rows[0].id as string;
}
const syncsFor = async (id: string) =>
  (await pool.query(`select count(*)::int as n from outbox where topic = 'connection.sync' and payload->>'connectionId' = $1`, [id])).rows[0].n as number;
const exists = async (sql: string, args: unknown[]) => (await pool.query(sql, args)).rowCount === 1;

before(async () => {
  await pool.query(`insert into "user" (id, name, email) values ($1, 'Maintenance Test', $2)`, [uid, `${uid}@example.invalid`]);
  tenantId = (await pool.query(`insert into tenants (name, owner_user_id) values ('Maintenance Test', $1) returning id`, [uid])).rows[0].id;
  ids.stale = await conn(`${uid}-stale.myshopify.com`, 'active', `now() - interval '7 hours'`);
  ids.fresh = await conn(`${uid}-fresh.myshopify.com`, 'active', `now() - interval '1 hour'`);
  ids.never = await conn(`${uid}-never.myshopify.com`, 'active', null);
  ids.revoked = await conn(`${uid}-revoked.myshopify.com`, 'revoked', `now() - interval '2 days'`);
  ids.queued = await conn(`${uid}-queued.myshopify.com`, 'active', `now() - interval '2 days'`);
  await pool.query(`insert into outbox (topic, payload) values ('connection.sync', jsonb_build_object('connectionId', $1::text))`, [ids.queued]);
});

after(async () => {
  await pool.query(`delete from outbox where topic = 'connection.sync' and payload->>'connectionId' = any($1)`, [Object.values(ids)]);
  await pool.query(`delete from tenants where id = $1`, [tenantId]);
  await pool.query(`delete from "user" where id = $1`, [uid]);
  await pool.query(`delete from ip_bans where ip like $1`, [`${uid}%`]);
  await pool.query(`delete from rate_counters where key like $1`, [`${uid}%`]);
  await pool.query(`delete from verification where identifier like $1`, [`${uid}%`]);
  await pool.end();
});

test('expired rows are deleted and live ones are kept', async () => {
  await pool.query(`insert into session (id, token, user_id, expires_at) values
    ($1, $1, $3, now() - interval '1 minute'), ($2, $2, $3, now() + interval '1 day')`, [`${uid}-s-old`, `${uid}-s-live`, uid]);
  await pool.query(`insert into verification (id, identifier, value, expires_at) values
    ($1, $1, 'x', now() - interval '2 days'), ($2, $2, 'x', now() - interval '1 hour')`, [`${uid}-v-old`, `${uid}-v-grace`]);
  await pool.query(`insert into ip_bans (ip, banned_until) values ($1, now() - interval '1 minute'), ($2, now() + interval '1 hour')`, [`${uid}-ip-old`, `${uid}-ip-live`]);
  await pool.query(`insert into rate_counters (bucket, key, window_start, count) values
    ('mt', $1, now() - interval '2 days', 3), ('mt', $2, now(), 3)`, [`${uid}-rc-old`, `${uid}-rc-live`]);

  assert.deepEqual(await maintain(pool), { failed: [] });

  assert.equal(await exists(`select 1 from session where id = $1`, [`${uid}-s-old`]), false);
  assert.equal(await exists(`select 1 from session where id = $1`, [`${uid}-s-live`]), true);
  assert.equal(await exists(`select 1 from verification where id = $1`, [`${uid}-v-old`]), false);
  // A verification is kept for a day after it expires.
  assert.equal(await exists(`select 1 from verification where id = $1`, [`${uid}-v-grace`]), true);
  assert.equal(await exists(`select 1 from ip_bans where ip = $1`, [`${uid}-ip-old`]), false);
  assert.equal(await exists(`select 1 from ip_bans where ip = $1`, [`${uid}-ip-live`]), true);
  assert.equal(await exists(`select 1 from rate_counters where key = $1`, [`${uid}-rc-old`]), false);
  assert.equal(await exists(`select 1 from rate_counters where key = $1`, [`${uid}-rc-live`]), true);
});

test('a sync is queued for active stores not synced in six hours, once', async () => {
  await maintain(pool);
  await maintain(pool); // a second run must not queue a second sync
  assert.equal(await syncsFor(ids.stale), 1);
  assert.equal(await syncsFor(ids.never), 1);
  assert.equal(await syncsFor(ids.fresh), 0);
  assert.equal(await syncsFor(ids.revoked), 0);
  assert.equal(await syncsFor(ids.queued), 1); // the one already waiting
});

test('one failing step is logged and the others still run', async () => {
  const logs: string[] = [];
  const ran: string[] = [];
  const fake = { query: async (sql: string) => { ran.push(sql); if (sql.includes('ip_bans')) throw new Error('boom'); return {}; } };
  const out = await maintain(fake as unknown as pg.Pool, (m) => logs.push(m));
  assert.deepEqual(out, { failed: ['lifted ip bans'] });
  assert.equal(ran.length, 5);
  assert.match(logs[0], /lifted ip bans.*boom/);
});
