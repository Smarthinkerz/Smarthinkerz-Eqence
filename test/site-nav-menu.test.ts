// On phones and small tablets (below md) the public site bar only had Blog, the language
// menu and Get started: Features, How it works, Pricing and FAQ had no way in from the bar,
// and phones had no Sign in link at all. A Menu button now opens them in a panel.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..', 'client', 'src');
const src = readFileSync(join(root, 'components', 'SiteNav.tsx'), 'utf8');
const i18n = readFileSync(join(root, 'contexts', 'I18nContext.tsx'), 'utf8');

function panel(): string {
  const start = src.indexOf('id="site-menu"');
  assert.ok(start > 0, 'SiteNav has the site-menu panel');
  return src.slice(start, src.indexOf('</div>', start));
}

test('a labelled Menu button below md controls the panel', () => {
  const m = src.match(/<button[\s\S]*?>/);
  assert.ok(m, 'SiteNav has a button');
  const tag = m[0];
  assert.match(tag, /\bmd:hidden\b/);
  assert.match(tag, /aria-expanded=\{open\}/);
  assert.match(tag, /aria-controls="site-menu"/);
  assert.match(tag, /aria-label=\{t\('nav\.menu'\)\}/);
  // At least 40px square, comfortably over the 24px target size minimum.
  assert.match(tag, /\bh-10\b/);
  assert.match(tag, /\bw-10\b/);
});

test('the panel holds every section link, the FAQ and Sign in', () => {
  const p = panel();
  for (const key of ['nav.features', 'howit.title', 'nav.pricing', 'nav.blog', 'nav.faq', 'nav.login']) {
    assert.ok(p.includes(`t('${key}')`), `panel links ${key}`);
  }
});

test('Escape closes the panel and returns focus to the button', () => {
  assert.match(src, /e\.key === 'Escape'/);
  assert.match(src, /menuButton\.current\?\.focus\(\)/);
});

test('the Menu label is translated in every language', () => {
  assert.equal(i18n.match(/'nav\.menu':/g)?.length, 3);
});
