// The public blog showed "No posts yet" when the API failed, and a post said it "does not
// exist" when the server only had an error. A failed load now says so and offers a retry.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..', 'client', 'src');
const blog = readFileSync(join(root, 'pages', 'Blog.tsx'), 'utf8');
const i18n = readFileSync(join(root, 'contexts', 'I18nContext.tsx'), 'utf8');

test('server errors count as a failed load on the list and on a post', () => {
  assert.equal(blog.match(/if \(!r\.ok\) throw/g)?.length, 2);
  assert.equal(blog.match(/if \(!stale\) setFailed\(true\)/g)?.length, 2);
  assert.doesNotMatch(blog, /failed \|\| /);
});

test('only a 404 means the post does not exist', () => {
  assert.match(blog, /if \(r\.status === 404\) return null;/);
  assert.doesNotMatch(blog, /catch\(\(\) => setPost\(null\)\)/);
});

test('both pages offer a translated retry', () => {
  assert.equal(blog.match(/<LoadError message=\{t\('blog\.load_error'\)\} onRetry=\{[^}]+\} retryLabel=\{t\('blog\.retry'\)\} \/>/g)?.length, 2);
  for (const key of ['blog.load_error', 'blog.retry']) assert.equal(i18n.split(`'${key}':`).length - 1, 3, key);
});
