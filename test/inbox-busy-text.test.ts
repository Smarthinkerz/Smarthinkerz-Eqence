// Inbox review cards: while a request ran, Approve and post and Discard kept their label, so a
// screen reader user heard nothing until the card changed; and pressing Remove made the Draft a
// reply button say "Drafting…". The card now records which request runs, and only the pressed
// button shows busy text.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'Inbox.tsx'), 'utf8');

test('each card request names its action', () => {
  assert.match(s, /const approve = \(reply: ReplyRow\) => run\('approve', /);
  assert.match(s, /run\('discard', \(\) => api\(`\/api\/v1\/responses\/\$\{open\.id\}\/reject`/);
  assert.match(s, /run\('draft', \(\) => api\(`\/api\/v1\/interactions\/\$\{row\.id\}\/draft`/);
  assert.match(s, /run\('remove', \(\) => api\(`\/api\/v1\/comments\/\$\{row\.id\}`/);
});

test('Approve and post and Discard show busy text while their request runs', () => {
  assert.match(s, /pending === 'approve' \? \(row\.manual \? 'Copying…' : 'Posting…'\)/);
  assert.match(s, /pending === 'discard' \? 'Discarding…' : 'Discard'/);
  assert.match(s, /pending === 'remove' \? 'Removing…' : 'Remove'/);
});

test('Draft a reply says Drafting only for its own request', () => {
  assert.match(s, /pending === 'draft' \? 'Drafting…' : 'Draft a reply'/);
  assert.doesNotMatch(s, /busy \? 'Drafting…'/);
});

test('the pending action is cleared after every request', () => {
  assert.match(s, /finally \{ setPending\(null\); \}/);
});
