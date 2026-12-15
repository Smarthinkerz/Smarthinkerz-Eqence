// The 404 page was English only, without the site menu, and told search engines to index
// every address that does not exist (the host answers them with 200 and the app shell).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { robotsFor } from '../client/src/lib/pageMeta';

const root = join(import.meta.dirname, '..', 'client', 'src');
const read = (p: string) => readFileSync(join(root, p), 'utf8');

test('missing pages and the app are kept out of search, real pages are not', () => {
  assert.equal(robotsFor('/', false), 'index, follow');
  assert.equal(robotsFor('/blog/a-post', false), 'index, follow');
  assert.equal(robotsFor('/nope', true), 'noindex, follow');
  assert.equal(robotsFor('/app', false), 'noindex, nofollow');
  assert.equal(robotsFor('/app/nope', true), 'noindex, nofollow');
});

test('the 404 page and a missing blog post both ask not to be indexed', () => {
  assert.match(read('pages/NotFound.tsx'), /useNoIndex\(true\)/);
  const blog = read('pages/Blog.tsx');
  assert.match(blog, /const missing = post === null && !failed;/);
  assert.match(blog, /useNoIndex\(missing\)/);
});

test('the 404 page takes its words from the site text and links home', () => {
  const src = read('pages/NotFound.tsx');
  for (const key of ['notfound.title', 'notfound.body', 'notfound.home']) assert.ok(src.includes(`t('${key}')`), key);
  assert.match(src, /<Link href="\/"/);
});
