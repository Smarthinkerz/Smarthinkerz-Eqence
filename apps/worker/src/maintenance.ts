// Housekeeping, run hourly by the worker (C2C's maintenance cron): drop what has expired
// and schedule the periodic review sync. Kept apart from index.ts so it can be tested.
import type pg from 'pg';

export const MAINTENANCE_QUERIES: ReadonlyArray<{ name: string; sql: string }> = [
  { name: 'expired sessions', sql: `delete from session where expires_at < now()` },
  { name: 'expired verifications', sql: `delete from verification where expires_at < now() - interval '1 day'` },
  { name: 'lifted ip bans', sql: `delete from ip_bans where banned_until < now()` },
  { name: 'old rate counters', sql: `delete from rate_counters where window_start < now() - interval '1 day'` },
  // Safety net for missed Judge.me webhooks: re-sync every active store at least every
  // six hours, never queueing a second sync while one is still waiting.
  {
    name: 'periodic store sync',
    sql: `insert into outbox (topic, payload)
       select 'connection.sync', jsonb_build_object('connectionId', c.id::text) from connections c
        where c.status = 'active' and (c.last_sync_at is null or c.last_sync_at < now() - interval '6 hours')
          and not exists (select 1 from outbox o where o.topic = 'connection.sync' and o.status = 'pending'
                           and o.payload->>'connectionId' = c.id::text)`,
  },
];

/** Runs every step; one failing step is logged and does not stop the others. */
export async function maintain(pool: Pick<pg.Pool, 'query'>, log: (msg: string) => void = console.error) {
  const failed: string[] = [];
  for (const q of MAINTENANCE_QUERIES) {
    await pool.query(q.sql).catch((err) => {
      failed.push(q.name);
      log(`maintenance failed (${q.name}): ${err instanceof Error ? err.message : err}`);
    });
  }
  return { failed };
}
