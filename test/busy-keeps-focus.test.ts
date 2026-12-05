// A button that becomes disabled while it has focus drops keyboard focus to the page body
// (Chromium does this), so pressing Save, Connect, Sign in and the like lost the user's
// place. Busy buttons now use aria-disabled and their handlers ignore presses while busy.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const src = join(import.meta.dirname, '..', 'client', 'src');
const files = [
  'pages/app/Account.tsx', 'pages/app/Connections.tsx', 'pages/app/Comments.tsx', 'pages/app/BrandVoice.tsx',
  'pages/app/Customers.tsx', 'pages/app/Sequences.tsx', 'pages/app/SignIn.tsx', 'pages/app/ResetPassword.tsx',
  'pages/app/Leads.tsx', 'components/TwoFactorCode.tsx', 'components/TwoFactorSetup.tsx',
];
const read = (f: string) => readFileSync(join(src, f), 'utf8');

test('no busy state sets the native disabled attribute', () => {
  for (const f of files) {
    assert.doesNotMatch(read(f), /(?<!-)\bdisabled=\{[^}]*\b(busy|state === 'busy')\b/, f);
  }
});

test('every aria-disabled busy control has a guard in its handler', () => {
  for (const f of files) {
    const s = read(f);
    const marked = (s.match(/aria-disabled=\{(busy|state === 'busy')\}/g) ?? []).length;
    const guards = (s.match(/if \((busy|state === 'busy')\) return;/g) ?? []).length;
    assert.ok(marked >= 1, `${f} has no aria-disabled busy control`);
    assert.ok(guards >= marked, `${f}: ${marked} busy controls but ${guards} guards`);
  }
});

test('busy controls still look unavailable', () => {
  for (const f of files) {
    for (const m of read(f).matchAll(/<(button|select)\b[^>]*aria-disabled=\{(busy|state === 'busy')\}[^>]*>/g)) {
      assert.match(m[0], /aria-disabled:opacity-\d+|<select/, `${f}: ${m[0].slice(0, 80)}`);
    }
  }
});

test('conditions other than busy keep the native attribute', () => {
  assert.match(read('pages/app/Account.tsx'), /disabled=\{confirmText !== 'DELETE'\} aria-disabled=\{busy\}/);
  assert.match(read('components/TwoFactorSetup.tsx'), /disabled=\{!saved\} aria-disabled=\{busy\}/);
});
