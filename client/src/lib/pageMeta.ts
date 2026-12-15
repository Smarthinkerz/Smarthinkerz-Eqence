// Keeps the head in step with client-side navigation: canonical URL, description, social
// tags and robots. The first load already carries these from the prerendered HTML.
import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { LEGAL_PAGES, metaFor, PAGES, SITE_URL } from '../content/seo';

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

// Pages on screen that asked not to be indexed. A page's own effect runs before the one in
// usePageMeta (children first), so both read this count instead of overwriting each other.
let noIndexPages = 0;

export function robotsFor(path: string, missing: boolean): string {
  // The signed-in app is private to each merchant: never index it.
  if (path === '/app' || path.startsWith('/app/')) return 'noindex, nofollow';
  return missing ? 'noindex, follow' : 'index, follow';
}

// Tab titles of the signed-in app, which is in English. Same words as the app's own menu.
export const APP_TITLES: Record<string, string> = {
  '/app': 'Inbox', '/app/inbox': 'Inbox', '/app/sign-in': 'Sign in', '/app/reset-password': 'Choose a new password',
  '/app/connections': 'Connections', '/app/brand-voice': 'Brand voice', '/app/comments': 'Comments', '/app/leads': 'Leads',
  '/app/customers': 'Customers', '/app/sequences': 'Auto DM', '/app/account': 'Account', '/app/billing': 'Billing',
  '/app/billing/return': 'Payment status', '/app/admin': 'Admin dashboard', '/app/admin/content': 'Admin: Front page',
  '/app/admin/blog': 'Admin: Blog', '/app/admin/users': 'Admin: Users', '/app/admin/audit': 'Admin: Audit log',
  '/app/admin/security': 'Admin: Security', '/app/admin/system': 'Admin: System',
};

/** Tab title for an app address, or null for a public page or an address the app does not have. */
export function appTitle(path: string): string | null {
  const name = APP_TITLES[path] ?? (/^\/app\/admin\/blog\/[^/]+$/.test(path) ? 'Admin: Edit post' : null);
  return name && `${name} | Eqence`;
}

function applyRobots() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  setMeta('name', 'robots', robotsFor(path, noIndexPages > 0));
}

/** Keeps a page that does not exist out of search results while `active`. */
export function useNoIndex(active: boolean) {
  useEffect(() => {
    if (!active) return;
    noIndexPages += 1;
    applyRobots();
    return () => { noIndexPages -= 1; applyRobots(); };
  }, [active]);
}

export function usePageMeta() {
  const [location] = useLocation();
  useEffect(() => {
    const path = location.replace(/\/+$/, '') || '/';
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${SITE_URL}${path === '/' ? '/' : path}`;
    setMeta('property', 'og:url', canonical.href);
    applyRobots();
    const app = appTitle(path);
    if (app) document.title = app;
    // Info pages and the blog set a title in the visitor's language themselves; the home
    // and pricing views have no title of their own, so theirs is set here.
    const page = [...PAGES, ...LEGAL_PAGES].find((p) => p.path === path);
    if (page) {
      if (path === '/' || path === '/pricing') document.title = page.title;
      setMeta('name', 'description', page.description);
      setMeta('property', 'og:title', page.title);
      setMeta('property', 'og:description', page.description);
    } else if (!path.startsWith('/blog/')) {
      // The app and unknown addresses: do not keep the last page's description.
      // (A blog post sets its own once it has loaded.)
      const { description } = metaFor(path);
      setMeta('name', 'description', description);
      setMeta('property', 'og:title', document.title);
      setMeta('property', 'og:description', description);
    }
  }, [location]);
}
