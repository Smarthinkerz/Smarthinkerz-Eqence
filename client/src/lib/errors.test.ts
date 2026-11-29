import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError } from './api';
import { errorText } from './errors';

test('an API error shows its own message', () => {
  assert.equal(errorText(new ApiError('Store not found', 404), 'Could not load.'), 'Store not found');
});

test('anything without a message falls back', () => {
  assert.equal(errorText(new Error(''), 'Could not load.'), 'Could not load.');
  assert.equal(errorText('boom', 'Could not load.'), 'Could not load.');
  assert.equal(errorText(undefined, 'Could not load.'), 'Could not load.');
});
