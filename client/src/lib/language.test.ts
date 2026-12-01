import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fromBrowserLanguages, initialLanguage, isSiteLanguage } from './language';

test('browser languages pick the first one the site has text for', () => {
  assert.equal(fromBrowserLanguages(['ar-OM', 'en-US']), 'ar');
  assert.equal(fromBrowserLanguages(['fr-FR', 'ja-JP', 'en']), 'ja');
  assert.equal(fromBrowserLanguages(['EN-gb']), 'en');
  assert.equal(fromBrowserLanguages(['de-DE', 'es']), 'en');
  assert.equal(fromBrowserLanguages([]), 'en');
  assert.equal(fromBrowserLanguages(undefined), 'en');
});

test('a choice from the language menu wins, but only for a language the site still has', () => {
  assert.equal(initialLanguage('ja', true, ['ar']), 'ja');
  assert.equal(initialLanguage('es', true, ['ar']), 'ar'); // saved by the old menu
  assert.equal(initialLanguage('en', false, ['ar-SA']), 'ar'); // saved by the old IP lookup, not chosen
  assert.equal(initialLanguage(null, false, undefined), 'en');
});

test('only the three hand-written languages are site languages', () => {
  assert.ok(isSiteLanguage('en') && isSiteLanguage('ja') && isSiteLanguage('ar'));
  assert.ok(!isSiteLanguage('es') && !isSiteLanguage(undefined) && !isSiteLanguage(''));
});

// The privacy policy lists the providers that receive visitor data; the site must not send
// visitors' addresses or page text anywhere else to choose or translate the language.
test('the site makes no outside request to choose or translate its language', () => {
  for (const file of ['../contexts/I18nContext.tsx', '../components/LanguageToggle.tsx']) {
    const src = readFileSync(new URL(file, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /ipapi|translate\.googleapis|geolocation|fetch\(\s*['"`]https?:/, file);
  }
});

test('the language menu offers exactly English, Japanese and Arabic', () => {
  const src = readFileSync(new URL('../components/LanguageToggle.tsx', import.meta.url), 'utf8');
  const codes = [...src.matchAll(/code: '([a-z]{2})'/g)].map((m) => m[1]);
  assert.deepEqual(codes, ['en', 'ja', 'ar']);
});
