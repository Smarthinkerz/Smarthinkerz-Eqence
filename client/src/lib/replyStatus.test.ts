import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { failedReplyNotice, UNCONFIRMED_PREFIX } from './replyStatus';

test('an unconfirmed post tells the merchant to check Judge.me instead of retrying', () => {
  const text = failedReplyNotice(`${UNCONFIRMED_PREFIX}. Check the review on the store before you approve it again`);
  assert.match(text, /Check the review in Judge\.me/);
  assert.doesNotMatch(text, /Edit and try again/);
});

test('other failures show the reason once, without a doubled period', () => {
  assert.equal(failedReplyNotice('Judge.me said 422: body too long.'), 'Posting failed: Judge.me said 422: body too long. Edit and try again.');
  assert.equal(failedReplyNotice(null), 'Posting failed. Edit and try again.');
  assert.equal(failedReplyNotice('  '), 'Posting failed. Edit and try again.');
});

test('the worker message still starts with the prefix the inbox looks for', () => {
  const src = readFileSync(new URL('../../../apps/worker/src/handlers.ts', import.meta.url), 'utf8');
  const m = src.match(/PUBLISH_UNCONFIRMED = '([^']+)'/);
  assert.ok(m, 'PUBLISH_UNCONFIRMED not found in the worker');
  assert.ok(m[1].startsWith(UNCONFIRMED_PREFIX));
});
