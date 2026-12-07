// Sequences: Delete had no busy guard, so a second press could send a second DELETE (or
// start one during a save), it said nothing while it ran and nothing once the sequence was
// gone, and every row's Edit and Delete buttons had the same name for screen readers.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'Sequences.tsx'), 'utf8');
const remove = s.slice(s.indexOf('async function remove('), s.indexOf('\n  }\n', s.indexOf('async function remove(')));

test('Delete is ignored while a delete or save runs, before asking to confirm', () => {
  const guard = remove.indexOf('if (deleting || busy) return;');
  assert.ok(guard > 0 && guard < remove.indexOf('confirm('));
  assert.ok(remove.indexOf('setDeleting(s.id)') > remove.indexOf('confirm('));
});

test('the busy state clears after a failure and after the list reloads', () => {
  assert.match(remove, /errorText\(err, 'Could not delete\.'\) \}\); setDeleting\(null\); return; \}/);
  assert.ok(remove.indexOf('await load()') < remove.lastIndexOf('setDeleting(null);'));
});

test('a deleted sequence is announced and focus moves on after the reload', () => {
  assert.match(remove, /setNote\(\{ ok: true, text: 'Sequence deleted\.' \}\)/);
  assert.ok(remove.indexOf("setFocusTarget({ kind: 'closed' })") > remove.indexOf('await load()'));
});

test('row buttons name their sequence and Delete says when it runs', () => {
  assert.match(s, /aria-label=\{`Edit \$\{s\.name\}`\}/);
  assert.match(s, /aria-disabled=\{!!deleting\} aria-label=\{deleting === s\.id \? `Deleting \$\{s\.name\}` : `Delete \$\{s\.name\}`\}/);
  assert.match(s, /\{deleting === s\.id \? 'Deleting…' : 'Delete'\}/);
  assert.doesNotMatch(s, /(?<![-\w])disabled=\{/);
});
