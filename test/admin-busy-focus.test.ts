// Admin pages: the same focus loss PR #57 fixed in the app. A focused button that turns
// disabled while a request runs drops keyboard focus to the page body (Chromium), so Save,
// Publish, the AI writing buttons, the cover upload, the front page Save and the admin
// Sign in lost the user's place. They now use aria-disabled and their handlers ignore
// presses while busy.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const src = join(import.meta.dirname, '..', 'client', 'src');
const read = (f: string) => readFileSync(join(src, f), 'utf8');
const blog = read('pages/app/AdminBlog.tsx');
const content = read('pages/app/AdminContent.tsx');
const login = read('components/AdminLoginDialog.tsx');

test('no busy state sets the native disabled attribute', () => {
  for (const [f, s] of [['AdminBlog', blog], ['AdminContent', content], ['AdminLoginDialog', login]]) {
    assert.doesNotMatch(s, /(?<!-)\bdisabled=\{[^}]*\bbusy\b/, f);
  }
});

test('every function that starts a request ignores presses while busy', () => {
  for (const name of ['save(status', 'upload(file', 'ai(action', 'translateToArabic(']) {
    const body = blog.slice(blog.indexOf(`async function ${name}`));
    const guard = body.search(/if \(busy\) return/);
    assert.ok(guard > 0 && guard < body.indexOf('setBusy('), `AdminBlog ${name}`);
  }
  assert.match(content, /if \(busy \|\| uploading \|\| changed\.length === 0\) return;\n\s*setBusy\(true\)/);
  assert.match(login, /e\.preventDefault\(\);\n\s*if \(busy\) return;[^\n]*\n\s*setBusy\(true\)/);
});

test('busy controls still look unavailable', () => {
  assert.match(blog, /const btn = '[^']*aria-disabled:opacity-50'/);
  assert.equal((blog.match(/className=\{btn\} aria-disabled=\{!!busy\}/g) ?? []).length, 8);
  assert.match(blog, /btn-primary text-sm px-4 py-2 aria-disabled:opacity-50" aria-disabled=\{!!busy\}/);
  assert.match(blog, /aria-disabled=\{!!busy\}\n\s*className="[^"]*aria-disabled:opacity-50">/);
  assert.match(content, /aria-disabled=\{busy \|\| !!uploading \|\| changed\.length === 0\} className="[^"]*aria-disabled:opacity-50"/);
  assert.match(login, /type="submit" aria-disabled=\{busy\} className="[^"]*aria-disabled:opacity-60"/);
});

test('the cover upload and length select do nothing while busy', () => {
  assert.match(blog, /aria-label="Upload a cover image" aria-disabled=\{!!busy\}\n\s*onClick=\{\(e\) => \{ if \(busy\) e\.preventDefault\(\); \}\}/);
  assert.match(blog, /onChange=\{\(e\) => \{ if \(!busy\) setLength\(/);
});

test('Improve body keeps the native attribute for an empty body', () => {
  assert.match(blog, /disabled=\{!\(post\.bodyEn \?\? ''\)\.trim\(\)\} aria-disabled=\{!!busy\}/);
});
