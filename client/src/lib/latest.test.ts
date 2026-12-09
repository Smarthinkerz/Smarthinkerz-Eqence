import assert from 'node:assert/strict';
import { test } from 'node:test';
import { latestRequest } from './latest';

const later = <T,>(value: T, ms: number) => new Promise<T>((r) => setTimeout(() => r(value), ms));

test('only the newest request is current', () => {
  const l = latestRequest();
  const a = l.start();
  assert.equal(l.isLatest(a), true);
  const b = l.start();
  assert.equal(l.isLatest(a), false);
  assert.equal(l.isLatest(b), true);
});

test('a slow answer for an old filter does not replace the answer for the new one', async () => {
  const l = latestRequest();
  let shown = '';
  const load = async (filter: string, ms: number) => {
    const t = l.start();
    const rows = await later(filter, ms);
    if (l.isLatest(t)) shown = rows;
  };
  await Promise.all([load('old filter', 30), load('new filter', 5)]);
  assert.equal(shown, 'new filter');
});

test('separate pages keep separate counters', () => {
  const a = latestRequest(), b = latestRequest();
  const ta = a.start(); b.start(); b.start();
  assert.equal(a.isLatest(ta), true);
});

test('the admin audit log keeps only the newest search or page answer', async () => {
  const { readFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const src = readFileSync(join(import.meta.dirname, '..', 'pages', 'app', 'AdminOps.tsx'), 'utf8');
  const audit = src.slice(src.indexOf('function AuditBody'), src.indexOf('async function exportCsv'));
  assert.match(audit, /const t = latest\.start\(\)/);
  assert.match(audit, /if \(latest\.isLatest\(t\)\) \{ setData\(d\)/);
});
