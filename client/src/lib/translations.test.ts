import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { translations } from '../contexts/I18nContext';

// Every text key a public page shows must exist in English, Arabic and Japanese, so a
// visitor who reads the site in Arabic or Japanese never gets a stray English block.
const PUBLIC_FILES = [
  'client/src/pages/Home.tsx',
  'client/src/pages/InfoPages.tsx',
  'client/src/pages/Blog.tsx',
  'client/src/pages/Legal.tsx',
  'client/src/pages/NotFound.tsx',
  'client/src/components/SiteNav.tsx',
  'client/src/components/SiteFooter.tsx',
  'client/src/components/LanguageToggle.tsx',
  'client/src/components/DemoChat.tsx',
  'client/src/components/SiteChat.tsx',
];

// Admin settings with a safe fallback when unset (not text to translate).
const SETTINGS = new Set(['blog.hero.image']);

function publicKeys(): string[] {
  const keys = new Set<string>();
  for (const file of PUBLIC_FILES) {
    const src = readFileSync(file, 'utf8');
    for (const m of src.matchAll(/\bt\(\s*['"]([A-Za-z0-9_.-]+)['"]\s*\)/g)) keys.add(m[1]);
  }
  // Keys built from a list on the home page.
  const home = readFileSync('client/src/pages/Home.tsx', 'utf8');
  for (const f of ['monitoring', 'sentiment', 'autoresponse', 'analytics', 'notifications', 'integrations']) {
    if (home.includes(`key: '${f}'`)) keys.add(`features.${f}`).add(`features.${f}.desc`);
  }
  for (const s of ['step1', 'step2', 'step3']) keys.add(`howit.${s}`).add(`howit.${s}.desc`);
  for (const d of ['privacy', 'terms']) keys.add(`legal.${d}.title`);
  return [...keys].filter((k) => !SETTINGS.has(k)).sort();
}

test('the public pages use a meaningful number of text keys', () => {
  assert.ok(publicKeys().length > 50);
});

for (const lang of ['en', 'ar', 'ja'] as const) {
  test(`every public page text key has ${lang} text`, () => {
    const missing = publicKeys().filter((k) => !translations[lang]?.[k]);
    assert.deepEqual(missing, []);
  });
}

test('the Arabic and Japanese copy uses no dash characters', () => {
  for (const lang of ['ar', 'ja'] as const) {
    for (const [key, text] of Object.entries(translations[lang])) {
      assert.doesNotMatch(text, /[\u2010-\u2015\u2212]|\s-\s/, `${lang} ${key}`);
    }
  }
});
