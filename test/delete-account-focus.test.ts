// Account, Delete account: pressing "Delete my account…" removed that button and Cancel
// removed the form, so keyboard focus fell to the page body both times.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const page = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'Account.tsx'), 'utf8');
const del = page.slice(page.indexOf('function DeleteAccount'));

test('opening the form focuses the password field', () => {
  assert.match(del, /<input id="del-pw" autoFocus type="password"/);
});

test('Cancel returns focus to the button that opened the form', () => {
  assert.match(del, /<button ref=\{opener\} className=[^\n]*>Delete my account…<\/button>/);
  assert.match(del, /<button type="button" className=\{btn\} onClick=\{cancel\}>Cancel<\/button>/);
  assert.match(del, /function cancel\(\) \{ reopenFocus\.current = true; setOpen\(false\); setNote\(null\); \}/);
  assert.match(del, /if \(!open && reopenFocus\.current\) \{ reopenFocus\.current = false; opener\.current\?\.focus\(\); \}/);
  // hooks stay above any early return
  assert.ok(del.indexOf('useRef<HTMLButtonElement>(null)') < del.indexOf('return ('));
});
