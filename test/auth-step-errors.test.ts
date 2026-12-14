// Sign in, code step and reset password: a network failure was shown as "That code did not
// match" or "The link is invalid or has expired", an expired code step gave no way back to the
// password form, and the sign in links under the code step changed the heading but kept the
// code form on screen.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ApiError, UNREACHABLE_MESSAGE } from '../client/src/lib/api';
import { CODE_STEP_EXPIRED, RESET_LINK_EXPIRED, codeErrorText, resetErrorText } from '../client/src/lib/authErrors';

const src = join(import.meta.dirname, '..', 'client', 'src');
const signIn = readFileSync(join(src, 'pages', 'app', 'SignIn.tsx'), 'utf8');
const reset = readFileSync(join(src, 'pages', 'app', 'ResetPassword.tsx'), 'utf8');
const code = readFileSync(join(src, 'components', 'TwoFactorCode.tsx'), 'utf8');

test('code step: a wrong code keeps the code texts', () => {
  assert.equal(codeErrorText(new ApiError('Invalid code', 401), false), 'That code did not match. Try the newest code from your app.');
  assert.equal(codeErrorText(new ApiError('Invalid backup code', 401), true), 'That backup code is not valid or was already used.');
});

test('code step: network failure, expired step, too many tries and server errors are told apart', () => {
  assert.equal(codeErrorText(new ApiError(UNREACHABLE_MESSAGE, 0), false), UNREACHABLE_MESSAGE);
  assert.equal(codeErrorText(new TypeError('Failed to fetch'), false), UNREACHABLE_MESSAGE);
  assert.equal(codeErrorText(new ApiError('x', 503), true), UNREACHABLE_MESSAGE);
  assert.equal(codeErrorText(new ApiError('Invalid two factor cookie', 401), false), CODE_STEP_EXPIRED);
  assert.match(codeErrorText(new ApiError('Too many attempts. Please request a new code.', 400), false), /Back to sign in/);
  assert.match(codeErrorText(new ApiError('Too many requests', 429), false), /wait a minute/);
  assert.match(codeErrorText(new ApiError('Internal error', 500), false), /Something went wrong/);
});

test('reset: only the token answer says the link expired', () => {
  assert.deepEqual(resetErrorText(new ApiError('Invalid token', 400)), { text: RESET_LINK_EXPIRED, linkExpired: true });
  assert.deepEqual(resetErrorText(new ApiError(UNREACHABLE_MESSAGE, 0)), { text: UNREACHABLE_MESSAGE, linkExpired: false });
  assert.deepEqual(resetErrorText(new TypeError('Failed to fetch')), { text: UNREACHABLE_MESSAGE, linkExpired: false });
  assert.equal(resetErrorText(new ApiError('Password too short', 400)).text, 'The password needs at least 10 characters.');
  assert.equal(resetErrorText(new ApiError('Request failed (500)', 500)).linkExpired, false);
});

test('the texts have no dash characters', () => {
  const all = [CODE_STEP_EXPIRED, RESET_LINK_EXPIRED, codeErrorText(new ApiError('Too many attempts', 400), false),
    codeErrorText(new ApiError('x', 429), false), resetErrorText(new ApiError('x', 500)).text];
  for (const t of all) assert.doesNotMatch(t, /[-–—]/);
});

test('code step uses the helper and still focuses its field', () => {
  assert.match(code, /catch \(err\) \{\s*setError\(codeErrorText\(err, backup\)\);/);
  assert.match(code, /<input id="tfa-step-code" autoFocus/);
});

test('sign in: Back to sign in shows under the code step and leaves it', () => {
  assert.match(signIn, /\{mode === 'in' && !needCode && <>/);
  assert.match(signIn, /\{\(mode !== 'in' \|\| needCode\) && <button[^>]*onClick=\{\(\) => switchMode\('in'\)\}>Back to sign in<\/button>\}/);
  assert.match(signIn, /setMode\(m\); setError\(''\); setNotice\(''\); setNeedCode\(false\); setBusy\(false\);/);
});

test('sign in: an answer for a form that was left is ignored', () => {
  assert.match(signIn, /const mine = \+\+attempt\.current;/);
  assert.equal((signIn.match(/if \(attempt\.current !== mine\) return;/g) ?? []).length, 4);
  assert.match(signIn, /finally \{\s*if \(attempt\.current === mine\) setBusy\(false\);/);
});

test('sign in opens the reset form from ?mode=forgot, which the reset page links to', () => {
  assert.match(signIn, /params\.get\('mode'\) === 'forgot' \? 'forgot'/);
  assert.match(reset, /state === 'error' && linkExpired && \(\s*<p className="text-sm"><Link href="\/app\/sign-in\?mode=forgot"/);
  assert.doesNotMatch(reset, /errorText\(err, 'The link is invalid or has expired\.'\)/);
});

test('the admin sign in dialog gets a Back to sign in button on its code step', () => {
  const admin = readFileSync(join(src, 'components', 'AdminLoginDialog.tsx'), 'utf8');
  assert.match(admin, /<TwoFactorCode onVerified=\{finish\} onBack=\{\(\) => \{ setNeedCode\(false\); setError\(''\); \}\} \/>/);
  assert.match(code, /\{onBack && <button type="button"[^>]*onClick=\{onBack\}>Back to sign in<\/button>\}/);
  assert.doesNotMatch(signIn, /<TwoFactorCode[^>]*onBack/);
});
