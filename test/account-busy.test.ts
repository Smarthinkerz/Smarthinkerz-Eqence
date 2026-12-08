// Account: Sign out other devices and Sign out everywhere said nothing while they ran and a
// second press sent a second request; the super user plan buttons had the same gap.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'Account.tsx'), 'utf8');
const revoke = s.slice(s.indexOf('async function revoke('), s.indexOf('\n  }\n', s.indexOf('async function revoke(')));
const viewAs = s.slice(s.indexOf('function ViewAs()'), s.indexOf('function ChangePassword()'));

test('a sign out ignores presses while one runs, before asking to confirm', () => {
  const guard = revoke.indexOf('if (revoking) return;');
  assert.ok(guard > 0 && guard < revoke.indexOf('confirm('));
  assert.ok(revoke.indexOf('setRevoking(scope)') > revoke.indexOf('confirm('));
});

test('the sign out busy state clears after a failure and after the list reloads', () => {
  assert.match(revoke, /errorText\(e, 'Could not sign out\.'\) \}\); setRevoking\(null\); return; \}/);
  assert.ok(revoke.indexOf('await loadSessions()') < revoke.lastIndexOf('setRevoking(null)'));
});

test('only the pressed sign out button says it is running, and none use disabled', () => {
  assert.match(s, /aria-disabled=\{!!revoking\} onClick=\{\(\) => revoke\('others'\)\}>\{revoking === 'others' \? 'Signing out…' : 'Sign out other devices'\}/);
  assert.match(s, /aria-disabled=\{!!revoking\} onClick=\{\(\) => revoke\('all'\)\}>\{revoking === 'all' \? 'Signing out…' : 'Sign out everywhere'\}/);
  assert.doesNotMatch(s, /(?<![-\w])disabled=\{(?!confirmText)/);
});

test('plan buttons ignore presses while a switch runs and say Switching on the pressed one', () => {
  assert.match(viewAs, /if \(switching\) return;/);
  assert.ok(viewAs.indexOf('if (switching) return;') < viewAs.indexOf("api<{ current: string }>('/api/v1/me/view-as', { method: 'PUT'"));
  assert.match(viewAs, /finally \{ setSwitching\(null\); \}/);
  assert.match(viewAs, /aria-disabled=\{!!switching\}/);
  assert.match(viewAs, /\{switching === o \? 'Switching…' : label\(o\)\}/);
});
