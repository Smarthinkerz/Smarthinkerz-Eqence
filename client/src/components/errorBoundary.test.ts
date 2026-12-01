// The error screen: mounted around every route, shows a short translated message with a
// reload button, and never shows the error itself (stack traces reveal source layout).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// The test runner compiles JSX in classic mode (React.createElement), unlike Vite.
(globalThis as { React?: unknown }).React = React;
const { default: ErrorBoundary, ErrorScreen } = await import('./ErrorBoundary');
const { I18nProvider, translations } = await import('../contexts/I18nContext');
const { createElement } = React;

test('App wraps the routes in the error boundary', () => {
  const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  assert.match(app, /<ErrorBoundary>\s*<Router \/>\s*<\/ErrorBoundary>/);
});

test('a render error switches the boundary to the error screen', () => {
  assert.deepEqual(ErrorBoundary.getDerivedStateFromError(), { hasError: true });
  const b = new ErrorBoundary({ children: createElement('p', null, 'page') });
  assert.equal(renderToStaticMarkup(createElement(I18nProvider, null, b.render())), '<p>page</p>');
  b.state = { hasError: true };
  const html = renderToStaticMarkup(createElement(I18nProvider, null, b.render()));
  assert.match(html, /role="alert"/);
  assert.ok(html.includes(translations.en['error.title']));
  assert.ok(html.includes(translations.en['error.reload']));
});

test('the error screen shows no error details', () => {
  const html = renderToStaticMarkup(createElement(I18nProvider, null, createElement(ErrorScreen)));
  assert.doesNotMatch(html, /stack|<pre|\.tsx?:\d|at \w+ \(/i);
  assert.match(html, /<h1[^>]*>/);
});

test('error screen text exists in English, Arabic and Japanese', () => {
  for (const lang of ['en', 'ar', 'ja']) {
    for (const key of ['error.title', 'error.body', 'error.reload']) {
      assert.ok(translations[lang][key], `${lang} ${key}`);
    }
  }
});
