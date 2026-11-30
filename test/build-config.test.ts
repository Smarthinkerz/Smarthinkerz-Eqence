// The production build must not tag elements with their source file and line (data-loc).
// Loads vite.config.ts only; nothing is built, connected or fetched.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import config from '../vite.config';

test('the jsx-loc source tags apply to the dev server only', () => {
  const plugins = (config.plugins ?? []).flat() as { name?: string; apply?: unknown }[];
  const loc = plugins.find((p) => p && typeof p === 'object' && /jsx-loc/i.test(String(p.name)));
  assert.ok(loc, 'jsx-loc plugin not found in vite.config.ts');
  assert.equal(loc.apply, 'serve');
});
