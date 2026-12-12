// Billing page: a failed plans request left "Loading…" on screen forever; a failed checkout
// showed the raw error message; the plan buttons were natively disabled while checkout
// opened (drops keyboard focus); "AI-drafted" used a dash in customer copy; and the return
// page's progress line was a live region that mounted with its text.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'Billing.tsx'), 'utf8');

test('a failed plans request shows a message and a retry', () => {
  assert.match(s, /\.catch\(\(err\) => setLoadError\(errorText\(err, 'Could not load the plans\./);
  // The shared LoadError box: Try again moves focus to the main region before it is removed.
  assert.match(s, /plans === null && loadError \? <LoadError message=\{loadError\} onRetry=\{loadPlans\} \/>/);
});

test('a failed usage request does not throw unhandled', () => {
  assert.match(s, /\/api\/v1\/usage'\)\.then\(\(r\) => setUsage\(r\.aiActions\)\)\.catch\(/);
});

test('checkout errors go through errorText, never err.message', () => {
  assert.doesNotMatch(s, /\berr\.message\b/);
  assert.match(s, /setError\(errorText\(err, 'Could not start checkout\. Please try again\.'\)\)/);
  assert.match(s, /<LiveText text=\{error\}/);
});

test('plan buttons keep focus while busy and ignore a second press', () => {
  assert.doesNotMatch(s, /(?<!-)\bdisabled=\{!!busy/);
  assert.match(s, /disabled=\{me\.user\.isSuperUser\} aria-disabled=\{!!busy\}/);
  assert.match(s, /async function buy\(plan: Plan\) \{\n\s*if \(busy\) return;/);
});

test('no dash in the plan allowance copy', () => {
  assert.doesNotMatch(s, /AI-drafted/);
});

test('the return page progress line lives in an always mounted status region', () => {
  assert.doesNotMatch(s, /<p role="status"/);
  assert.match(s, /<LiveText kind="status" text=\{status === 'paid' && state === 'waiting' && 'This takes a few seconds\.'\}/);
});
