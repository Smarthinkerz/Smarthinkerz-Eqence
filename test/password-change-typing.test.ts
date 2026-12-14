import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { clearSent } from '../client/src/lib/keepTyped';

const sent = { current: 'old password 1', next: 'new password 1' };

test('a password change with no typing meanwhile empties both fields', () => {
  assert.deepEqual(clearSent({ ...sent }, sent, ['current', 'next']), { value: { current: '', next: '' }, kept: false });
});

test('a new password edited during the change is kept and reported', () => {
  const r = clearSent({ ...sent, next: 'new password 2' }, sent, ['current', 'next']);
  assert.deepEqual(r, { value: { current: '', next: 'new password 2' }, kept: true });
});

test('the Account page empties the password fields from what is on screen when the change returns', () => {
  const src = readFileSync(new URL('../client/src/pages/app/Account.tsx', import.meta.url), 'utf8');
  assert.match(src, /clearSent\(fieldsNow\.current, sent, \['current', 'next'\]\)/);
  assert.match(src, /currentPassword: sent\.current, newPassword: sent\.next/);
  assert.doesNotMatch(src, /setCurrent\(''\); setNext\(''\);/);
  assert.match(src, /Password changed to the one entered when you pressed Change\./);
});
