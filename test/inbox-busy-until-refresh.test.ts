// Inbox and Comments review cards: the busy state used to end when the request finished, but
// the card kept showing the old buttons until the page refresh answered. A second press of
// "Draft a reply" in that gap drafted again and used another AI reply from the plan. The card
// now stays busy until the refresh lands, and a failed request still frees it at once.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'Inbox.tsx'), 'utf8');
const run = s.slice(s.indexOf('async function run('), s.indexOf('const approve ='));

test('the card stays busy until the page refresh finishes', () => {
  assert.match(run, /try \{ await onChange\(\); \}\n\s*finally \{ setPending\(null\); \}/);
  assert.ok(run.indexOf('await fn()') < run.indexOf('await onChange()'));
});

test('the request itself no longer ends the busy state before the refresh', () => {
  assert.doesNotMatch(run, /try \{ await fn\(\); \}[\s\S]*?finally \{ setPending\(null\); \}[\s\S]*await onChange/);
});

test('a failed request frees the card and skips the refresh', () => {
  assert.match(run, /catch \(err\) \{ setError\(errorText\(err, 'Something went wrong\.'\)\); setPending\(null\); return; \}/);
});
