// Admin > Site text loads the saved text once on mount. The effect used an empty dependency
// list with a load function rebuilt every render (lint warning react-hooks/exhaustive-deps).
// load is now a stable useCallback, so listing it keeps the single load and clears the warning.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'AdminContent.tsx'), 'utf8');

test('load is a stable callback with no dependencies', () => {
  assert.match(s, /const load = useCallback\(\(\) => fetchSaved\(\)[\s\S]*?\), \[\]\);/);
});

test('the mount effect lists load, so it runs once and lint has nothing to report', () => {
  assert.match(s, /useEffect\(\(\) => \{ load\(\); \}, \[load\]\);/);
  assert.doesNotMatch(s, /useEffect\(\(\) => \{ load\(\); \}, \[\]\);/);
});

test('fetchSaved lives outside the component, so it never changes between renders', () => {
  assert.match(s, /^function fetchSaved\(\) \{/m);
});
