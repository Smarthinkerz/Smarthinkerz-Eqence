// The site's languages and how the first one is chosen. Everything here runs in the
// browser with no outside request: the visitor's own browser languages decide, and a
// choice they made in the language menu wins. Only English, Japanese and Arabic have
// hand-written text; any other code falls back to English.

export const SITE_LANGUAGES = ['en', 'ja', 'ar'] as const;
export type SiteLanguage = (typeof SITE_LANGUAGES)[number];

export function isSiteLanguage(code: unknown): code is SiteLanguage {
  return typeof code === 'string' && (SITE_LANGUAGES as readonly string[]).includes(code);
}

/** The first browser language the site has text for ("ar-OM" counts as Arabic), else English. */
export function fromBrowserLanguages(languages: readonly string[] | undefined): SiteLanguage {
  for (const tag of languages ?? []) {
    const base = String(tag).toLowerCase().split('-')[0];
    if (isSiteLanguage(base)) return base;
  }
  return 'en';
}

/**
 * The language to show on load. A choice saved from the language menu wins when the site
 * still has that language; otherwise the browser's languages decide.
 */
export function initialLanguage(saved: string | null, manual: boolean, browser: readonly string[] | undefined): SiteLanguage {
  if (manual && isSiteLanguage(saved)) return saved;
  return fromBrowserLanguages(browser);
}
