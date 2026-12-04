// Screen readers only announce a change inside a live region that was already on the page.
// Error and progress messages across the site and app were mounted together with their
// role="alert" or role="status" element, so many screen readers never read them out. They now
// use LiveText or LiveNote, which keep the region mounted and only change its text.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

(globalThis as { React?: unknown }).React = React;
const { LiveText } = await import('../client/src/components/LiveNote');
const { createElement } = React;

const src = join(import.meta.dirname, '..', 'client', 'src');
// Billing is the checkout page; changes there wait for the owner's go (see AGENT_STATUS.md).
const skip = new Set(['components/ui', 'pages/app/Billing.tsx']);

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (skip.has(relative(src, full))) return [];
    if (statSync(full).isDirectory()) return files(full);
    return full.endsWith('.tsx') ? [full] : [];
  });
}

test('LiveText keeps its region mounted and only changes the text', () => {
  const html = (text: string | false, kind?: 'alert' | 'status') =>
    renderToStaticMarkup(createElement(LiveText, { text, kind, className: 'p-3 text-red-700' }));
  assert.equal(html(false), '<div role="alert" class="sr-only"></div>');
  assert.equal(html('Wrong code.'), '<div role="alert" class="p-3 text-red-700">Wrong code.</div>');
  assert.equal(html('', 'status'), '<div role="status" class="sr-only"></div>');
  assert.equal(html('Writing…', 'status'), '<div role="status" class="p-3 text-red-700">Writing…</div>');
});

test('no message is mounted together with its live region', () => {
  // A page that swaps its whole content for a load error (cond ? <div role="alert"> : ...) is
  // left as it is, like LoadError: the region is the page, not a message on it.
  const bad = /&&\s*\(?\s*<(div|p|span)\s+role="(alert|status)"/;
  const found = files(src).filter((f) => bad.test(readFileSync(f, 'utf8'))).map((f) => relative(src, f));
  assert.deepEqual(found, []);
});
