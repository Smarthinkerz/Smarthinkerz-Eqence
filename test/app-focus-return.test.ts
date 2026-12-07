// Keyboard focus fell back to the page body after Approve or Discard in the inbox, and after
// New sequence, Edit, Cancel, Save, Remove message and Delete in Auto-DM sequences, because
// the pressed button was removed. Keyboard and screen reader users had to start over from
// the top of the page. Focus now moves to the card, the form heading, the button that
// opened the form, or the main region.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const app = join(import.meta.dirname, '..', 'client', 'src');
const read = (p: string) => readFileSync(join(app, p), 'utf8');
const inbox = read('pages/app/Inbox.tsx');
const seq = read('pages/app/Sequences.tsx');
const shell = read('pages/app/AppShell.tsx');
const focus = read('lib/focus.ts');

test('the app main region can take focus as the last fallback', () => {
  assert.match(shell, /<main id="main" tabIndex=\{-1\}/);
  assert.match(focus, /getElementById\('main'\)/);
});

test('inbox cards keep focus after Approve, Discard or Draft', () => {
  assert.match(inbox, /<article ref=\{cardRef\} tabIndex=\{-1\}/);
  const run = inbox.slice(inbox.indexOf('async function run('), inbox.indexOf('const approve ='));
  assert.match(run, /cardRef\.current\?\.focus\(\)/);
  assert.match(run, /await onChange\(\)/);
  assert.match(run, /if \(focusLost\(\)\) focusFirst\(/);
});

test('inbox filter buttons say which one is on', () => {
  assert.match(inbox, /onClick=\{\(\) => setFilter\(f\.key\)\} aria-pressed=\{filter === f\.key\}/);
});

test('sequence form moves focus when it opens and closes', () => {
  assert.match(seq, /<h2 ref=\{formHeading\} tabIndex=\{-1\}/);
  assert.match(seq, /<h1 ref=\{pageHeading\} tabIndex=\{-1\}/);
  assert.match(seq, /onClick=\{\(\) => openDraft\(blank\(\)\)\}>New sequence/);
  assert.match(seq, /onClick=\{closeDraft\}>Cancel/);
  assert.equal(seq.split('setDraft(null)').length - 1, 1, 'only closeDraft clears the form');
  assert.match(seq, /const closeDraft = \(\) => \{ setDraft\(null\);/);
  assert.match(seq, /focusFirst\(opener\.current, newButton\.current, pageHeading\.current\)/);
});

test('removing a message or a sequence keeps focus on the page', () => {
  assert.match(seq, /setFocusTarget\(\{ kind: 'step', index: Math\.max\(0, i - 1\) \}\)/);
  assert.match(seq, /<textarea id=\{`sq-step-\$\{i\}`\}/);
  const start = seq.indexOf('async function remove(');
  const remove = seq.slice(start, seq.indexOf('\n  }\n', start));
  assert.match(remove, /setFocusTarget\(\{ kind: 'closed' \}\)/);
});
