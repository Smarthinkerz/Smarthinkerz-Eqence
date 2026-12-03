// At phone width (320 to 375px) three things pushed the signed in app sideways:
// 1. A table's visually hidden heading ("Actions", sr-only) is absolutely positioned. With no
//    positioned ancestor it escaped the table's own scroll box and widened the whole page (Leads).
//    Every horizontal scroll box therefore needs `relative`.
// 2. A message title or body with a long unbroken word (a link, an order code) did not wrap
//    (Inbox, Comments).
// 3. The Account details list had a `1fr` column that could not shrink below a long email.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app');
const read = (f: string) => readFileSync(join(dir, f), 'utf8');

test('every horizontal scroll box in the app is positioned, so hidden headings stay inside it', () => {
  let seen = 0;
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.tsx'))) {
    for (const m of read(f).matchAll(/className=\{?[`"]([^`"]*\boverflow-x-auto\b[^`"]*)[`"]/g)) {
      seen++;
      assert.match(m[1], /\brelative\b/, `${f}: "${m[1]}" needs relative`);
    }
  }
  assert.ok(seen >= 5, 'found the app tables');
});

test('message cards wrap long unbroken words', () => {
  const m = read('Inbox.tsx').match(/<article\b[^>]*?className="([^"]*)"/);
  assert.ok(m, 'ReviewCard has an article');
  assert.match(m[1], /\bwrap-anywhere\b/);
});

test('account details column can shrink and wraps a long email', () => {
  const m = read('Account.tsx').match(/<dl className="([^"]*)"/);
  assert.ok(m, 'Account has the details list');
  assert.match(m[1], /minmax\(0,1fr\)/);
  assert.match(m[1], /\bwrap-anywhere\b/);
});
