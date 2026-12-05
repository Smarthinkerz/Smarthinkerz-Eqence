import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { connectionStatusText } from './connectionStatus';

test('every connection status has merchant wording', () => {
  assert.equal(connectionStatusText('active'), 'Active');
  assert.equal(connectionStatusText('revoked'), 'Disconnected');
  assert.match(connectionStatusText('expired'), /Connect the store again/);
});

test('a refused token asks the merchant to connect again', () => {
  const text = connectionStatusText('error', 'Judge.me GET /reviews returned 401: {"error":"Unauthorized"}');
  assert.match(text, /no longer accepts the saved token/);
  assert.match(connectionStatusText('error', 'Judge.me GET /reviews returned 403: forbidden'), /no longer accepts/);
});

test('other sync errors never show the raw worker text', () => {
  const raw = 'Judge.me GET /reviews returned 500: <html>Internal Server Error</html>';
  const text = connectionStatusText('error', raw);
  assert.equal(text, 'The last sync did not finish. Press Sync now to try again.');
  assert.ok(!text.includes('returned'));
  assert.equal(connectionStatusText('error', null), text);
});

test('the worker error format still matches what the page looks for', () => {
  const src = readFileSync(new URL('../../../packages/connectors/src/judgeme.ts', import.meta.url), 'utf8');
  assert.match(src, /`Judge\.me \$\{method\} \$\{path\} returned \$\{res\.status\}/);
});

test('no customer facing wording uses dash characters', () => {
  for (const s of ['active', 'revoked', 'expired', 'error', 'other']) {
    assert.doesNotMatch(connectionStatusText(s, 'x returned 401'), /[‐-―-]/);
  }
});
