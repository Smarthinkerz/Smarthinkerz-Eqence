// Security floor for dependencies. The API ran better-auth 1.7.6, hono 4.13.11 and
// @hono/node-server 2.1.3, which have published advisories (hono: middleware can be skipped
// for some paths and routers; node-server: a backslash in the path bypasses path based checks;
// better-auth: sign in as another user through plugins we do not use today). The lockfile must
// not fall back below the patched versions, and the unused vitest peer (critical advisories,
// never imported) must stay out of the install.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..');
const lock = readFileSync(join(root, 'pnpm-lock.yaml'), 'utf8');

// Every version of a package recorded in the lockfile's packages section.
function lockedVersions(name: string): string[] {
  const escaped = name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  const re = new RegExp(`^  '?${escaped}@(\\d+\\.\\d+\\.\\d+)[^:]*'?:$`, 'gm');
  return [...new Set([...lock.matchAll(re)].map((m) => m[1]))];
}

function atLeast(version: string, floor: string): boolean {
  const a = version.split('.').map(Number);
  const b = floor.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return true;
}

const floors: [string, string][] = [
  ['better-auth', '1.7.7'],
  ['@better-auth/drizzle-adapter', '1.7.7'],
  ['hono', '4.13.16'],
  ['@hono/node-server', '2.1.6'],
  ['zod', '4.6.6'],
  ['lodash', '4.18.0'],
];

for (const [name, floor] of floors) {
  test(`${name} is locked at ${floor} or later`, () => {
    const versions = lockedVersions(name);
    assert.ok(versions.length > 0, `${name} not found in pnpm-lock.yaml`);
    for (const v of versions) assert.ok(atLeast(v, floor), `${name}@${v} is below ${floor}`);
  });
}

test('vitest is not installed (tests run on node --test)', () => {
  assert.deepEqual(lockedVersions('vitest'), []);
});

test('the floor check itself compares versions correctly', () => {
  assert.ok(atLeast('4.13.26', '4.13.16'));
  assert.ok(!atLeast('4.13.11', '4.13.16'));
  assert.ok(atLeast('1.7.30', '1.7.7'));
  assert.ok(!atLeast('1.7.6', '1.7.7'));
});
