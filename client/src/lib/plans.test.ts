import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SITE_LADDER } from '../../../packages/core/src/pricing';
import { lowestMonthlyUsd, planCards } from './plans';
import { PAGES } from '../content/seo';

test('plan cards: one per plan on the confirmed ladder, same prices and limits', () => {
  const cards = planCards();
  assert.equal(cards.length, SITE_LADDER.length);
  cards.forEach((c, i) => {
    const p = SITE_LADDER[i];
    assert.equal(c.name, p.name);
    assert.equal(c.price, p.monthlyUsd);
    assert.equal(c.replies, p.aiActionsPerMonth);
    assert.equal(c.sources, p.channels);
    assert.equal(c.contactOnly, Boolean(p.contactOnly));
  });
});

test('plan cards: the site ladder as confirmed on 2026-10-01', () => {
  assert.deepEqual(planCards().map((c) => [c.id, c.price, c.replies, c.sources, c.contactOnly]), [
    ['starter', 29, 100, 1, false],
    ['basic', 59, 500, 3, false],
    ['advance', 99, 2000, 5, false],
    ['premium', 199, 10000, 10, false],
    ['enterprise', 499, -1, -1, true],
  ]);
});

test('lowest monthly price ignores contract plans', () => {
  assert.equal(lowestMonthlyUsd(), 29);
  assert.equal(lowestMonthlyUsd([
    { slug: 'eqence-x', name: 'X', monthlyUsd: 10, yearlyUsd: 100, channels: 1, aiActionsPerMonth: 1, contactOnly: true },
    { slug: 'eqence-y', name: 'Y', monthlyUsd: 40, yearlyUsd: 400, channels: 1, aiActionsPerMonth: 1 },
  ]), 40);
});

test('the /pricing page description quotes the lowest price', () => {
  const meta = PAGES.find((p) => p.path === '/pricing');
  assert.ok(meta);
  assert.match(meta.description, new RegExp(`start at \\$${lowestMonthlyUsd()} a month`));
});
