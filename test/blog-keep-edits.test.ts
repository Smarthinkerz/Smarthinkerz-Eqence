// Blog editor: the excerpt, SEO, Arabic translation and cover upload results were written back
// with the post as it was when the button was pressed. A translation can run for minutes, so any
// text the admin typed meanwhile (title, body, other fields) was silently undone. Every update
// must start from the latest post.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'AdminBlog.tsx'), 'utf8');

test('no update spreads the post captured by the render', () => {
  assert.doesNotMatch(s, /setPost\(\{\s*\.\.\.post/);
});

test('results of long requests merge into the latest post', () => {
  assert.match(s, /setPost\(\(p\) => p && \{ \.\.\.p, coverUrl: j\.url \}\)/);
  assert.match(s, /setPost\(\(p\) => p && \{ \.\.\.p, titleAr: ta, excerptAr: xa, bodyAr: ba \}\)/);
  assert.match(s, /setPost\(\(p\) => p && \{ \.\.\.p, excerptEn: t \}\)/);
  assert.match(s, /\?\? p\.metaTitle, metaDescription: .*\?\? p\.metaDescription \}\)/);
});

test('typing uses the latest post too', () => {
  assert.match(s, /const set = \(k: keyof AdminPost, v: string\) => setPost\(\(p\) => p && \{ \.\.\.p, \[k\]: v \}\);/);
});
