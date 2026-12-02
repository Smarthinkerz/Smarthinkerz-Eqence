import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, UNREACHABLE_MESSAGE } from './api';
import { errorText, isNotFound, localizedErrorText } from './errors';

test('an API error shows its own message', () => {
  assert.equal(errorText(new ApiError('Store not found.', 404), 'Could not load.'), 'Store not found.');
  assert.equal(errorText(new ApiError(UNREACHABLE_MESSAGE, 0), 'Could not load.'), UNREACHABLE_MESSAGE);
});

test('lowercase API messages are shown as sentences', () => {
  assert.equal(errorText(new ApiError('password is incorrect', 400), 'x'), 'Password is incorrect.');
  assert.equal(errorText(new ApiError('monthly AI action limit reached (500)', 402), 'x'), 'Monthly AI action limit reached (500).');
  assert.equal(errorText(new ApiError('Too many attempts. Please wait.', 429), 'x'), 'Too many attempts. Please wait.');
});

test('generic server texts give the screen fallback', () => {
  assert.equal(errorText(new ApiError('internal error', 500), 'Could not save.'), 'Could not save.');
  assert.equal(errorText(new ApiError('not found', 404), 'Could not load this post.'), 'Could not load this post.');
  assert.equal(errorText(new ApiError('Request failed (418)', 418), 'Could not save.'), 'Could not save.');
});

test('code and browser errors never reach the screen', () => {
  assert.equal(errorText(new TypeError("Cannot read properties of undefined (reading 'id')"), 'Could not load.'), 'Could not load.');
  assert.equal(errorText(new TypeError('Failed to fetch'), 'Could not load.'), 'Could not load.');
  assert.equal(errorText(new Error('boom'), 'Could not load.'), 'Could not load.');
});

test('anything without a message falls back', () => {
  assert.equal(errorText(new ApiError('', 400), 'Could not load.'), 'Could not load.');
  assert.equal(errorText('boom', 'Could not load.'), 'Could not load.');
  assert.equal(errorText(undefined, 'Could not load.'), 'Could not load.');
});

test('only a 404 from the API counts as not found', () => {
  assert.equal(isNotFound(new ApiError('not found', 404)), true);
  assert.equal(isNotFound(new ApiError('We could not reach Eqence just now.', 0)), false);
  assert.equal(isNotFound(new ApiError('Request failed (500)', 500)), false);
  assert.equal(isNotFound(new Error('not found')), false);
  assert.equal(isNotFound(undefined), false);
});

test('the public widgets show API text only on the English site', () => {
  const copy = { fail: 'FAIL', limit: 'LIMIT' };
  assert.equal(localizedErrorText(new ApiError('Please slow down and try again in a minute.', 429), 'en', copy), 'Please slow down and try again in a minute.');
  assert.equal(localizedErrorText(new ApiError('internal error', 500), 'en', copy), 'FAIL');
  assert.equal(localizedErrorText(new TypeError('Failed to fetch'), 'en', copy), 'FAIL');
  assert.equal(localizedErrorText(new ApiError('Please slow down and try again in a minute.', 429), 'ar', copy), 'LIMIT');
  assert.equal(localizedErrorText(new ApiError('the demo could not answer just now, please try again', 502), 'ja', copy), 'FAIL');
  assert.equal(localizedErrorText(new ApiError(UNREACHABLE_MESSAGE, 0), 'ar', copy), 'FAIL');
  assert.equal(localizedErrorText(new TypeError("Cannot read properties of undefined (reading 'x')"), 'ja', copy), 'FAIL');
});
