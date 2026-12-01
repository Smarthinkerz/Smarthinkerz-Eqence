// The privacy policy lists the providers that receive visitor data. Fonts are served from
// the site itself, so loading a page must not send the visitor's address to a font provider.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('the page shell and stylesheet load no font from Google', () => {
  for (const file of ['client/index.html', 'client/src/index.css']) {
    assert.doesNotMatch(read(file), /fonts\.googleapis\.com|fonts\.gstatic\.com/, file);
  }
});

test('Lato comes from the bundled @fontsource package in every weight the site uses', () => {
  const main = read('client/src/main.tsx');
  for (const w of ['300', '400', '700', '900']) assert.match(main, new RegExp(`@fontsource/lato/${w}\\.css`), w);
  assert.ok(JSON.parse(read('package.json')).dependencies['@fontsource/lato']);
});
