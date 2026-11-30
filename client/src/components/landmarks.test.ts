// Accessibility landmarks on the public site: each page renders one <main id="main">,
// the navigation starts with a skip link to it, and the footer column titles do not skip
// heading levels. Rendered to static markup; nothing is fetched.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Router } from 'wouter';

// The test runner compiles JSX in classic mode (React.createElement), unlike Vite.
(globalThis as { React?: unknown }).React = React;
// The language provider reads the saved language; an empty in-memory store means English.
const store = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
};
const { I18nProvider, translations } = await import('../contexts/I18nContext');
const { About, Contact, Demo, Faq } = await import('../pages/InfoPages');
const { default: Legal } = await import('../pages/Legal');
const { default: NotFound } = await import('../pages/NotFound');

const render = (page: React.ComponentType, path: string) =>
  renderToStaticMarkup(
    React.createElement(Router, { ssrPath: path },
      React.createElement(I18nProvider, null, React.createElement(page))),
  );
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

const pages: [string, React.ComponentType, string][] = [
  ['About', About, '/about'],
  ['Contact', Contact, '/contact'],
  ['Demo', Demo, '/demo'],
  ['FAQ', Faq, '/faq'],
  ['Privacy', Legal, '/privacy'],
];

for (const [name, page, path] of pages) {
  test(`${name}: one main landmark, the skip link points at it, no h4 under h1`, () => {
    const html = render(page, path);
    assert.equal(count(html, /<main\b/g), 1, 'exactly one <main>');
    assert.match(html, /<main[^>]*id="main"/);
    assert.match(html, /<a href="#main"[^>]*>Skip to content<\/a>/);
    assert.ok(html.indexOf('href="#main"') < html.indexOf('<nav'), 'skip link comes before the navigation');
    assert.ok(html.indexOf('<h1') > html.indexOf('<main'), 'the page title is inside <main>');
    assert.ok(html.indexOf('<footer') > html.indexOf('</main>'), 'the footer is outside <main>');
    assert.equal(count(html, /<h4\b/g), 0, 'footer titles do not skip from h2 to h4');
  });
}

test('the 404 page is a main landmark', () => {
  assert.equal(count(render(NotFound, '/nope'), /<main\b/g), 1);
});

test('the skip link is translated in every site language', () => {
  for (const [lang, strings] of Object.entries(translations)) {
    assert.ok(strings['nav.skip']?.trim(), `nav.skip missing for ${lang}`);
  }
});
