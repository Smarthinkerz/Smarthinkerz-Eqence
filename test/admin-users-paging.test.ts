// Admin Users page: the API returns 50 accounts per page, but the page never asked for any
// page past the first, so accounts beyond the newest 50 could only be found by search.
// Also checks the plainer confirm and success wording.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..');
const s = readFileSync(join(root, 'client', 'src', 'pages', 'app', 'AdminUsers.tsx'), 'utf8');
const apiSrc = readFileSync(join(root, 'apps', 'api', 'src', 'adminUsers.ts'), 'utf8');

test('page size matches the API limit', () => {
  const size = Number(s.match(/const PAGE_SIZE = (\d+);/)?.[1]);
  const listRoute = apiSrc.slice(apiSrc.indexOf("app.get('/api/v1/admin/users'"), apiSrc.indexOf("app.patch('/api/v1/admin/users/:id'"));
  assert.match(listRoute, new RegExp(`\\.limit\\(${size}\\)\\.offset\\(\\(page - 1\\) \\* ${size}\\)`));
});

test('the list request sends the page and reloads when it changes', () => {
  assert.match(s, /\/api\/v1\/admin\/users\?q=\$\{encodeURIComponent\(q\)\}&page=\$\{page\}`/);
  assert.match(s, /\[q, page(, latest)?\]\);/);
});

test('a new search starts at the first page', () => {
  assert.match(s, /onChange=\{\(e\) => \{ setQ\(e\.target\.value\); setPage\(1\); \}\}/);
});

test('paging buttons keep focus and stop at the first and last page', () => {
  assert.doesNotMatch(s, /(?<![-\w])disabled=\{/);
  assert.match(s, /const btn = '[^']*aria-disabled:opacity-50'/);
  assert.match(s, /aria-disabled=\{page <= 1\} onClick=\{\(\) => \{ if \(page > 1\) setPage\(page - 1\); \}\}>Previous/);
  assert.match(s, /aria-disabled=\{page >= pages\} onClick=\{\(\) => \{ if \(page < pages\) setPage\(page \+ 1\); \}\}>Next/);
  assert.match(s, /Showing \{first\} to \{first \+ rows\.length - 1\} of \{total\}/);
});

test('the range counts from the page on screen, not the one still loading', () => {
  assert.match(s, /setShownPage\(page\);/);
  assert.match(s, /const first = \(shownPage - 1\) \* PAGE_SIZE \+ 1;/);
});

test('an emptied page falls back to the first page', () => {
  assert.match(s, /if \(!r\.users\.length && page > 1\) \{ setPage\(1\); return; \}/);
});

test('confirm and success text are plain sentences', () => {
  assert.doesNotMatch(s, /`\$\{what\}: \$\{u\.email\}`/);
  assert.match(s, /setMsg\(\{ ok: true, text: `\$\{u\.email\} \$\{done\}` \}\)/);
  for (const t of ['is now an admin.', 'is now a regular user.', 'can sign in again.', 'is disabled and signed out.']) {
    assert.ok(s.includes(`'${t}'`), t);
  }
});
