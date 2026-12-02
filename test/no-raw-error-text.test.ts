// App screens show failures through errorText (client/src/lib/errors.ts), which only lets through
// messages the API wrote for people. Reading err.message directly would put code or browser errors
// ("Cannot read properties of undefined", "Failed to fetch") on screen.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const DIR = join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app');
// Billing is the checkout page; its error text changes wait for the owner (see AGENT_STATUS.md).
const ALLOWED = new Set(['Billing.tsx']);

test('app pages never show err.message directly', () => {
  const offenders: string[] = [];
  for (const f of readdirSync(DIR)) {
    if (!f.endsWith('.tsx') || ALLOWED.has(f)) continue;
    const src = readFileSync(join(DIR, f), 'utf8');
    src.split('\n').forEach((line, i) => {
      if (/\b(e|err|error)\.message\b/.test(line)) offenders.push(`${f}:${i + 1}`);
    });
  }
  assert.deepEqual(offenders, []);
});

// The public chat widgets speak the visitor's language; they go through localizedErrorText.
test('public chat widgets never show err.message directly', () => {
  const offenders: string[] = [];
  for (const f of ['SiteChat.tsx', 'DemoChat.tsx']) {
    const src = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'components', f), 'utf8');
    src.split('\n').forEach((line, i) => {
      if (/\b(e|err|error)\.message\b/.test(line)) offenders.push(`${f}:${i + 1}`);
    });
    assert.match(src, /localizedErrorText\(/, `${f} should use localizedErrorText`);
  }
  assert.deepEqual(offenders, []);
});
