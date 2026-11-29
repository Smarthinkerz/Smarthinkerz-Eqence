import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_TONE, voiceForm, voicePayload } from './brandVoice';

test('a store with no saved voice starts from the defaults', () => {
  assert.deepEqual(voiceForm(null), { tone: DEFAULT_TONE, banned: '', signature: '', dialect: '' });
});

test('a saved voice fills the form, one banned phrase per line', () => {
  assert.deepEqual(
    voiceForm({ tone: 'friendly', bannedPhrases: ['refund', 'free shipping'], signature: null, dialectNotes: 'Gulf', version: 3 }),
    { tone: 'friendly', banned: 'refund\nfree shipping', signature: '', dialect: 'Gulf' });
});

test('the payload drops blank lines and spaces around banned phrases', () => {
  assert.deepEqual(voicePayload({ tone: 't', banned: ' refund \n\n  \nfree shipping\n', signature: 'The team', dialect: '' }),
    { tone: 't', bannedPhrases: ['refund', 'free shipping'], signature: 'The team', dialectNotes: '' });
});

test('form and payload round trip', () => {
  const v = { tone: 'calm', bannedPhrases: ['a', 'b c'], signature: 'S', dialectNotes: 'D', version: 1 };
  assert.deepEqual(voicePayload(voiceForm(v)), { tone: 'calm', bannedPhrases: ['a', 'b c'], signature: 'S', dialectNotes: 'D' });
});
