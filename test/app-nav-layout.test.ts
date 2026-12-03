// The signed in app has ten menu items. Sharing one row with the brand, the email and
// Sign out made the header crowd and wrap at medium widths (about 768 to 1024px), and the
// horizontal scroll hid items. The menu gets its own row that wraps, so every item stays visible.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const src = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'AppShell.tsx'), 'utf8');

function navTag(): string {
  const m = src.match(/<nav aria-label="App"[^>]*>/);
  assert.ok(m, 'AppShell has the App nav');
  return m[0];
}

test('app menu wraps instead of scrolling sideways', () => {
  const tag = navTag();
  assert.match(tag, /\bflex-wrap\b/);
  assert.doesNotMatch(tag, /overflow-x-auto/);
});

test('app menu sits in its own row, after Sign out', () => {
  const navAt = src.indexOf('<nav aria-label="App"');
  const signOutAt = src.indexOf('Sign out');
  assert.ok(signOutAt > 0 && navAt > signOutAt, 'nav comes after the brand and account row');
});
