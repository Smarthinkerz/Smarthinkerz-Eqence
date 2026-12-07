// Admin Security and System: while an action ran every action button went grey, but none said
// what was running, and System's Refresh had no busy state at all. Now the page records which
// action runs; only the pressed button (and its screen reader label) says what is happening,
// every other action button stays aria-disabled, and Refresh ignores presses while busy.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'AdminOps.tsx'), 'utf8');
const security = s.slice(s.indexOf('function SecurityBody()'), s.indexOf('/* ───────────── System monitor'));
const system = s.slice(s.indexOf('function SystemBody()'));

test('both pages record which action runs, not just that one runs', () => {
  assert.match(security, /useState<string \| null>\(null\)/);
  assert.match(system, /useState<string \| null>\(null\)/);
  assert.doesNotMatch(s, /aria-disabled=\{busy\}/);
  assert.doesNotMatch(s, /setBusy\((true|false)\)/);
});

test('each Security button says what is happening while it runs', () => {
  assert.match(security, /\{busy === `end:\$\{s\.id\}` \? 'Ending…' : 'End'\}/);
  assert.match(security, /\{busy === `endall:\$\{s\.id\}` \? 'Signing out…' : 'End all'\}/);
  assert.match(security, /\{busy === 'ban' \? 'Banning…' : 'Ban'\}/);
  assert.match(security, /\{busy === `unban:\$\{b\.ip\}` \? 'Removing…' : 'Remove ban'\}/);
  assert.match(security, /\{busy === 'key' \? 'Creating…' : 'Create key'\}/);
  assert.match(security, /\{busy === `revoke:\$\{k\.id\}` \? 'Revoking…' : 'Revoke'\}/);
});

test('screen reader labels follow the busy state', () => {
  for (const label of ['Ending this session of', 'Signing ${s.email} out everywhere', 'Removing the ban on', 'Revoking key eqk_']) {
    assert.ok(security.includes(label), label);
  }
  assert.ok(system.includes('`Retrying job ${j.id}, ${j.topic}`'));
});

test('System: Retry, Retry all and Refresh show busy text and ignore presses while busy', () => {
  assert.match(system, /\{busy === 'all' \? 'Retrying…' : 'Retry all'\}/);
  assert.match(system, /\{busy === String\(j\.id\) \? 'Retrying…' : 'Retry'\}/);
  const refresh = system.slice(system.indexOf('async function refresh()'));
  assert.ok(refresh.indexOf('if (busy) return;') > 0 && refresh.indexOf('if (busy) return;') < refresh.indexOf('await load();'));
  assert.match(system, /aria-disabled=\{!!busy\} onClick=\{refresh\}>\{busy === 'refresh' \? 'Refreshing…' : 'Refresh'\}/);
});

test('buttons are never natively disabled, so focus stays on them', () => {
  assert.doesNotMatch(s, /(?<![-\w])disabled=\{/);
});
