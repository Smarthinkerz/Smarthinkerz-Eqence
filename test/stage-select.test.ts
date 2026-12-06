// Leads and Customers: changing a stage had no error handling. A failed save left an
// unhandled promise rejection, the select snapped back, and nothing told the merchant.
// In the Leads table every row's select was also named just "Stage".
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const leads = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'Leads.tsx'), 'utf8');
const select = leads.slice(leads.indexOf('export function StageSelect'), leads.indexOf('export default function Leads'));

test('a failed stage save is shown in an alert region that stays mounted', () => {
  assert.match(select, /catch \(err\) \{ setError\(errorText\(err, 'Could not change the stage\.'\)\); return; \}/);
  assert.match(select, /<LiveText text=\{error\} inline className="text-xs text-red-700" \/>/);
  assert.match(select, /setBusy\(true\); setError\(''\);/);
});

test('the list reloads only after a successful save', () => {
  assert.ok(select.indexOf('finally { setBusy(false); }') < select.indexOf('onSaved(next);'));
  assert.doesNotMatch(select, /\}\); onSaved\(next\); \}/);
});

test('each Leads row names its customer in the select label', () => {
  assert.match(select, /aria-label=\{name \? `Stage, \$\{name\}` : 'Stage'\}/);
  assert.match(leads, /<StageSelect id=\{l\.id\} name=\{l\.displayName \?\? 'Unnamed'\}/);
});
