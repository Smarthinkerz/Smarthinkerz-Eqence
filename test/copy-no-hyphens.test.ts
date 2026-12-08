// Customer facing copy uses no dash characters, hyphens included (AI drafted, sign in,
// two factor). The two factor screens, Account, ResetPassword and AdminUsers still said
// "6-digit", "two-factor sign-in", "Two-factor", "sign-in page" and "Re-enable".
// This scans the visible text of every page and component (not the ui kit): text between
// JSX tags and quoted strings that contain a space, after removing comments and the
// attributes that hold class names, ids, links and input hints.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const roots = ['client/src/pages', 'client/src/components'];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === 'ui' ? [] : files(p);
    return /\.tsx$/.test(name) && !/\.test\./.test(name) ? [p] : [];
  });
}

const ATTRS = /\b(className|class|id|htmlFor|href|to|src|key|autoComplete|inputMode|type|rel|target|role|aria-(?:controls|describedby|labelledby)|data-[a-z-]+)\s*=\s*("[^"]*"|'[^']*'|\{`[^`]*`\}|\{[^{}]*\})/g;
const TAILWIND = /(^|\s)!?(?:[a-z]+:)*-?(?:text|bg|border|px|py|pt|pb|pl|pr|mt|mb|ml|mr|mx|my|w|h|max|min|rounded|flex|grid|gap|font|ring|focus|hover|space|items|justify|from|to|via|shadow|leading|tracking|outline|inset|top|left|right|bottom|z|p|m|col|row|aspect|object|overflow|translate|duration|ease|opacity|line|decoration|underline|fill|stroke|self|place|order|divide|sr|not|scroll|snap|backdrop|blur|animate|transition|whitespace|break|list|cursor|select|pointer|align|content|inline|block|basis|grow|shrink|size)-/;

function visibleText(src: string): string[] {
  const code = src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:'"`])\/\/.*$/gm, '$1')
    .replace(/^import .*$/gm, '')
    .replace(ATTRS, '');
  const between = [...code.matchAll(/>([^<>{}]+)</g)].map((m) => m[1]);
  const quoted = [...code.matchAll(/'([^'\n]*)'|"([^"\n]*)"|`([^`]*)`/g)]
    .map((m) => m[1] ?? m[2] ?? m[3])
    .filter((s) => / /.test(s));
  return [...between, ...quoted].filter((s) => !TAILWIND.test(s) && !/\$\{/.test(s.replace(/\$\{[^}]*\}/g, '')));
}

test('page and component copy has no hyphenated words', () => {
  const hits: string[] = [];
  for (const f of files(roots[0]).concat(files(roots[1]))) {
    for (const s of visibleText(readFileSync(f, 'utf8'))) {
      const t = s.replace(/\$\{[^}]*\}/g, ' ');
      if (/^eqence-[a-z]+- \.(csv|json)$/.test(t)) continue; // download file names, not copy
      if (/[A-Za-z0-9]-[A-Za-z]/.test(t) || /[–—]/.test(t)) hits.push(`${f}: ${t.trim().slice(0, 80)}`);
    }
  }
  assert.deepEqual(hits, []);
});

test('two factor screens use the new wording', () => {
  const code = readFileSync('client/src/components/TwoFactorCode.tsx', 'utf8');
  const setup = readFileSync('client/src/components/TwoFactorSetup.tsx', 'utf8');
  assert.match(code, /The six digit code from your authenticator app/);
  assert.match(setup, /Set up two factor sign in/);
  assert.match(setup, /Enter the six digit code from the app/);
  assert.match(setup, /'Turn on two factor sign in'/);
  assert.match(readFileSync('client/src/pages/app/Account.tsx', 'utf8'), />Two factor sign in</);
});

test('menu labels have no hyphens', () => {
  const shell = readFileSync('client/src/pages/app/AppShell.tsx', 'utf8');
  const labels = [...shell.matchAll(/label: '([^']+)'/g)].map((m) => m[1]);
  assert.ok(labels.includes('Auto DM'));
  assert.deepEqual(labels.filter((l) => /-/.test(l)), []);
});
