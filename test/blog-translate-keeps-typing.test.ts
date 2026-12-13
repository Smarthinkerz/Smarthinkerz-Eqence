// Admin blog editor: "Translate from English with AI" can take two to three minutes. Its result
// replaced all three Arabic fields, so Arabic typed meanwhile was lost without a word.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fillUntouched } from '../client/src/lib/keepTyped';

const before = { titleAr: '', excerptAr: '', bodyAr: 'old' };
const result = { titleAr: 'عنوان', excerptAr: 'مقتطف', bodyAr: 'نص' };

test('fields untouched during the translation take the translated text', () => {
  const r = fillUntouched({ ...before }, before, result);
  assert.deepEqual(r.value, result);
  assert.equal(r.kept, false);
});

test('a field typed into during the translation keeps what was typed', () => {
  const r = fillUntouched({ ...before, bodyAr: 'نص كتبته بنفسي' }, before, result);
  assert.equal(r.value.bodyAr, 'نص كتبته بنفسي');
  assert.equal(r.value.titleAr, 'عنوان');
  assert.equal(r.value.excerptAr, 'مقتطف');
  assert.equal(r.kept, true);
});

const blog = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'AdminBlog.tsx'), 'utf8');
const fn = blog.slice(blog.indexOf('async function translateToArabic'), blog.indexOf('async function remove'));

test('translateToArabic merges with fillUntouched instead of overwriting the Arabic fields', () => {
  assert.ok(fn.length > 0, 'translateToArabic exists');
  assert.doesNotMatch(fn, /\{ \.\.\.p, titleAr: ta, excerptAr: xa, bodyAr: ba \}/);
  assert.match(fn, /fillUntouched\(/);
  assert.match(fn, /except the ones you edited during the translation/);
});
