// Arabic counted nouns: the noun's form depends on the number written before it.
//  1                      -> "one" form, e.g. مصدر واحد مربوط
//  2                      -> "two" (dual) form, e.g. مصدران مربوطان
//  last two digits 3..10  -> plural, e.g. 5 مصادر مربوطة
//  last two digits 11..99 -> singular accusative, e.g. 29 دولارًا
//  otherwise (100, 2,000) -> singular genitive, e.g. 100 رد مقترح
export interface ArNoun { one: string; two: string; plural: string; acc: string; gen: string }

const fmt = (v: number) => v.toLocaleString('en-US');

export function arCount(v: number, w: ArNoun): string {
  if (v === 1) return w.one;
  if (v === 2) return w.two;
  const r = v % 100;
  if (r >= 3 && r <= 10) return `${fmt(v)} ${w.plural}`;
  if (r >= 11) return `${fmt(v)} ${w.acc}`;
  return `${fmt(v)} ${w.gen}`;
}

export const AR_DOLLAR: ArNoun = { one: 'دولار واحد', two: 'دولاران', plural: 'دولارات', acc: 'دولارًا', gen: 'دولار' };
export const AR_AI_REPLY: ArNoun = {
  one: 'رد واحد مقترح بالذكاء الاصطناعي', two: 'ردان مقترحان بالذكاء الاصطناعي',
  plural: 'ردود مقترحة بالذكاء الاصطناعي', acc: 'ردًا مقترحًا بالذكاء الاصطناعي', gen: 'رد مقترح بالذكاء الاصطناعي',
};
export const AR_SOURCE: ArNoun = {
  one: 'مصدر واحد مربوط', two: 'مصدران مربوطان', plural: 'مصادر مربوطة', acc: 'مصدرًا مربوطًا', gen: 'مصدر مربوط',
};
