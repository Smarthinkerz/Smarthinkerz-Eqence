// Accessibility rules for the signed-in app pages, checked on the source text (the pages
// load their data after mount, so a static render would only show "Loading"). An axe run
// over the built app with the API mocked found each of these; this keeps them fixed.
// Reads files only; nothing is rendered, connected or fetched.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../pages/app/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.tsx'));
const src = (f: string) => readFileSync(new URL(f, dir), 'utf8');

test('every app page module has an h1', () => {
  // AppShell is the frame, not a page; AdminBlog's pages and the shell tabs share a file with an h1.
  for (const f of files.filter((f) => f !== 'AppShell.tsx')) {
    assert.match(src(f), /<h1[\s>]/, `${f} has no <h1>`);
  }
});

test('no empty table header cells', () => {
  for (const f of files) {
    assert.doesNotMatch(src(f), /<th[^>]*><\/th>/, `${f} has an empty <th>; give it screen reader text`);
  }
});

test('no light gray (text-gray-400) text on the white app pages', () => {
  for (const f of files) {
    const hits = src(f).match(/(?<!placeholder:)\btext-gray-400\b/g) ?? [];
    assert.equal(hits.length, 0, `${f} uses text-gray-400, which fails WCAG AA contrast on white`);
  }
});

test('the app navigation is labeled and marks the current page', () => {
  const shell = src('AppShell.tsx');
  assert.match(shell, /<nav aria-label="App"/);
  assert.match(shell, /aria-current=\{active \? 'page' : undefined\}/);
});

test('file inputs have an accessible name', () => {
  for (const f of files) {
    for (const tag of src(f).match(/<input type="file"[^>]*>/g) ?? []) {
      assert.match(tag, /aria-label=/, `${f}: file input without a label`);
    }
  }
});
