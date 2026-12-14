// Reset password replaced the form with "Your password is changed" outside any live region,
// so screen readers said nothing and keyboard focus fell to the top of the page. On Sign in,
// switching to Forgot password or Create account kept the old form's error ("Email or password
// is incorrect") and dropped focus to the page body because the pressed link was removed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const app = join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app');
const reset = readFileSync(join(app, 'ResetPassword.tsx'), 'utf8');
const signIn = readFileSync(join(app, 'SignIn.tsx'), 'utf8');

test('reset password success is inside a status region that is always mounted', () => {
  const region = reset.indexOf('<div role="status"');
  assert.ok(region > 0, 'status region exists');
  assert.ok(region < reset.indexOf('{!token ?'), 'region sits outside the token and state conditional');
  assert.match(reset, /className=\{state === 'done' \? 'text-gray-700' : 'sr-only'\}/);
  const msg = reset.indexOf('Your password is changed.');
  assert.ok(msg > region && msg < reset.indexOf('</div>', region), 'message is inside the region');
  assert.equal(reset.split('Your password is changed.').length - 1, 1);
});

test('reset password success moves focus to the Sign in link', () => {
  assert.match(reset, /<Link ref=\{signInLink\} href="\/app\/sign-in"/);
  assert.match(reset, /if \(state === 'done'\) signInLink\.current\?\.focus\(\)/);
});

test('switching sign in forms clears old messages and focuses the heading', () => {
  assert.match(signIn, /function switchMode\(m: 'in' \| 'up' \| 'forgot'\) \{\s*attempt\.current\+\+;\s*setMode\(m\); setError\(''\); setNotice\(''\);/);
  assert.equal(signIn.split('setMode(').length - 1, 1, 'only switchMode changes the form');
  assert.match(signIn, /<h1 ref=\{heading\} tabIndex=\{-1\}/);
  assert.match(signIn, /if \(switched\.current\) heading\.current\?\.focus\(\)/);
});
