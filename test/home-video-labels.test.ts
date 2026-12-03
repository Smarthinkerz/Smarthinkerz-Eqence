// The home page video buttons and the hero region had English only accessible names, so
// screen readers announced English on the Arabic and Japanese pages. They now use the
// site string tables like the rest of the page.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..', 'client', 'src');
const home = readFileSync(join(root, 'pages', 'Home.tsx'), 'utf8');
const i18n = readFileSync(join(root, 'contexts', 'I18nContext.tsx'), 'utf8');

const keys = ['home.hero_region', 'home.video.pause_hero', 'home.video.play_hero', 'home.video.pause_how', 'home.video.play_how'];

test('home page has no hard coded English video or region labels', () => {
  assert.doesNotMatch(home, /'[^'\n]*background video[^'\n]*'/i);
  assert.doesNotMatch(home, />[^<{]*background video[^<{]*</i);
  assert.doesNotMatch(home, /aria-label="[^"]*[A-Za-z]/);
  assert.doesNotMatch(home, /title="[^"]*[A-Za-z]/);
});

test('video buttons and the hero region use translated labels', () => {
  for (const k of keys) assert.ok(home.includes(`'${k}'`), `Home.tsx uses ${k}`);
});

test('every label exists in English, Japanese and Arabic', () => {
  for (const k of keys) {
    const n = i18n.split(`'${k}':`).length - 1;
    assert.equal(n, 3, `${k} is defined once per language`);
  }
});

test('labels contain no dash characters', () => {
  for (const k of keys) {
    for (const m of i18n.matchAll(new RegExp(`'${k.replace(/\./g, '\\.')}': '([^']*)'`, 'g'))) {
      assert.doesNotMatch(m[1], /[-‐-―]/, `${k}: ${m[1]}`);
    }
  }
});
