import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError } from './api';
import { errorText, isNotFound } from './errors';

test('an API error shows its own message', () => {
  assert.equal(errorText(new ApiError('Store not found', 404), 'Could not load.'), 'Store not found');
});

test('anything without a message falls back', () => {
  assert.equal(errorText(new Error(''), 'Could not load.'), 'Could not load.');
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
