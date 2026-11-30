// Keeps the "Request limits" table in README.md in step with the limits in the API code.
// Reads both as text, so nothing is imported, connected or fetched.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('..', import.meta.url);
const read = (p: string) => readFileSync(new URL(p, root), 'utf8');
const readme = read('README.md');
const row = (label: string) => {
  const line = readme.split('\n').find((l) => l.startsWith(`| ${label}`));
  assert.ok(line, `README row "${label}" is missing`);
  return line;
};
const limit = (src: string, bucket: string) => {
  const m = src.match(new RegExp(`bucket: '${bucket}'[^}]*windowSeconds: (\\d+), max: (\\d+)`));
  assert.ok(m, `limit ${bucket} not found in the code`);
  return { windowSeconds: Number(m[1]), max: Number(m[2]) };
};
const inline = (src: string, bucket: string) => {
  const m = src.match(new RegExp(`withinLimit\\('${bucket}', (?:\\w+|'\\w+'), (\\d+), (?:Number\\(process\\.env\\.\\w+\\) \\|\\| )?(\\d+)\\)`));
  assert.ok(m, `limit ${bucket} not found in the code`);
  return { windowSeconds: Number(m[1]), max: Number(m[2]) };
};
const n = (x: number) => x.toLocaleString('en-US');

test('auth limits in the README match apps/api/src/auth.ts', () => {
  const src = read('apps/api/src/auth.ts');
  const auth = src.match(/rateLimit: \{ enabled: env\.authRateLimit, window: (\d+), max: (\d+) \}/);
  assert.ok(auth);
  assert.equal(auth[1], '60');
  assert.match(row('Auth routes'), new RegExp(`${auth[2]} a minute`));
  const lock = src.match(/maxFailedAttempts: (\d+), durationSeconds: (\d+)/);
  assert.ok(lock);
  assert.match(row('Two factor codes'), new RegExp(`${lock[1]} wrong codes lock the account for ${Number(lock[2]) / 60} minutes`));
  const mail = limit(src, 'auth_mail_hr');
  assert.equal(mail.windowSeconds, 3600);
  assert.match(row('Password reset'), new RegExp(`${mail.max} an hour`));
});

test('write and blog AI limits in the README match the API routes', () => {
  const routes = read('apps/api/src/routes.ts');
  const connect = limit(routes, 'conn_connect_hr');
  assert.equal(connect.windowSeconds, 3600);
  assert.match(row('Connect a Judge.me store'), new RegExp(`${connect.max} an hour`));
  const sync = limit(routes, 'conn_sync_10m');
  assert.match(row('Sync a connected store'), new RegExp(`${sync.max} every ${sync.windowSeconds / 60} minutes`));
  const draft = limit(routes, 'ai_draft_min');
  assert.equal(draft.windowSeconds, 60);
  assert.match(row('AI reply drafts'), new RegExp(`${draft.max} a minute`));

  const cms = read('apps/api/src/cms.ts');
  const perAdmin = limit(cms, 'blog_ai_min');
  const daily = limit(cms, 'blog_ai_day');
  assert.deepEqual([perAdmin.windowSeconds, daily.windowSeconds], [60, 86400]);
  assert.match(row('Admin blog AI help'), new RegExp(`${perAdmin.max} a minute per admin, ${daily.max} a day`));
});

test('site assistant and demo limits in the README match apps/api/src/publicApi.ts', () => {
  const src = read('apps/api/src/publicApi.ts');
  for (const [label, prefix] of [['Site assistant', 'site_chat'], ['Public demo', 'demo_chat']] as const) {
    const min = inline(src, `${prefix}_min`), hr = inline(src, `${prefix}_hr`), day = inline(src, `${prefix}_day`);
    assert.deepEqual([min.windowSeconds, hr.windowSeconds, day.windowSeconds], [60, 3600, 86400]);
    assert.match(row(label), new RegExp(`${min.max} a minute, ${hr.max} an hour, ${n(day.max)} a day`));
  }
});
