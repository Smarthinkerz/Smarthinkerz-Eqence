// Sequences editor: "Add message" turned natively disabled while focused once the last
// allowed message was added, which drops keyboard focus to the page body in Chromium, and
// the new message field was never focused. Now the button uses aria-disabled with a guard,
// says why it is unavailable, and focus moves to the new message text.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'Sequences.tsx'), 'utf8');

test('Add message never sets the native disabled attribute', () => {
  const btn = s.match(/<button[^>]*>Add message<\/button>/)?.[0] ?? '';
  assert.ok(btn, 'Add message button found');
  assert.doesNotMatch(btn, /(?<!-)\bdisabled=/);
  assert.match(btn, /aria-disabled=\{atMax\}/);
  assert.match(btn, /aria-disabled:opacity-60/);
  assert.match(btn, /onClick=\{addStep\}/);
});

test('addStep ignores presses at the limit and focuses the new message', () => {
  assert.match(s, /const addStep = \(\) => \{\n\s*if \(!draft \|\| atMax\) return;/);
  assert.match(s, /setFocusTarget\(\{ kind: 'step', index: draft\.steps\.length \}\)/);
  assert.match(s, /const atMax = !!draft && !!data && draft\.steps\.length >= data\.maxSteps;/);
});

test('the limit is explained and tied to the button', () => {
  assert.match(s, /aria-describedby=\{atMax \? 'sq-max' : undefined\}/);
  assert.match(s, /<p id="sq-max"[^>]*>A sequence can have up to \{data\.maxSteps\} messages\.<\/p>/);
});
