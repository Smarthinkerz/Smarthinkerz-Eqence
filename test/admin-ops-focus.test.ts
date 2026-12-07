// Admin Audit log, Security and System pages: keyboard focus and double presses.
// - Audit paging: Next on the last page (and Previous on the first) turned natively disabled
//   while focused, which drops keyboard focus to the page body in Chromium.
// - Security and System: End, End all, Remove ban, Revoke, Retry and Retry all remove the
//   pressed button when the list reloads; "I have saved it" removes the key box. Focus now
//   moves to the section heading (or Create key) instead of the page body.
// - Create key, Ban, Retry and Export CSV ignored nothing while a request ran, so a second
//   Enter created a second API key or sent a second request.
// - Copy gave no feedback and failed silently.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'AdminOps.tsx'), 'utf8');
const body = (name: string) => s.slice(s.indexOf(name), s.indexOf('\n  }', s.indexOf(name)));

test('no control on the page uses the native disabled attribute', () => {
  assert.doesNotMatch(s, /(?<![-\w])disabled=\{/);
  assert.match(s, /const btn = '[^']*aria-disabled:opacity-50'/);
});

test('audit paging keeps focus and does nothing past the first or last page', () => {
  assert.match(s, /aria-disabled=\{page <= 1\} onClick=\{\(\) => \{ if \(page > 1\) setPage\(page - 1\); \}\}>Previous/);
  assert.match(s, /aria-disabled=\{page >= pages\} onClick=\{\(\) => \{ if \(page < pages\) setPage\(page \+ 1\); \}\}>Next/);
});

test('requests ignore presses while one is running', () => {
  for (const name of ['async function exportCsv()', 'const run = async', 'async function replay(']) {
    const b = body(name);
    const guard = b.search(/if \((exporting|busy)\) return;/);
    assert.ok(guard > 0 && guard < b.search(/set(Exporting\(true\)|Busy\((?!null))/), name);
  }
  assert.match(s, /e\.preventDefault\(\);\n\s*if \(busy\) return;\n\s*setIssued\(null\);/);
  assert.match(s, /ref=\{createKeyButton\} aria-disabled=\{!!busy\}/);
  assert.match(s, /<button aria-disabled=\{!!busy\} className="[^"]*aria-disabled:opacity-50">\{busy === 'ban' \? 'Banning…' : 'Ban'\}</);
});

test('a busy state is always cleared, also after a failure', () => {
  const r = body('const run = async');
  assert.match(r, /catch \(e\) \{ setNote\(\{ ok: false[^}]*\}\); setBusy\(null\); return; \}/);
  assert.match(r, /await load\(\);\n\s*setBusy\(null\);\n\s*focusTo\?\.current\?\.focus\(\);/);
  const p = body('async function replay(');
  assert.match(p, /setBusy\(null\); return; \}/);
  assert.match(p, /await load\(\);\n\s*setBusy\(null\);\n\s*jobsHeading\.current\?\.focus\(\);/);
  assert.match(body('async function exportCsv()'), /finally \{ setExporting\(false\); \}/);
});

test('actions that remove the pressed button move focus to a heading', () => {
  for (const ref of ['sessionsHeading', 'bansHeading', 'keysHeading', 'jobsHeading']) {
    assert.match(s, new RegExp(`<h2 ref=\\{${ref}\\} tabIndex=\\{-1\\}`), ref);
  }
  assert.equal((s.match(/, sessionsHeading\)\}>\{busy === `end(all)?:\$\{s\.id\}`/g) ?? []).length, 2);
  assert.match(s, /, bansHeading\)\}>\{busy === `unban:/);
  assert.match(s, /, keysHeading\)\}>\{busy === `revoke:/);
  assert.match(s, /setIssued\(null\); setNote\(null\); createKeyButton\.current\?\.focus\(\);/);
});

test('Ban address moves focus into the ban form', () => {
  assert.match(s, /setBan\(\{ \.\.\.ban, ip: s\.ipAddress! \}\); banIpInput\.current\?\.focus\(\);/);
  assert.match(s, /<input ref=\{banIpInput\} required/);
});

test('row buttons say which row they act on', () => {
  for (const label of ['End this session of ${s.email}', 'Sign ${s.email} out everywhere', 'Ban address ${s.ipAddress}',
    'Remove ban on ${b.ip}', 'Revoke key eqk_${k.keyId}', 'Retry job ${j.id}, ${j.topic}']) {
    // The label may switch to a busy wording first; the idle wording must still be there.
    assert.ok(s.includes(`aria-label={\`${label}\`}`) || s.includes(`: \`${label}\`}`), label);
  }
});

test('Copy reports whether the key was copied', () => {
  const c = body('async function copyKey(');
  assert.match(c, /'Key copied\.'/);
  assert.match(c, /ok: false, text: 'Could not copy the key\. Select it and copy it yourself\.'/);
  assert.match(s, /onClick=\{\(\) => copyKey\(issued\)\}>Copy/);
});
