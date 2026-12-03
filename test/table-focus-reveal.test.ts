// On phones the Leads, Customers and admin tables scroll sideways. Tabbing to a control
// that was partly off the right edge (the Leads Stage menu) left only a sliver of it in
// view. Every sideways scrolling table now scrolls the focused control fully into view.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app');

test('every sideways scrolling box in the app reveals the focused control', () => {
  const missing: string[] = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.tsx'))) {
    readFileSync(join(dir, f), 'utf8').split('\n').forEach((line, i) => {
      if (/\boverflow-x-auto\b/.test(line) && !/onFocus=\{revealOnFocus\}/.test(line)) missing.push(`${f}:${i + 1}`);
    });
  }
  assert.deepEqual(missing, []);
});

test('revealOnFocus scrolls the focused child into view, nearest edge only', () => {
  const src = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'lib', 'revealOnFocus.ts'), 'utf8');
  assert.match(src, /scrollIntoView\(\{ block: 'nearest', inline: 'nearest' \}\)/);
});

test('revealOnFocus ignores focus on the box itself and calls scrollIntoView on the child', async () => {
  const { revealOnFocus } = await import('../client/src/lib/revealOnFocus.ts');
  const calls: unknown[] = [];
  const box = {};
  const child = { scrollIntoView: (o: unknown) => calls.push(o) };
  revealOnFocus({ target: box, currentTarget: box } as never);
  assert.equal(calls.length, 0);
  revealOnFocus({ target: child, currentTarget: box } as never);
  assert.deepEqual(calls, [{ block: 'nearest', inline: 'nearest' }]);
});
