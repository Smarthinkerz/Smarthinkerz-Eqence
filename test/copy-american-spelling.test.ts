// Customer facing copy is American English. The Features section said "labelled"; this scans
// every page, component and the translations for common British spellings so they do not return.
// ("cancelled" is left out on purpose: it is a payment status value sent by the API, not copy.)
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..', 'client', 'src');
const files: string[] = [];
const walk = (d: string) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (/\.tsx?$/.test(n) && !/\.test\.tsx?$/.test(n)) files.push(p); } };
walk(root);

const british = /\b(labell(ed|ing)|colour(s|ed|ful)?|organis(e|ed|es|ing|ation)|analys(e|ed|es|ing)|behaviour|favourite|licence|centre|optimis(e|ed|es|ing|ation)|recognis(e|ed|es|ing)|personalis(e|ed|es|ing|ation)|prioritis(e|ed|es|ing)|catalogue|summaris(e|ed|es|ing)|customis(e|ed|es|ing|ation)|authoris(e|ed|es|ing|ation)|minimis(e|ed|es|ing)|apologis(e|ed|es|ing))\b/i;

test('the scan finds the pages and the translations', () => {
  assert.ok(files.some((f) => f.endsWith('I18nContext.tsx')));
  assert.ok(files.length > 30);
});

test('no British spellings in the web app', () => {
  const hits = files.flatMap((f) => readFileSync(f, 'utf8').split('\n').map((l, i) => [f, i + 1, l] as const).filter(([, , l]) => british.test(l)))
    .map(([f, n, l]) => `${f.slice(root.length + 1)}:${n}: ${l.trim().slice(0, 100)}`);
  assert.deepEqual(hits, []);
});
