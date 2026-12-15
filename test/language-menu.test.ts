// The language menu hung off the left edge of the screen on Arabic phones, ignored Escape,
// dropped keyboard focus after a choice, and its button was only named by a flag.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..', 'client', 'src');
const src = readFileSync(join(root, 'components', 'LanguageToggle.tsx'), 'utf8');
const nav = readFileSync(join(root, 'components', 'SiteNav.tsx'), 'utf8');
const i18n = readFileSync(join(root, 'contexts', 'I18nContext.tsx'), 'utf8');

test('the language list follows the reading direction', () => {
  assert.match(src, /id="language-menu" className="absolute end-0 /);
  // 160px fits beside the bar's other buttons on a 320px wide phone; 224px did not.
  assert.match(src, /mt-1 w-40 /);
  assert.doesNotMatch(src, /\b(left|right)-0\b|\bm[lr]-auto\b/);
});

test('the language button has a translated name and an open state', () => {
  assert.match(src, /aria-expanded=\{isOpen\}/);
  assert.match(src, /aria-controls="language-menu"/);
  assert.match(src, /className="sr-only">\{t\('nav\.language'\)\}/);
  assert.equal(i18n.match(/'nav\.language':/g)?.length, 3);
});

test('Escape and a choice both close the list and return focus to the button', () => {
  assert.match(src, /'Escape'\) \{ setIsOpen\(false\); toggle\.current\?\.focus\(\); \}/);
  assert.match(src, /setLanguage\(lang\.code\);\s*setIsOpen\(false\);\s*toggle\.current\?\.focus\(\);/);
});

test('the current language is marked and each name carries its language', () => {
  assert.match(src, /aria-current=\{lang\.code === language \? 'true' : undefined\}/);
  assert.match(src, /lang=\{lang\.code\}/);
});

test('both site menus close when focus moves out of them', () => {
  const out = /onBlur=\{\(e\) => \{ if \(e\.relatedTarget && !e\.currentTarget\.contains\(e\.relatedTarget\)\) set(IsOpen|Open)\(false\); \}\}/;
  assert.match(src, out);
  assert.match(nav, out);
});
