// The legal pages for scripts/prerender.mjs. Their text is written in the admin, so it comes
// from the API's content overrides; a document without English text is left out.
import { LEGAL_PAGES, type PageMeta } from './seo';

export interface LegalPage extends PageMeta { heading: string; en: string; ar: { heading: string; body: string } | null }

type Overrides = Record<string, Record<string, unknown> | undefined> | null | undefined;

export function legalPages(overrides: Overrides, builtIn: Record<string, Record<string, string>>): LegalPage[] {
  return LEGAL_PAGES.flatMap((page) => {
    const doc = page.path.slice(1);
    const text = (lang: string, key: string) => {
      const v = overrides?.[lang]?.[`legal.${doc}.${key}`];
      return typeof v === 'string' ? v.trim() : '';
    };
    const heading = (lang: string) => text(lang, 'title') || builtIn[lang]?.[`legal.${doc}.title`] || page.title;
    const en = text('en', 'body');
    const ar = text('ar', 'body');
    return en ? [{ ...page, heading: heading('en'), en, ar: ar ? { heading: heading('ar'), body: ar } : null }] : [];
  });
}
