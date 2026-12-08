import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { keepTypedDuringSave } from './keepTyped';

const saved = { id: '1', titleEn: 'Hello', bodyEn: 'Body', updatedAt: 't2' };

test('fields typed during the save keep the new text and stay unsaved', () => {
  const current = { id: '1', titleEn: 'Hello again', bodyEn: 'Body', updatedAt: 't1' };
  const r = keepTypedDuringSave(current, { titleEn: 'Hello', bodyEn: 'Body' }, saved);
  assert.equal(r.value.titleEn, 'Hello again');
  assert.equal(r.value.bodyEn, 'Body');
  assert.equal(r.value.updatedAt, 't2');
  assert.equal(r.pending, true);
});

test('with nothing typed, the saved record is taken as is', () => {
  const current = { id: '1', titleEn: ' Hello ', bodyEn: 'Body', updatedAt: 't1' };
  const r = keepTypedDuringSave(current, { titleEn: ' Hello ', bodyEn: 'Body' }, saved);
  assert.deepEqual(r.value, saved);
  assert.equal(r.pending, false);
});

const blog = readFileSync(join(import.meta.dirname, '..', 'pages', 'app', 'AdminBlog.tsx'), 'utf8');
const save = blog.slice(blog.indexOf('async function save'), blog.indexOf('async function upload'));

test('blog Save merges into the latest post instead of replacing it', () => {
  assert.doesNotMatch(save, /setPost\(r\.post\)/);
  assert.match(save, /setPost\(\(p\) => p && keepTypedDuringSave\(p, sent, r\.post\)\.value\)/);
  assert.match(save, /Text typed during the save is not saved yet\./);
});

test('a new post is not loaded again after its first save', () => {
  assert.match(blog, /if \(!\(post && post\.id === params\?\.id\)\) loadPost\(\)/);
});
