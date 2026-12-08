// Reset password: the Save button kept its label while the request ran, and the field had
// no visible label or length hint (only an aria-label), so a too short password was a surprise.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'ResetPassword.tsx'), 'utf8');

test('Save says Saving while the request runs and keeps focus (aria-disabled)', () => {
  assert.match(s, /aria-disabled=\{state === 'busy'\}>\{state === 'busy' \? 'Saving…' : 'Save password'\}<\/button>/);
  assert.doesNotMatch(s, /(?<![-\w])disabled=\{/);
});

test('the new password field has a visible label and the length hint is read with it', () => {
  assert.match(s, /<label htmlFor="new-password"[^>]*>New password<\/label>/);
  assert.match(s, /id="new-password" type="password" minLength=\{10\}[^>]*aria-describedby="new-password-hint"/);
  assert.match(s, /<p id="new-password-hint"[^>]*>At least 10 characters\.<\/p>/);
  assert.doesNotMatch(s, /aria-label="New password"/);
});
