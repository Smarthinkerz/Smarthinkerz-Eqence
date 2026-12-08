// API messages the app shows on screen (through errorText) follow the site copy rules:
// American English and no hyphenated words.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const src = (f: string) => readFileSync(join(import.meta.dirname, '..', 'src', f), 'utf8');

test('the admin two factor message says what to do, without hyphens', () => {
  const s = src('cms.ts');
  assert.match(s, /error: 'set up two factor sign in on the Account page to use the admin pages', code: 'admin_2fa_required'/);
  assert.doesNotMatch(s, /error: '[^']*two-factor/);
});

test('the sequences plan message says Auto DM', () => {
  const s = src('account.ts');
  assert.match(s, /error: `Auto DM sequences need the/);
  assert.doesNotMatch(s, /error: `Auto-DM/);
});
