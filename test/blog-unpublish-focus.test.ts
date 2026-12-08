// Admin blog editor: pressing Unpublish turned the post into a draft and removed the
// Unpublish button, so keyboard focus fell to the page body. Delete also had no busy
// guard, so it could start while a save, upload or AI request was still running.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const blog = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'AdminBlog.tsx'), 'utf8');
const save = blog.slice(blog.indexOf('async function save('), blog.indexOf('async function upload('));
const remove = blog.slice(blog.indexOf('async function remove()'), blog.indexOf('const btn ='));

test('after a save re-renders the buttons, lost focus moves to Publish', () => {
  assert.match(blog, /import \{ focusFirst, focusLost \} from '\.\.\/\.\.\/lib\/focus';/);
  assert.match(blog, /<button ref=\{publishRef\} className="btn-primary/);
  assert.match(blog, /if \(!refocus\.current\) return;\n\s*refocus\.current = false;\n\s*if \(focusLost\(\)\) focusFirst\(publishRef\.current\);\n\s*\}, \[post\]\);/);
  // Only a successful save asks for it, so loading the page never moves focus.
  const flag = save.indexOf('refocus.current = true');
  assert.ok(flag > save.indexOf('try {') && flag < save.indexOf('catch (e)'));
  assert.ok(flag < save.indexOf('setPost((p) => p && keepTypedDuringSave('));
});

test('the focus effect runs before the page can return early', () => {
  const effect = blog.indexOf('}, [post]);');
  assert.ok(effect > 0 && effect < blog.indexOf('if (!post) return ('));
});

test('Delete ignores presses while another request runs and says it is working', () => {
  assert.match(remove, /if \(busy \|\| !post!\.id \|\| !confirm\(/);
  assert.ok(remove.indexOf("setBusy('delete')") > remove.indexOf('confirm('));
  assert.match(remove, /catch \(e\) \{ setMsg\(\{ ok: false, text: errorText\(e, 'Could not delete the post\.'\) \}\); setBusy\(''\); return; \}/);
  assert.match(blog, /aria-disabled:opacity-50" aria-disabled=\{!!busy\} onClick=\{remove\}>\{busy === 'delete' \? 'Deleting…' : 'Delete'\}<\/button>/);
});

test('the AI panel does not say "Working…" during a delete', () => {
  assert.match(blog, /!\['save', 'upload', 'translate_ar', 'delete'\]\.includes\(busy\)/);
});
