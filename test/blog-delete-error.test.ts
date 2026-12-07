// Admin blog editor: Delete had no error handling. A failed delete left an unhandled
// promise rejection and the page said nothing, so the post looked deleted or stuck.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const blog = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'AdminBlog.tsx'), 'utf8');
const remove = blog.slice(blog.indexOf('async function remove()'), blog.indexOf('const btn ='));

test('a failed delete shows a message and stays on the post', () => {
  assert.match(remove, /try \{ await api\(`\/api\/v1\/admin\/blog\/\$\{post!\.id\}`, \{ method: 'DELETE' \}\); \}/);
  assert.match(remove, /catch \(e\) \{ setMsg\(\{ ok: false, text: errorText\(e, 'Could not delete the post\.'\) \}\);( setBusy\(''\);)? return; \}/);
});

test('the post list opens only after a successful delete', () => {
  assert.ok(remove.indexOf('catch (e)') < remove.indexOf("navigate('/app/admin/blog')"));
});
