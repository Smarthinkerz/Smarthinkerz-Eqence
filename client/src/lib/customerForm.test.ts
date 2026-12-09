import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { customerForm, reloadCustomerForm } from './customerForm';

const stored = customerForm({ notes: 'Prefers email', tags: ['vip', 'wholesale'], email: 'a@example.com', phone: null });

test('the first load takes the stored customer', () => {
  const r = reloadCustomerForm({ notes: '', tags: '', email: '', phone: '' }, null, stored);
  assert.deepEqual(r.value, { notes: 'Prefers email', tags: 'vip, wholesale', email: 'a@example.com', phone: '' });
  assert.equal(r.pending, false);
});

test('text typed during a save is kept and still unsaved', () => {
  const sent = { notes: 'Prefers email', tags: 'vip,wholesale', email: 'a@example.com', phone: '' };
  const current = { ...sent, notes: 'Prefers email. Call after 5' };
  const r = reloadCustomerForm(current, sent, stored);
  assert.equal(r.value.notes, 'Prefers email. Call after 5');
  assert.equal(r.value.tags, 'vip, wholesale'); // untouched field takes the stored form
  assert.equal(r.pending, true);
});

test('a reload after a stage change keeps unsaved edits', () => {
  const base = stored;
  const current = { ...stored, tags: 'vip, wholesale, gift', phone: '+968 9123 4567' };
  const r = reloadCustomerForm(current, base, { ...stored, notes: 'Changed elsewhere' });
  assert.equal(r.value.tags, 'vip, wholesale, gift');
  assert.equal(r.value.phone, '+968 9123 4567');
  assert.equal(r.value.notes, 'Changed elsewhere');
  assert.equal(r.pending, true);
});

test('with nothing typed, the stored customer is taken as is', () => {
  const r = reloadCustomerForm(stored, stored, { ...stored, email: 'b@example.com' });
  assert.equal(r.value.email, 'b@example.com');
  assert.equal(r.pending, false);
});

const page = readFileSync(join(import.meta.dirname, '..', 'pages', 'app', 'Customers.tsx'), 'utf8');

test('the Customers detail reload merges instead of replacing the form', () => {
  assert.doesNotMatch(page, /setForm\(\{ notes: d\.customer\.notes/);
  assert.match(page, /reloadCustomerForm\(formNow\.current, base\.current, stored\)/);
});
