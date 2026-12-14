import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planCards, planFeatureLines } from '../client/src/lib/plans';
import { translations } from '../client/src/contexts/I18nContext';

const tFor = (lang: string) => (key: string) => {
  const v = translations[lang][key];
  assert.ok(v, `${lang} is missing ${key}`);
  return v;
};
const lines = (lang: string) => planCards().map((p) => planFeatureLines(p, tFor(lang)));

test('English plan card lines', () => {
  assert.deepEqual(lines('en').map((l) => l.slice(0, 2)), [
    ['100 AI drafted replies a month', '1 connected source'],
    ['500 AI drafted replies a month', '3 connected sources'],
    ['2,000 AI drafted replies a month', '5 connected sources'],
    ['10,000 AI drafted replies a month', '10 connected sources'],
    ['Unlimited AI drafted replies a month', 'Unlimited connected sources'],
  ]);
});

test('Arabic plan card lines use correct counted forms and word order', () => {
  assert.deepEqual(lines('ar').map((l) => l.slice(0, 2)), [
    ['100 رد بالذكاء الاصطناعي شهريًا', 'مصدر واحد مرتبط'],
    ['500 رد بالذكاء الاصطناعي شهريًا', '3 مصادر مرتبطة'],
    ['2,000 رد بالذكاء الاصطناعي شهريًا', '5 مصادر مرتبطة'],
    ['10,000 رد بالذكاء الاصطناعي شهريًا', '10 مصادر مرتبطة'],
    ['ردود غير محدودة بالذكاء الاصطناعي شهريًا', 'مصادر مرتبطة غير محدودة'],
  ]);
});

test('Japanese plan card lines', () => {
  assert.deepEqual(lines('ja').map((l) => l.slice(0, 2)), [
    ['100 件の AI 返信下書き / 月', '1 件の接続ソース'],
    ['500 件の AI 返信下書き / 月', '3 件の接続ソース'],
    ['2,000 件の AI 返信下書き / 月', '5 件の接続ソース'],
    ['10,000 件の AI 返信下書き / 月', '10 件の接続ソース'],
    ['AI 返信下書き 無制限 / 月', '接続ソース 無制限'],
  ]);
});

test('Arabic keys only cover the counts on the ladder', () => {
  // The Arabic keys hold the genitive singular form (replies, counts ending in 00) and the
  // plural form (sources, 3 to 10). If the ladder ever gets a count that needs another
  // form (2, or 11 to 99), this fails so the card text is reviewed, not silently wrong.
  for (const p of planCards()) {
    if (p.replies !== -1) assert.equal(p.replies % 100, 0, `${p.name} replies ${p.replies}`);
    if (p.sources !== -1 && p.sources !== 1) {
      assert.ok(p.sources % 100 >= 3 && p.sources % 100 <= 10, `${p.name} sources ${p.sources}`);
    }
  }
});

test('plan card lines never show Arabic Indic digits or an Unlimited prefix before a counter', () => {
  for (const lang of ['en', 'ja', 'ar']) {
    for (const l of lines(lang).flat()) {
      assert.doesNotMatch(l, /[٠-٩]/, l);
      assert.doesNotMatch(l, /無制限 件|غير محدود رد|غير محدود مصادر/, l);
    }
  }
});
