// Comments page: the 3 second refresh, the reload after Add and the reload after a card
// action can overlap. An older answer arriving last replaced the list without the comment
// that was just added, and the refresh then stopped. Only the newest load may write now.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'Comments.tsx'), 'utf8');
const load = s.slice(s.indexOf('const load = useCallback'), s.indexOf('const refresh = useCallback'));

test('each load takes a ticket and writes only while it is the newest', () => {
  assert.match(load, /const t = latest\.start\(\);/);
  assert.match(load, /if \(!latest\.isLatest\(t\)\) return;\n\s*setRows\(r\.interactions\)/);
});

test('a failure of an older load does not show an error over newer rows', () => {
  assert.match(load, /catch \(err\) \{\n\s*if \(latest\.isLatest\(t\)\) throw err;/);
});

test('the same ticket survives rerenders', () => {
  assert.match(s, /const latest = useRef\(latestRequest\(\)\)\.current;/);
});
