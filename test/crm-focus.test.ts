// Customers, Leads, Brand Voice and every "Try again" box: keyboard focus fell back to the
// page body because the pressed control was removed.
// - Opening a customer replaced the list (the name button was gone) and "All customers"
//   replaced the detail. Focus now goes to the customer's name heading, and back to that
//   customer's name in the list.
// - Leads with a stage filter on: changing a lead's stage removed its row and its focused
//   select. Focus now goes to the active filter button and the move is announced.
// - Try again in LoadError removes the box with the button, so focus moves to the main region
//   first. Brand Voice used its own copy of that box and now uses LoadError.
// - Export CSV ignores a second press while the file is being prepared.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const src = join(import.meta.dirname, '..', 'client', 'src');
const read = (p: string) => readFileSync(join(src, p), 'utf8');
const customers = read('pages/app/Customers.tsx');
const leads = read('pages/app/Leads.tsx');
const loadError = read('components/LoadError.tsx');
const brandVoice = read('pages/app/BrandVoice.tsx');

test('the customer detail focuses its heading once, when it first appears', () => {
  assert.match(customers, /<h1 ref=\{heading\} tabIndex=\{-1\}[^>]*>\{c\.displayName \?\? 'Unnamed'\}<\/h1>/);
  assert.match(customers, /if \(!data \|\| focused\.current\) return;\n\s*focused\.current = true;\n\s*focusFirst\(heading\.current\);/);
});

test('All customers returns focus to that customer in the list', () => {
  assert.match(customers, /onBack=\{\(\) => \{ returnTo\.current = openId; navigate\('\/app\/customers'\);/);
  assert.match(customers, /<button id=\{`cust-\$\{c\.id\}`\}/);
  assert.match(customers, /focusFirst\(document\.getElementById\(`cust-\$\{id\}`\), listHeading\.current\)/);
  assert.match(customers, /<h1 ref=\{listHeading\} tabIndex=\{-1\}/);
});

test('StageSelect reports the new stage to the page', () => {
  assert.match(leads, /onSaved: \(stage: string\) => void/);
  assert.match(leads, /onSaved\(next\);/);
});

test('a lead leaving the filtered list moves focus to the active filter and is announced', () => {
  assert.match(leads, /onSaved=\{\(next\) => stageSaved\(l, next\)\}/);
  const fn = leads.slice(leads.indexOf('async function stageSaved('), leads.indexOf('async function exportCsv('));
  assert.match(fn, /await load\(\);/);
  assert.match(fn, /if \(stage && next !== stage\) setMoved\(`\$\{lead\.displayName \?\? 'Unnamed'\} moved to \$\{stageLabel\[next\] \?\? next\}\.`\)/);
  assert.match(fn, /setCheckFocus\(\(n\) => n \+ 1\)/);
  assert.match(leads, /if \(checkFocus && focusLost\(\)\) focusFirst\(filterButtons\.current\[stage\]\);/);
  assert.match(leads, /ref=\{\(el\) => \{ filterButtons\.current\[st\] = el; \}\}/);
  assert.match(leads, /<LiveText text=\{moved\} kind="status"/);
});

test('Export CSV ignores presses while busy without the native disabled attribute', () => {
  assert.match(leads, /if \(exporting\) return;/);
  assert.match(leads, /aria-disabled=\{exporting\} onClick=\{exportCsv\}>\{exporting \? 'Exporting…' : 'Export CSV'\}/);
  assert.match(leads, /finally \{ setExporting\(false\); \}/);
});

test('Try again moves focus to the main region before the box is removed', () => {
  assert.match(loadError, /onClick=\{\(\) => \{ focusFirst\(\); onRetry\(\); \}\}/);
});

test('Brand Voice uses the shared LoadError box', () => {
  assert.match(brandVoice, /<LoadError message=\{loadError\} onRetry=\{load\} \/>/);
  assert.doesNotMatch(brandVoice, /role="alert"/);
  assert.match(brandVoice, /setNote\(\{ ok: true, text \}\)/);
});
