// Post dates in the visitor's language. Digits are always Latin, as everywhere else on the
// site: some browsers print Arabic dates with Arabic Indic digits unless told otherwise.
const LOCALES: Record<string, string> = { en: 'en-US', ar: 'ar-u-nu-latn', ja: 'ja-JP' };

export function blogDate(iso: string, language: string, withDay = false): string {
  return new Date(iso).toLocaleDateString(LOCALES[language] ?? 'en-US', {
    ...(withDay ? { day: 'numeric' as const } : {}), month: 'long', year: 'numeric',
  });
}
