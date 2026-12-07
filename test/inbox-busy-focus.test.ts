// Inbox review cards: Approve, Discard, Draft a reply and Remove were natively disabled while
// a request ran. In Chromium a focused button that turns disabled drops keyboard focus to the
// page body, and on a failure nothing put it back. They now use aria-disabled (same dimmed
// look) and the card ignores presses while busy. Native disabled stays only for conditions
// that are not about busy: an empty reply and no AI replies left on the plan.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'Inbox.tsx'), 'utf8');

test('no busy state sets the native disabled attribute', () => {
  assert.doesNotMatch(s, /(?<!-)\bdisabled=\{[^}]*\bbusy\b/);
});

test('the card ignores presses while a request runs', () => {
  assert.match(s, /async function run\(action: CardAction, fn: \(\) => Promise<unknown>\) \{\n\s*if \(busy\) return;\n\s*setPending\(action\)/);
  assert.match(s, /onClick=\{\(\) => !busy && confirm\('Remove this entry\?'\) && run\(/);
});

test('busy buttons are marked and still look unavailable', () => {
  assert.equal((s.match(/aria-disabled=\{busy\}/g) ?? []).length, 4);
  assert.equal((s.match(/aria-disabled:opacity-60/g) ?? []).length, 4);
});

test('non busy conditions keep the native attribute', () => {
  assert.match(s, /disabled=\{!text\.trim\(\)\} aria-disabled=\{busy\}/);
  assert.match(s, /disabled=\{!canDraft\} aria-disabled=\{busy\}/);
});
