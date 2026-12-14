import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arCount, AR_AI_REPLY, AR_DOLLAR, AR_SOURCE } from '../client/src/lib/arCount';
import { FAQ } from '../client/src/content/faq';
import { SITE_LADDER } from '../packages/core/src/pricing';

test('arCount picks the noun form from the number', () => {
  assert.equal(arCount(1, AR_SOURCE), 'مصدر واحد مربوط');
  assert.equal(arCount(2, AR_SOURCE), 'مصدران مربوطان');
  assert.equal(arCount(3, AR_SOURCE), '3 مصادر مربوطة');
  assert.equal(arCount(10, AR_SOURCE), '10 مصادر مربوطة');
  assert.equal(arCount(29, AR_DOLLAR), '29 دولارًا');
  assert.equal(arCount(199, AR_DOLLAR), '199 دولارًا');
  assert.equal(arCount(100, AR_AI_REPLY), '100 رد مقترح بالذكاء الاصطناعي');
  assert.equal(arCount(2000, AR_AI_REPLY), '2,000 رد مقترح بالذكاء الاصطناعي');
  assert.equal(arCount(105, AR_SOURCE), '105 مصادر مربوطة');
});

test('Arabic price answer uses correct counted forms and still matches the ladder', () => {
  const a = FAQ.ar.find((f) => f.q === 'كم تكلفة Eqence؟')!.a;
  for (const p of SITE_LADDER) {
    assert.ok(a.includes(p.name), p.name);
    assert.ok(a.includes(arCount(p.monthlyUsd, AR_DOLLAR)), `${p.name} price`);
  }
  for (const p of SITE_LADDER.filter((x) => !x.contactOnly)) {
    assert.ok(a.includes(arCount(p.aiActionsPerMonth, AR_AI_REPLY)), `${p.name} replies`);
    assert.ok(a.includes(arCount(p.channels, AR_SOURCE)), `${p.name} sources`);
  }
  // The old forms that broke agreement are gone.
  assert.doesNotMatch(a, /\d دولار شهريًا/);
  assert.doesNotMatch(a, /0 ردًا/);
  assert.doesNotMatch(a, /و1 /);
});

test('English price answer is unchanged in shape', () => {
  const a = FAQ.en.find((f) => f.q === 'How much does Eqence cost?')!.a;
  assert.match(a, /Starter is \$29 a month for 100 AI drafted replies and 1 connected source;/);
});
