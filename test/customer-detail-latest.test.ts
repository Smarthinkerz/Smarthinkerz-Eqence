// Customer detail: the reload after Save and the reload after a stage change can overlap.
// An older answer arriving last put the old stage back on screen and reset the stored values
// the form compares against. Only the newest load may write now, and Save stays busy until
// its reload lands.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'Customers.tsx'), 'utf8');
const detail = s.slice(s.indexOf('function Detail('));
const load = detail.slice(detail.indexOf('const load = useCallback'), detail.indexOf('useEffect(() => { load(); }, [load]);'));
const save = detail.slice(detail.indexOf('async function save('), detail.indexOf('const back ='));

test('each detail load takes a ticket and writes only while it is the newest', () => {
  assert.match(detail, /const latest = useRef\(latestRequest\(\)\)\.current;/);
  assert.match(load, /const t = latest\.start\(\);/);
  assert.match(load, /\.then\(\(d\) => \{\n\s*if \(!latest\.isLatest\(t\)\) return false;\n\s*setData\(d\);/);
});

test('a failure of an older load does not show an error or "not found" over newer data', () => {
  assert.match(load, /\.catch\(\(err\): boolean => \{\n\s*if \(!latest\.isLatest\(t\)\) return false;/);
});

test('Save stays busy until its reload lands, and a failed save frees it at once', () => {
  assert.doesNotMatch(save, /finally \{ setBusy\(false\); \}\n\s*\/\/ Reload only/);
  assert.match(save, /catch \(err\) \{ setNote\(\{ ok: false[^}]*\}\); setBusy\(false\); return; \}/);
  assert.match(save, /try \{ if \(saved && await load\(\)\)[\s\S]*\} finally \{ setBusy\(false\); \}/);
});
