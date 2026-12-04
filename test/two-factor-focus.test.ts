// Two-factor setup: pressing Continue removed the password form, and keyboard focus with it,
// so the QR code step appeared with nothing announced and focus at the top of the document.
// Pressing "Turn on two-factor" removed the whole setup card the same way.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const src = join(import.meta.dirname, '..', 'client', 'src');
const setup = readFileSync(join(src, 'components', 'TwoFactorSetup.tsx'), 'utf8');
const shell = readFileSync(join(src, 'pages', 'app', 'AppShell.tsx'), 'utf8');
const code = readFileSync(join(src, 'components', 'TwoFactorCode.tsx'), 'utf8');

test('the QR code step takes focus on its first instruction', () => {
  assert.match(setup, /<p ref=\{stepOne\} tabIndex=\{-1\} className="[^"]*focus-visible:ring-2[^"]*"><b>1\.<\/b> Open your authenticator app/);
  assert.match(setup, /useEffect\(\(\) => \{\s*if \(setup\) stepOne\.current\?\.focus\(\);\s*\}, \[setup\]\);/);
});

test('finishing setup moves focus to the main region that stays mounted', () => {
  assert.match(shell, /<main ref=\{main\} id="main" tabIndex=\{-1\}/);
  assert.match(shell, /<TwoFactorSetup onDone=\{setupDone\} \/>/);
  assert.match(shell, /function setupDone\(\) \{\s*main\.current\?\.focus\(\);\s*reload\(\);\s*\}/);
  // the hook must run before the loading early return so hook order never changes
  assert.ok(shell.indexOf('useRef<HTMLElement>(null)') < shell.indexOf('if (!me) return'));
});

test('the sign in code step still focuses its code field', () => {
  assert.match(code, /<input id="tfa-step-code" autoFocus/);
});
