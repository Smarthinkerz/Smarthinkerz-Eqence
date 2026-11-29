import assert from 'node:assert/strict';
import { test } from 'node:test';
import { delayLabel } from './sequences';

test('no delay reads as immediately', () => {
  assert.equal(delayLabel(0), 'immediately');
  assert.equal(delayLabel(-5), 'immediately');
  assert.equal(delayLabel(Number.NaN), 'immediately');
});

test('minutes, hours and days are combined and zero parts are left out', () => {
  assert.equal(delayLabel(45), '45 min later');
  assert.equal(delayLabel(60), '1 h later');
  assert.equal(delayLabel(90), '1 h 30 min later');
  assert.equal(delayLabel(1440), '1 d later');
  assert.equal(delayLabel(1441), '1 d 1 min later');
  assert.equal(delayLabel(43200), '30 d later');
});
