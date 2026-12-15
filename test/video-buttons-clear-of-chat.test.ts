// On the Arabic home page the chat launcher (bottom end corner) sat exactly on top of the
// hero's pause button, which was pinned to the left. Both video buttons now use the start
// corner, so they stay opposite the launcher in either reading direction.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..', 'client', 'src');

test('video buttons sit in the corner opposite the chat launcher', () => {
  const home = readFileSync(join(root, 'pages', 'Home.tsx'), 'utf8');
  const chat = readFileSync(join(root, 'components', 'SiteChat.tsx'), 'utf8');
  assert.match(chat, /fixed bottom-5 end-5 /);
  assert.equal(home.match(/absolute bottom-5 start-5 z-20/g)?.length, 2);
  assert.doesNotMatch(home, /\b(left|right)-5\b/);
});
