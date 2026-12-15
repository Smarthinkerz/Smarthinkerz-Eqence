// Public site navigation, shared by the home page and the blog. On the home page the
// section links scroll in place; elsewhere they lead back to that section of the home page.
// Below the md breakpoint the section links do not fit in the bar, so a Menu button opens
// them (and Sign in, which phones also lose) in a panel under the bar.
import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { useI18n } from '../contexts/I18nContext';
import { LanguageToggle } from './LanguageToggle';

export default function SiteNav() {
  const { t } = useI18n();
  const [location] = useLocation();
  const onHome = location === '/';
  const section = (id: string) => (onHome ? `#${id}` : `/#${id}`);
  const link = 'text-sm text-gray-600 hover:text-gray-900 transition-colors';
  const blogActive = location === '/blog' || location.startsWith('/blog/');
  // Front page only: the way back to the parent site, in the middle of the bar.
  const back = 'items-center gap-1.5 whitespace-nowrap text-sm font-medium text-gray-700 hover:text-[#C41E3A] transition-colors';
  const arrow = <span aria-hidden className="rtl:rotate-180">←</span>;
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  // Close the panel when the page changes, and on Escape (focus goes back to the button).
  useEffect(() => { setOpen(false); }, [location]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); menuButton.current?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  const close = () => setOpen(false);
  const item = 'block rounded-md px-3 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-gray-900';

  return (
    <>
    {/* Keyboard users: the first Tab stop jumps past the navigation to the page content. */}
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#C41E3A] focus:shadow-lg focus:outline-none focus:ring-4 focus:ring-red-200">
      {t('nav.skip')}
    </a>
    <nav
      className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-b border-gray-100 z-50"
      // Tabbing out of the bar closes the panel, so it does not cover the focused page content.
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    >
      <div className="container relative flex items-center justify-between h-16 gap-3">
        <div className="flex items-center gap-8 min-w-0">
          <Link href="/" className="text-2xl font-bold text-[#C41E3A]">Eqence</Link>
          <div className="hidden md:flex items-center gap-6">
            <a href={section('features')} className={link}>{t('nav.features')}</a>
            <a href={section('how-it-works')} className={link}>{t('howit.title')}</a>
            <a href={section('pricing')} className={link}>{t('nav.pricing')}</a>
            <Link href="/blog" aria-current={blogActive ? 'page' : undefined} className={blogActive ? 'text-sm font-semibold text-[#C41E3A]' : link}>{t('nav.blog')}</Link>
          </div>
        </div>
        {onHome && (
          <>
            {/* Wide screens: exactly centred in the bar, whatever sits left and right of it. */}
            <a href="https://smarthinkerz.com" className={`hidden xl:inline-flex absolute left-1/2 -translate-x-1/2 ${back}`}>
              {arrow}{t('nav.smarthinkerz')}
            </a>
            {/* Tablets and small laptops: between the two groups, shortened so nothing overlaps. */}
            <a href="https://smarthinkerz.com" aria-label={t('nav.smarthinkerz')} className={`hidden sm:inline-flex xl:hidden min-w-0 ${back}`}>
              {arrow}<span className="truncate">SmarThinkerz</span>
            </a>
          </>
        )}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            ref={menuButton}
            type="button"
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md text-gray-700 hover:bg-gray-100 hover:text-gray-900"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={t('nav.menu')}
            onClick={() => setOpen(o => !o)}
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
          <LanguageToggle />
          <Link href="/app/sign-in" className="hidden sm:inline text-sm font-medium text-gray-700 hover:text-gray-900 px-2 py-2 transition-colors">
            {t('nav.login')}
          </Link>
          <Link href="/app/sign-in?mode=up" className="btn-primary text-sm px-3 sm:px-4 py-2 whitespace-nowrap">
            {t('nav.register')}
          </Link>
        </div>
      </div>
      {open && (
        <div id="site-menu" className="md:hidden border-t border-gray-100 bg-white shadow-sm">
          <div className="container py-2">
            <a href={section('features')} className={item} onClick={close}>{t('nav.features')}</a>
            <a href={section('how-it-works')} className={item} onClick={close}>{t('howit.title')}</a>
            <a href={section('pricing')} className={item} onClick={close}>{t('nav.pricing')}</a>
            <Link href="/blog" className={item} aria-current={blogActive ? 'page' : undefined} onClick={close}>{t('nav.blog')}</Link>
            <Link href="/faq" className={item} onClick={close}>{t('nav.faq')}</Link>
            <Link href="/app/sign-in" className={`sm:hidden ${item}`} onClick={close}>{t('nav.login')}</Link>
          </div>
        </div>
      )}
      {/* Phones: the bar has no room, so the link gets its own centred strip under it. */}
      {onHome && (
        <a href="https://smarthinkerz.com" className={`flex sm:hidden h-8 justify-center border-t border-gray-100 bg-white/95 !text-xs ${back}`}>
          {arrow}{t('nav.smarthinkerz')}
        </a>
      )}
    </nav>
    </>
  );
}
