// Save and error messages in the app were added to the page together with their live region
// (role="status" or role="alert"), so many screen readers did not announce them: a region is
// only watched once it is on the page. LiveNote keeps both regions mounted, visually hidden while
// empty, and only changes their text.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// The test runner compiles JSX in classic mode (React.createElement), unlike Vite.
(globalThis as { React?: unknown }).React = React;
const { default: LiveNote } = await import('../client/src/components/LiveNote');
const { createElement } = React;

const app = join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app');
const pages = ['Account', 'AdminBlog', 'AdminContent', 'AdminOps', 'AdminUsers', 'BrandVoice', 'Comments',
  'Connections', 'Customers', 'Sequences', 'SignIn'];

const html = (note: { ok: boolean; text: string } | null, inline = false) =>
  renderToStaticMarkup(createElement(LiveNote, { note, inline, className: 'p-3' }));

test('both live regions are on the page while there is no message', () => {
  const out = html(null);
  assert.match(out, /<div role="status" class="sr-only"><\/div>/);
  assert.match(out, /<div role="alert" class="sr-only"><\/div>/);
});

test('a success message goes in the status region, an error in the alert region', () => {
  const ok = html({ ok: true, text: 'Saved' });
  assert.match(ok, /<div role="status" class="p-3 bg-green-50 text-green-800">Saved<\/div>/);
  assert.match(ok, /<div role="alert" class="sr-only"><\/div>/);
  const err = html({ ok: false, text: 'Could not save.' }, true);
  assert.match(err, /<span role="status" class="sr-only"><\/span>/);
  assert.match(err, /<span role="alert" class="p-3 text-red-700">Could not save\.<\/span>/);
});

test('app pages do not mount a live region together with its message', () => {
  for (const p of pages) {
    const src = readFileSync(join(app, `${p}.tsx`), 'utf8');
    assert.match(src, /<LiveNote /, `${p} uses LiveNote`);
    assert.doesNotMatch(src, /\{\w+ && <(div|span) role=\{?["'{]?\w*\.?(ok|kind)?/, `${p} has no conditional live region`);
    assert.doesNotMatch(src, /role=\{\w+\.(ok|kind)/, `${p} does not switch a region's role`);
  }
});
