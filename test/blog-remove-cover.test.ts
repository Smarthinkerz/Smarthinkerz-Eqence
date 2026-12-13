// Admin blog editor: "Remove cover" was not guarded while a save, upload or AI request ran.
// Pressed during an upload, the upload result put a cover back right after it was removed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const blog = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'AdminBlog.tsx'), 'utf8');
const fn = blog.slice(blog.indexOf('function removeCover()'), blog.indexOf('async function ai('));
const button = blog.split('\n').find((l) => l.includes('>Remove cover</button>')) ?? '';

test('removeCover does nothing while another action is busy', () => {
  assert.ok(fn.length > 0, 'removeCover exists');
  assert.ok(fn.indexOf('if (busy) return;') >= 0);
  assert.ok(fn.indexOf('if (busy) return;') < fn.indexOf("set('coverUrl', '')"));
});

test('the Remove cover button calls the guarded function and shows as unavailable while busy', () => {
  assert.match(button, /onClick=\{removeCover\}/);
  assert.match(button, /aria-disabled=\{!!busy\}/);
  assert.doesNotMatch(button, /onClick=\{\(\) => set\('coverUrl'/);
});
