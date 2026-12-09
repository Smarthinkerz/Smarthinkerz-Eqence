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

test('onlyLatest drops writes from a load that is no longer the newest', async () => {
  const { latestRequest, onlyLatest } = await import('./latest');
  const latest = latestRequest();
  const written: string[] = [];
  let release!: () => void;
  const slow = new Promise<void>((r) => { release = r; });
  const first = onlyLatest(latest);
  const firstDone = slow.then(() => 'old jobs').then(first((v: string) => { written.push(v); }));
  const second = onlyLatest(latest);
  await Promise.resolve('new jobs').then(second((v: string) => { written.push(v); }));
  release();
  await firstDone;
  assert.deepEqual(written, ['new jobs']);
});

test('the admin security and system panels write only the newest load', async () => {
  const { readFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const src = readFileSync(join(import.meta.dirname, '..', 'pages', 'app', 'AdminOps.tsx'), 'utf8');
  for (const name of ['function SecurityBody', 'function SystemBody']) {
    const body = src.slice(src.indexOf(name), src.indexOf('useEffect(', src.indexOf(name)));
    assert.match(body, /const keep = onlyLatest\(latest\)/);
    assert.doesNotMatch(body, /\.then\(set[A-Z]/);
  }
});
