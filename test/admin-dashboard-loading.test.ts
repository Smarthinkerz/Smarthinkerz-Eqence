// Admin dashboard: while the overview loaded, the Site and Customers sections were simply
// missing, with nothing on the page saying the numbers were on their way. Now a short
// Loading line shows until the overview arrives or a load error replaces it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'AdminDashboard.tsx'), 'utf8');

test('a loading line shows until the overview or an error arrives', () => {
  assert.match(s, /\{!o && !error && <p className="[^"]*">Loading the overview…<\/p>\}/);
});

test('the loading line sits right after the load error, before the cards', () => {
  const err = s.indexOf('<LoadError message={error}');
  const loading = s.indexOf('Loading the overview…');
  assert.ok(err > 0 && loading > err && loading < s.indexOf('href="/app/admin/content"'));
});
