// The front page assistant: closing it (Escape or the close button) gives keyboard focus
// back to the button that opened it instead of dropping it at the top of the page.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

(globalThis as { React?: unknown }).React = React;
const { default: SiteChat } = await import('./SiteChat');
const { I18nProvider } = await import('../contexts/I18nContext');

const src = readFileSync(new URL('./SiteChat.tsx', import.meta.url), 'utf8');

test('closed chat renders the launcher button', () => {
  const html = renderToStaticMarkup(React.createElement(I18nProvider, null, React.createElement(SiteChat)));
  assert.match(html, /<button[^>]*aria-haspopup="dialog"/);
});

test('every way of closing goes through close(), which returns focus to the launcher', () => {
  assert.equal(src.match(/setOpen\(false\)/g)?.length, 1, 'only close() may call setOpen(false)');
  assert.match(src, /function close\(\) \{[^}]*setOpen\(false\);\s*\}/);
  assert.match(src, /key === 'Escape'\) close\(\)/);
  assert.match(src, /onClick=\{close\}/);
  assert.match(src, /ref=\{launcher\}/);
  assert.match(src, /launcher\.current\?\.focus\(\)/);
});
