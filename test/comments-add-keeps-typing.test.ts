import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { clearSent } from '../client/src/lib/keepTyped';

const sent = { platform: 'instagram', channelType: 'comment', authorName: '@sarah_m', body: 'How much is this?' };

test('after Add with no typing meanwhile, name and text are emptied for the next entry', () => {
  const r = clearSent({ ...sent }, sent, ['authorName', 'body']);
  assert.deepEqual(r.value, { ...sent, authorName: '', body: '' });
  assert.equal(r.kept, false);
});

test('text typed during Add is kept, and only the untouched field is emptied', () => {
  const now = { ...sent, body: 'Do you deliver to Sohar?' };
  const r = clearSent(now, sent, ['authorName', 'body']);
  assert.deepEqual(r.value, { ...sent, authorName: '', body: 'Do you deliver to Sohar?' });
  assert.equal(r.kept, true);
});

test('a platform or type picked during Add is not put back', () => {
  const now = { ...sent, platform: 'whatsapp', channelType: 'dm' };
  const r = clearSent(now, sent, ['authorName', 'body']);
  assert.equal(r.value.platform, 'whatsapp');
  assert.equal(r.value.channelType, 'dm');
  assert.equal(r.kept, false);
});

test('the Comments page empties the form from what is on screen when Add returns, not from the form it sent', () => {
  const src = readFileSync(new URL('../client/src/pages/app/Comments.tsx', import.meta.url), 'utf8');
  assert.match(src, /clearSent\(formNow\.current, sent, \['authorName', 'body'\]\)/);
  assert.match(src, /body: sent \}/);
  assert.doesNotMatch(src, /setForm\(\{ \.\.\.form, authorName: '', body: '' \}\)/);
  assert.match(src, /The text typed during Add is not added yet\./);
});
