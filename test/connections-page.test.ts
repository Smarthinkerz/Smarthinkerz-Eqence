// Connections page: Disconnect removed the row's buttons (and keyboard focus with them),
// said nothing on success, and the row then read "revoked". Sync errors showed the raw
// worker text, such as "Error: Judge.me GET /reviews returned 401: {...}".
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const page = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'app', 'Connections.tsx'), 'utf8');

test('the status line uses the merchant wording, never the raw error', () => {
  assert.match(page, /\{connectionStatusText\(c\.status, c\.error\)\}/);
  assert.doesNotMatch(page, /`Error: \$\{c\.error\}`/);
});

test('disconnecting says so and keeps focus on the row or the list heading', () => {
  assert.match(page, /setMessage\(\{ kind: 'ok', text: 'Store disconnected\. Eqence no longer reads its reviews\.' \}\)/);
  assert.match(page, /focusFirst\(document\.getElementById\(`conn-\$\{id\}`\), listHeading\.current\)/);
  assert.match(page, /<li key=\{c\.id\} id=\{`conn-\$\{c\.id\}`\} tabIndex=\{-1\} className="[^"]*focus-visible:ring-2/);
  assert.match(page, /<h2 ref=\{listHeading\} tabIndex=\{-1\} className="[^"]*focus-visible:ring-2[^"]*">Connected sources<\/h2>/);
});

test('each store button names its store and starts with the visible text', () => {
  // The name follows the visible text, including while busy ("Syncing…", "Disconnecting…").
  assert.match(page, /aria-label=\{`\$\{syncText\}, \$\{c\.externalAccount\}`\}[^\n]*\n[^\n]*>\{syncText\}<\/button>/);
  assert.match(page, /aria-label=\{`\$\{disconnectText\} \$\{c\.externalAccount\}`\}[^\n]*\n[^\n]*>\{disconnectText\}<\/button>/);
  assert.match(page, /const syncText = [^;]*'Syncing…' : 'Sync now';/);
  assert.match(page, /const disconnectText = [^;]*'Disconnecting…' : 'Disconnect';/);
});
