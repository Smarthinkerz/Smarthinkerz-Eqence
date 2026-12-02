// Keyboard users need to see which field has focus. A control that removes the browser outline
// (outline-none) must draw its own ring instead; a border color change alone is too faint.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';

const ROOT = join(import.meta.dirname, '..', 'client', 'src');
// shadcn primitives under components/ui carry their own focus-visible styles.
const SKIP_DIRS = new Set([join(ROOT, 'components', 'ui')]);

function files(dir: string): string[] {
  if (SKIP_DIRS.has(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return files(p);
    return p.endsWith('.tsx') || p.endsWith('.ts') ? [p] : [];
  });
}

test('every element with outline-none draws its own focus ring', () => {
  const offenders: string[] = [];
  for (const f of files(ROOT)) {
    readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
      if (!/\boutline-none\b/.test(line)) return;
      if (/focus(-visible|-within)?:(ring|shadow)/.test(line)) return;
      // Skip link target: focused by script, not a control.
      if (/<main id="main" tabIndex=\{-1\}/.test(line)) return;
      // The editor's textarea sits inside a frame that shows the ring (checked below).
      if (f.endsWith('MarkdownEditor.tsx') && /resize-y/.test(line)) return;
      offenders.push(`${relative(ROOT, f)}:${i + 1}`);
    });
  }
  const editor = readFileSync(join(ROOT, 'components', 'MarkdownEditor.tsx'), 'utf8');
  assert.match(editor, /focus-within:ring-2/);
  assert.deepEqual(offenders, []);
});
