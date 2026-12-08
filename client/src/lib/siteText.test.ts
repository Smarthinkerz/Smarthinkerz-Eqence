import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { draftAfterSave } from './siteText';

test('unsaved edits in another language survive a save', () => {
  const prev = { 'home.title|en': 'Old', 'home.title|ar': 'قديم' };
  const current = { 'home.title|en': 'New', 'home.title|ar': 'جديد' };
  const next = { 'home.title|en': 'New', 'home.title|ar': 'قديم' };
  const d = draftAfterSave(current, { 'home.title|en': 'New' }, prev, next);
  assert.equal(d['home.title|en'], 'New');
  assert.equal(d['home.title|ar'], 'جديد');
});

test('text typed while the save runs is kept', () => {
  const d = draftAfterSave({ 'a|en': 'typed later' }, { 'a|en': 'first' }, {}, { 'a|en': 'first' });
  assert.equal(d['a|en'], 'typed later');
});

test('saved fields take the stored text (trimmed by the save)', () => {
  const d = draftAfterSave({ 'a|en': '  hi  ' }, { 'a|en': '  hi  ' }, {}, { 'a|en': 'hi' });
  assert.equal(d['a|en'], 'hi');
});

test('a field reset to default and saved becomes empty', () => {
  const d = draftAfterSave({ 'a|en': '' }, { 'a|en': '' }, { 'a|en': 'custom' }, {});
  assert.equal(d['a|en'] ?? '', '');
});

test('untouched fields follow the stored text', () => {
  const d = draftAfterSave({ 'b|ja': 'x' }, {}, { 'b|ja': 'x' }, { 'b|ja': 'y' });
  assert.equal(d['b|ja'], 'y');
});

test('the Site content page merges the draft instead of replacing it after a save', () => {
  const s = readFileSync(join(import.meta.dirname, '..', 'pages', 'app', 'AdminContent.tsx'), 'utf8');
  assert.match(s, /draftAfterSave\(/);
  const save = s.slice(s.indexOf('async function save'), s.indexOf('async function upload'));
  assert.doesNotMatch(save, /await load\(\)/);
});

test('typing and Reset update the latest draft', () => {
  const s = readFileSync(join(import.meta.dirname, '..', 'pages', 'app', 'AdminContent.tsx'), 'utf8');
  assert.doesNotMatch(s, /setDraft\(\{\s*\.\.\.draft/);
});
