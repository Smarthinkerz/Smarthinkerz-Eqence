// Site content: the banner photo upload said nothing while it ran, a network failure was
// dropped without a word (an unhandled rejection), a server error showed its raw text, and
// Save could run before the new photo's address arrived, so the save missed the photo.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const s = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'AdminContent.tsx'), 'utf8');
const upload = s.slice(s.indexOf('async function upload('), s.indexOf('\n  }\n', s.indexOf('async function upload(')));
const save = s.slice(s.indexOf('async function save('), s.indexOf('\n  }\n', s.indexOf('async function save(')));

test('the upload is guarded, caught and its errors go through errorText', () => {
  assert.ok(upload.indexOf('if (uploading || busy) return;') < upload.indexOf('fetch('));
  assert.match(upload, /catch \(e\) \{ setMsg\(\{ ok: false, text: errorText\(e, 'Upload failed\. Check the connection and try again\.'\) \}\); \}/);
  assert.match(upload, /finally \{ setUploading\(null\); \}/);
  assert.match(upload, /typeof j\.url !== 'string'/);
  assert.doesNotMatch(s, /text: j\.error/);
});

test('a finished upload says the photo still needs a save', () => {
  assert.match(upload, /setMsg\(\{ ok: true, text: 'Photo uploaded\. Save to show it on the live site\.' \}\)/);
});

test('Save waits for a running upload and says so', () => {
  assert.match(save, /if \(busy \|\| uploading \|\| changed\.length === 0\) return;/);
  assert.match(s, /aria-disabled=\{busy \|\| !!uploading \|\| changed\.length === 0\}/);
  assert.match(s, /\{busy \? 'Saving…' : uploading \? 'Uploading photo…' :/);
});

test('the file field shows Uploading on its own field and ignores new picks meanwhile', () => {
  assert.match(s, /aria-disabled=\{!!uploading \|\| busy\}/);
  assert.match(s, /onClick=\{\(e\) => \{ if \(uploading \|\| busy\) e\.preventDefault\(\); \}\}/);
  assert.match(s, /\{uploading === id && <span[^>]*>Uploading…<\/span>\}/);
  assert.match(s, /aria-describedby=\{`\$\{id\}-upload`\}/);
});
