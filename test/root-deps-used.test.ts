// Every runtime dependency of the web app must be imported somewhere in the code that
// builds it. Unused packages only add install time and supply chain exposure.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

const sources = [
  ...files(join(root, 'client')),
  ...files(join(root, 'scripts')),
  ...files(join(root, 'shared')),
  join(root, 'vite.config.ts'),
]
  .filter((f) => /\.(tsx?|mjs|js|css|html)$/.test(f))
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n');

test('every root dependency is imported by the web app', () => {
  const unused = Object.keys(pkg.dependencies).filter(
    (dep) => !new RegExp(`['"]${dep.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}(/[^'"]*)?['"]`).test(sources),
  );
  assert.deepEqual(unused, []);
});
