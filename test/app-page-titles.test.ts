// No page of the signed-in app set a browser tab title, so every tab read as the marketing
// home page, or as whichever public page was open before it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { APP_TITLES, appTitle } from '../client/src/lib/pageMeta';

const root = join(import.meta.dirname, '..', 'client', 'src');
const routes = [...readFileSync(join(root, 'App.tsx'), 'utf8').matchAll(/<Route path="(\/app[^"]*)"/g)].map((m) => m[1]);

test('every app route has a tab title', () => {
  assert.ok(routes.length > 15);
  for (const route of routes) assert.match(appTitle(route.replace(':id', 'some-id')) ?? '', /^\S.* \| Eqence$/, route);
});

test('no title is left for a route that does not exist', () => {
  for (const path of Object.keys(APP_TITLES)) assert.ok(routes.includes(path), path);
});

test('public pages and unknown addresses keep their own title', () => {
  for (const path of ['/', '/faq', '/blog/a-post', '/nope', '/app/nope', '/apple']) assert.equal(appTitle(path), null, path);
});

test('titles use the same words as the app menu', () => {
  const shell = readFileSync(join(root, 'pages', 'app', 'AppShell.tsx'), 'utf8');
  const menu = [...shell.matchAll(/\{ href: '(\/app\/?[^']*)', label: '([^']+)' \}/g)].filter((m) => m[2] !== 'Admin');
  assert.ok(menu.length >= 9);
  for (const [, href, label] of menu) assert.equal(APP_TITLES[href], label);
});
