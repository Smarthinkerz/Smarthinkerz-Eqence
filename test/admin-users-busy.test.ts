// Admin Users: Make admin/Make user and Disable/Re-enable said nothing while the change ran,
// and nothing stopped a second change (on the same or another row) from starting before the
// list reloaded. Now a running change marks every row button aria-disabled, the pressed one
// says what is happening, and further presses are ignored until the list shows the result.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'AdminUsers.tsx'), 'utf8');
const change = s.slice(s.indexOf('async function change('), s.indexOf('\n  }\n', s.indexOf('async function change(')));

test('a change is ignored while another runs, before asking to confirm', () => {
  const guard = change.indexOf('if (rowBusy) return;');
  assert.ok(guard > 0 && guard < change.indexOf('confirm('));
});

test('the busy row is set after confirm and cleared after the reload', () => {
  assert.ok(change.indexOf("setRowBusy({ id: u.id, action: body.role ? 'role' : 'access' })") > change.indexOf('confirm('));
  assert.ok(change.indexOf('await load();') < change.indexOf('finally { setRowBusy(null); }'));
});

test('row buttons are aria-disabled while a change runs and never natively disabled', () => {
  assert.equal((s.match(/aria-disabled=\{!!rowBusy\}/g) ?? []).length, 4);
  assert.doesNotMatch(s, /(?<![-\w])disabled=\{/);
});

test('the pressed button says what is happening', () => {
  assert.match(s, /\{busyRole \? 'Updating role…' : 'Make user'\}/);
  assert.match(s, /\{busyRole \? 'Updating role…' : 'Make admin'\}/);
  assert.match(s, /\{busyAccess \? 'Enabling…' : 'Re-enable'\}/);
  assert.match(s, /\{busyAccess \? 'Disabling…' : 'Disable'\}/);
});
