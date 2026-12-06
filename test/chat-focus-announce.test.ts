// Public site chats (the corner assistant and the home page "Try it" demo):
// - Send and "Draft a reply" were natively disabled while busy or empty, so pressing them with
//   the keyboard dropped focus to the page body in Chromium.
// - A suggested question in the assistant unmounts its own button when pressed.
// - The demo result box was a live region that mounts with its content, which screen readers
//   often skip; the assistant read out the visitor's own question and "Writing…" too.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = join(import.meta.dirname, '..', 'client', 'src', 'components');
const site = readFileSync(join(dir, 'SiteChat.tsx'), 'utf8');
const demo = readFileSync(join(dir, 'DemoChat.tsx'), 'utf8');

test('no chat control uses the native disabled attribute', () => {
  for (const s of [site, demo]) assert.doesNotMatch(s, /(?<![-\w])disabled=\{/);
  assert.match(site, /aria-disabled:opacity-50" aria-disabled=\{busy \|\| !text\.trim\(\)\}>\{c\.send\}/);
  assert.match(demo, /aria-disabled:opacity-60" aria-disabled=\{busy \|\| !message\.trim\(\)\}>/);
});

test('both chats still ignore an empty or second press while busy', () => {
  assert.match(site, /if \(!question \|\| busy\) return;/);
  assert.match(demo, /if \(!m \|\| busy\) return;/);
});

test('the assistant keeps focus in the question field after sending', () => {
  const ask = site.slice(site.indexOf('async function ask('), site.indexOf('if (!open) {'));
  assert.ok(ask.indexOf('input.current?.focus();') > ask.indexOf('setBusy(true)'));
  assert.ok(ask.indexOf('input.current?.focus();') < ask.indexOf('await api'));
});

test('the assistant announces only the answer, from a region that stays mounted', () => {
  assert.doesNotMatch(site, /aria-live=/);
  assert.match(site, /<LiveText text=\{said\} kind="status" className="sr-only" \/>/);
  assert.match(site, /setSaid\(r\.reply\);/);
  assert.match(site, /setError\(''\); setSaid\(''\);/);
});

test('the demo announces its reading from a region that stays mounted', () => {
  assert.doesNotMatch(demo, /aria-live=/);
  const live = demo.indexOf('<LiveText kind="status" className="sr-only"');
  assert.ok(live > 0 && live < demo.indexOf('{result && ('));
  assert.match(demo, /text=\{result && `\$\{c\.sentiment\}: \$\{c\[result\.sentiment\]\}\. \$\{c\.intent\}: \$\{result\.score\}\/100\. \$\{c\.reply\}: \$\{result\.reply\}`\}/);
});
