import assert from 'node:assert/strict';
import { test } from 'node:test';
import { afterSequenceSave, delayLabel } from './sequences';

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

const base = { name: 'Price questions', triggerIntent: 70, triggerKeywords: 'price', steps: [{ delayMinutes: 0, body: 'Hi' }], isActive: true };

test('a save with no edits meanwhile closes the form', () => {
  assert.deepEqual(afterSequenceSave({ ...base }, { ...base }, 'id-1'), { close: true, draft: null });
});

test('text typed during the save keeps the form open with that text', () => {
  const current = { ...base, steps: [{ delayMinutes: 0, body: 'Hi there' }] };
  const r = afterSequenceSave(current, { ...base }, 'id-1');
  assert.equal(r.close, false);
  assert.equal(r.draft?.steps[0].body, 'Hi there');
});

test('a new sequence that stays open points at the saved copy, so the next save updates it', () => {
  const r = afterSequenceSave({ ...base, name: 'Price questions 2' }, { ...base }, 'id-1');
  assert.equal(r.draft?.id, 'id-1');
});

test('an existing sequence keeps its own id', () => {
  const r = afterSequenceSave({ ...base, id: 'old', isActive: false }, { ...base, id: 'old' }, 'old');
  assert.equal(r.draft?.id, 'old');
});

test('a form closed during the save stays closed', () => {
  assert.deepEqual(afterSequenceSave(null, { ...base }, 'id-1'), { close: false, draft: null });
});
