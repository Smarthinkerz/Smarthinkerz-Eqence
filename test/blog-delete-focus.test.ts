// Admin blog: after Delete the editor (with the focused Delete button) is replaced by the post
// list and focus fell to the page body with nothing said. The editor now passes
// { deleted: true } in the history state; the list focuses its heading, says "Post deleted."
// through a live region that was already mounted, and clears the state so a reload is quiet.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'AdminBlog.tsx'), 'utf8');
const list = s.slice(s.indexOf('function ListBody()'), s.indexOf('export function AdminBlogEdit()'));
const remove = s.slice(s.indexOf('async function remove()'), s.indexOf('\n  }\n', s.indexOf('async function remove()')));

test('a successful delete tells the list through the history state', () => {
  assert.match(remove, /navigate\('\/app\/admin\/blog', \{ state: \{ deleted: true \} \}\);/);
});

test('the list heading can take focus', () => {
  assert.match(list, /<h1 ref=\{headingRef\} tabIndex=\{-1\} className="[^"]*outline-none [^"]*focus-visible:ring-2[^"]*">Blog posts<\/h1>/);
});

test('after a delete the list focuses its heading, says so, and clears the state', () => {
  const effect = list.slice(list.indexOf('?.deleted !== true) return;'));
  assert.ok(effect.length > 0);
  const clear = effect.indexOf("history.replaceState(null, '')");
  const focus = effect.indexOf('headingRef.current?.focus()');
  const say = effect.indexOf("setNote({ ok: true, text: 'Post deleted.' })");
  assert.ok(clear > 0 && focus > clear && say > focus);
});

test('the live region is on the list page from the first render', () => {
  assert.match(list, /<LiveNote note=\{note\} /);
  assert.match(list, /useState<Note>\(null\)/);
});
