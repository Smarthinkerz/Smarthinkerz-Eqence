import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

// Every page and shared component file is used somewhere, so unrouted pages (with
// copy nobody reviews) and unused components (with unused settings) do not pile up.
function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return sources(p);
    return /\.(ts|tsx)$/.test(e.name) && !/\.test\.ts$/.test(e.name) ? [p] : [];
  });
}

const all = sources('client/src').map((p) => ({ p, src: readFileSync(p, 'utf8') }));

function isImported(file: string): boolean {
  const name = file.split('/').pop()!.replace(/\.tsx?$/, '');
  const re = new RegExp(`from ['"][^'"]*/${name}['"]|import\\(['"][^'"]*/${name}['"]\\)`);
  return all.some(({ p, src }) => p !== file && re.test(src));
}

test('every top level page and shared component is imported somewhere', () => {
  const files = [
    ...readdirSync('client/src/pages').filter((f) => f.endsWith('.tsx')).map((f) => `client/src/pages/${f}`),
    ...readdirSync('client/src/components').filter((f) => f.endsWith('.tsx')).map((f) => `client/src/components/${f}`),
  ];
  assert.ok(files.length > 10);
  assert.deepEqual(files.filter((f) => !isImported(f)), []);
});
