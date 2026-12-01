import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

// Every text field, text area and select in the web app has a real label: a wrapping
// <label>, a <label htmlFor> matching its id, or aria-label / aria-labelledby. A
// placeholder alone is not a label: it disappears as soon as someone types, and screen
// readers do not announce it reliably.
function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === 'ui' ? [] : sources(p); // ui/ holds generic primitives labelled by their callers
    return e.name.endsWith('.tsx') ? [p] : [];
  });
}

export function unlabelledFields(src: string): string[] {
  const out: string[] = [];
  for (const m of src.matchAll(/<(input|textarea|select)\b([^>]*?)\/?>/gs)) {
    const attrs = m[2];
    if (/type=["'](hidden|checkbox|radio|submit|button)["']/.test(attrs)) continue;
    if (/aria-label(ledby)?=/.test(attrs)) continue;
    const id = attrs.match(/\bid=("[^"]+"|\{.*?\}(?=[\s/>]|$))/s)?.[1];
    if (id && src.includes(`htmlFor=${id}`)) continue;
    const before = src.slice(Math.max(0, m.index! - 400), m.index!);
    if (before.lastIndexOf('<label') > before.lastIndexOf('</label>')) continue;
    out.push(`line ${src.slice(0, m.index!).split('\n').length}: ${m[0].slice(0, 80).replace(/\s+/g, ' ')}`);
  }
  return out;
}

test('the checker catches a placeholder only field and accepts labelled ones', () => {
  assert.equal(unlabelledFields('<input placeholder="Search" />').length, 1);
  assert.equal(unlabelledFields('<input aria-label="Search" placeholder="Search" />').length, 0);
  assert.equal(unlabelledFields('<label>Name <input value={v} /></label>').length, 0);
  assert.equal(unlabelledFields('<label htmlFor="em">Email</label><input id="em" />').length, 0);
  assert.equal(unlabelledFields('<label htmlFor={`r-${x}`}>Reply</label><textarea id={`r-${x}`} />').length, 0);
  assert.equal(unlabelledFields('<label htmlFor="other">Email</label><input id="em" />').length, 1);
});

// Components whose field is named by the caller: an ariaLabel prop, or an id matched by
// the caller's <label htmlFor={id}>.
const LABELLED_BY_CALLER = ['client/src/components/MarkdownEditor.tsx'];

test('every MarkdownEditor is given a label by its caller', () => {
  const uses = sources('client/src').flatMap((f) => {
    const src = readFileSync(f, 'utf8');
    return [...src.matchAll(/<MarkdownEditor\b(.*?)\/>/gs)].map((m) => ({ f, src, attrs: m[1] }));
  });
  assert.ok(uses.length >= 3);
  for (const { f, src, attrs } of uses) {
    const id = attrs.match(/\bid=("[^"]+"|\{.*?\}(?=[\s/>]))/s)?.[1];
    const named = /\bariaLabel=/.test(attrs) || (!!id && src.includes(`htmlFor=${id}`));
    assert.ok(named, `${f} renders a MarkdownEditor with no label`);
  }
});

test('every form field in the web app has a label', () => {
  const files = sources('client/src').filter((f) => !LABELLED_BY_CALLER.includes(f));
  assert.ok(files.length > 20);
  const problems = files.flatMap((f) => unlabelledFields(readFileSync(f, 'utf8')).map((p) => `${f} ${p}`));
  assert.deepEqual(problems, []);
});

test('repeated Remove buttons in the sequence editor say which message they remove', () => {
  const src = readFileSync('client/src/pages/app/Sequences.tsx', 'utf8');
  assert.match(src, /aria-label=\{`Remove message \$\{i \+ 1\}`\}/);
});
