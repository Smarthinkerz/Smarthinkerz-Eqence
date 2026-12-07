// Connections: Sync now and Disconnect had no busy guard. A quick second press sent a second
// request; for Sync now the server's rate limit then answered with an error right after
// "Sync queued.", which read as a failure. While a row request runs, both row buttons are
// aria-disabled (not disabled, which drops keyboard focus) and a second press is ignored.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const page = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'Connections.tsx'), 'utf8');
const fn = (name: string) => page.slice(page.indexOf(`async function ${name}(`), page.indexOf('\n  }\n', page.indexOf(`async function ${name}(`)));

test('Sync now ignores a press while a row request runs and clears the guard after', () => {
  const s = fn('syncNow');
  assert.match(s, /if \(rowBusy\) return;/);
  assert.match(s, /setRowBusy\(\{ id, action: 'sync' \}\)/);
  assert.match(s, /finally \{ setRowBusy\(null\); \}/);
});

test('Disconnect ignores a press while a row request runs, before asking to confirm', () => {
  const s = fn('disconnect');
  assert.ok(s.indexOf('if (rowBusy) return;') >= 0 && s.indexOf('if (rowBusy) return;') < s.indexOf('confirm('));
  assert.match(s, /setRowBusy\(\{ id, action: 'disconnect' \}\)/);
  assert.match(s, /finally \{ setRowBusy\(null\); \}/);
});

test('row buttons use aria-disabled, never the native disabled attribute', () => {
  assert.equal((page.match(/aria-disabled=\{!!rowBusy\}/g) ?? []).length, 2);
  assert.doesNotMatch(page, /\sdisabled=\{/);
});
