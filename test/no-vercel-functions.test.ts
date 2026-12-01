// The site on Vercel is static: every server route lives in apps/api (api.eqence.com),
// where sign in, origin checks and rate limits apply. A file under api/ would become a
// public Vercel function with none of those, so the folder must stay empty unless a
// function is added here on purpose with the reason it is safe.
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const ALLOWED: string[] = [];

test('no unreviewed Vercel functions under api/', () => {
  const dir = join(import.meta.dirname, '..', 'api');
  const files = existsSync(dir) ? readdirSync(dir, { recursive: true }).map(String) : [];
  assert.deepEqual(files.filter((f) => !ALLOWED.includes(f)), []);
});
