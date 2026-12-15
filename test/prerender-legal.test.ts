// /privacy and /terms were an empty shell for crawlers that do not run JavaScript, and were
// missing from the sitemap. Pure functions and source checks only; nothing is fetched.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { legalPages } from '../client/src/content/legal';
import { metaFor } from '../client/src/content/seo';

const builtIn = { en: { 'legal.privacy.title': 'Privacy Policy', 'legal.terms.title': 'Terms of Service' }, ar: { 'legal.privacy.title': 'سياسة الخصوصية' } };
const script = readFileSync(join(import.meta.dirname, '..', 'scripts', 'prerender.mjs'), 'utf8');

test('a document is written only when the admin has saved its English text', () => {
  assert.deepEqual(legalPages(undefined, builtIn), []);
  assert.deepEqual(legalPages({ en: { 'legal.privacy.body': '  ' }, ar: { 'legal.terms.body': 'نص' } }, builtIn), []);
  const pages = legalPages({ en: { 'legal.privacy.body': 'Text', 'legal.privacy.title': 'Our privacy policy' } }, builtIn);
  assert.deepEqual(pages.map((p) => [p.path, p.heading, p.en, p.ar]), [['/privacy', 'Our privacy policy', 'Text', null]]);
});

test('the Arabic text is added with its own heading when there is one', () => {
  const [p] = legalPages({ en: { 'legal.privacy.body': 'Text' }, ar: { 'legal.privacy.body': 'نص' } }, builtIn);
  assert.equal(p.heading, 'Privacy Policy');
  assert.deepEqual(p.ar, { heading: 'سياسة الخصوصية', body: 'نص' });
});

test('legal pages have their own description', () => {
  for (const path of ['/privacy', '/terms']) assert.notEqual(metaFor(path).description, metaFor('/').description);
});

test('the build uses the site Markdown component and lists legal pages it wrote in the sitemap', () => {
  assert.match(script, /createElement\(Markdown,/);
  assert.match(script, /\[\.\.\.staticUrls, \.\.\.legalUrls, \.\.\.postUrls\]/);
});
