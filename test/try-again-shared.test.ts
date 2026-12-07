// Connections and Sequences each had their own copy of the "could not load" box. Its
// Try again button removed itself when pressed, so keyboard focus fell to the page body.
// LoadError moves focus to the main region first; every page now uses it.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const src = join(import.meta.dirname, '..', 'client', 'src');
const appDir = join(src, 'pages', 'app');
const pages = readdirSync(appDir).filter((f) => f.endsWith('.tsx'));
const read = (f: string) => readFileSync(join(appDir, f), 'utf8');

test('no app page renders its own Try again button', () => {
  const offenders = pages.filter((f) => />\s*Try again\s*</.test(read(f)));
  assert.deepEqual(offenders, []);
});

test('Connections shows a failed list load with LoadError', () => {
  const s = read('Connections.tsx');
  assert.match(s, /import LoadError from '\.\.\/\.\.\/components\/LoadError';/);
  assert.match(s, /<LoadError message=\{loadError\} onRetry=\{firstLoad\} \/>/);
});

test('Sequences shows a failed first load with LoadError', () => {
  const s = read('Sequences.tsx');
  assert.match(s, /if \(!data\) \{\n\s*return loadError\n\s*\? <div className="max-w-3xl"><LoadError message=\{loadError\} onRetry=\{firstLoad\} \/><\/div>/);
});
