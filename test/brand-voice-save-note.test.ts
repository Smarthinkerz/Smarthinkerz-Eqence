import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { voiceSavedNote } from '../client/src/lib/brandVoice';

const form = { tone: 'warm', banned: 'refund', signature: 'The team', dialect: 'Gulf' };

test('a save with no typing meanwhile says Saved.', () => {
  assert.equal(voiceSavedNote(form, { ...form }), 'Saved.');
});

test('blank lines or spaces added to the banned list meanwhile do not count as a change', () => {
  assert.equal(voiceSavedNote(form, { ...form, banned: 'refund\n\n  ' }), 'Saved.');
});

test('text typed into any field during the save is reported as not saved yet', () => {
  for (const key of ['tone', 'banned', 'signature', 'dialect'] as const) {
    assert.equal(voiceSavedNote(form, { ...form, [key]: form[key] + ' more' }),
      'Saved. Changes made during the save are not saved yet.', key);
  }
});

test('the Brand voice page compares the fields sent with the fields on screen when the save returns', () => {
  const src = readFileSync(new URL('../client/src/pages/app/BrandVoice.tsx', import.meta.url), 'utf8');
  assert.match(src, /voiceSavedNote\(sent, formNow\.current\)/);
  assert.match(src, /body: voicePayload\(sent\)/);
  assert.doesNotMatch(src, /setNote\(\{ ok: true, text: 'Saved\.' \}\)/);
});
