// Signed-in area of Eqence. Redirects to /app/sign-in when there is no session.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import TwoFactorSetup from '../../components/TwoFactorSetup';
import { api, auth, type Me } from '../../lib/api';

const nav = [
  { href: '/app', label: 'Inbox' },
  { href: '/app/comments', label: 'Comments' },
  { href: '/app/leads', label: 'Leads' },
  { href: '/app/customers', label: 'Customers' },
  { href: '/app/connections', label: 'Connections' },
  { href: '/app/brand-voice', label: 'Brand voice' },
  { href: '/app/sequences', label: 'Auto-DM' },
  { href: '/app/billing', label: 'Billing' },
  { href: '/app/account', label: 'Account' },
];

export function useMe() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [n, setN] = useState(0);
  useEffect(() => {
    api<Me>('/api/v1/me').then(setMe).catch(() => setMe(null));
  }, [n]);
  return { me, reload: () => setN((x) => x + 1) };
}

export default function AppShell({ children, admin = false }: { children: (me: Me) => ReactNode; admin?: boolean }) {
  const { me, reload } = useMe();
  const [location, navigate] = useLocation();
  // Turning on two-factor removes the setup form and its button, so focus moves to the page
  // region (it stays mounted) instead of falling to the top of the document.
  const main = useRef<HTMLElement>(null);
  function setupDone() {
    main.current?.focus();
    reload();
  }

  useEffect(() => {
    if (me === null) navigate(`/app/sign-in?next=${encodeURIComponent(location)}`);
  }, [me, location, navigate]);

  if (!me) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        {/* Two rows: brand and account on top, the menu below. The menu wraps instead of
            crowding the email and Sign out at medium widths. */}
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <Link href="/app" className="text-xl font-bold text-[#C41E3A]">Eqence</Link>
          <div className="flex items-center gap-3 text-sm min-w-0">
            <span className="hidden sm:inline text-gray-500 truncate max-w-64">{me.user.email}</span>
            <button className="text-gray-600 hover:text-gray-900 whitespace-nowrap"
              onClick={async () => { await auth.signOut().catch(() => {}); navigate('/app/sign-in'); }}>
              Sign out
            </button>
          </div>
        </div>
        <nav aria-label="App" className="max-w-6xl mx-auto px-4 pb-2 flex flex-wrap gap-1">
          {[...nav, ...(me.user.role === 'admin' || me.user.isSuperUser ? [{ href: '/app/admin', label: 'Admin' }] : [])].map((n) => {
            const active = location === n.href || (n.label === 'Admin' && location.startsWith('/app/admin'));
            return (
              <Link key={n.href} href={n.href} aria-current={active ? 'page' : undefined}
                className={`px-3 py-1.5 rounded-md text-sm whitespace-nowrap ${active ? 'bg-red-50 text-[#C41E3A] font-semibold' : 'text-gray-600 hover:text-gray-900'}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main ref={main} id="main" tabIndex={-1} className="max-w-6xl mx-auto px-4 py-6 outline-none">
        {admin && !(me.user.role === 'admin' || me.user.isSuperUser)
          ? <p className="bg-white rounded-xl border border-gray-200 p-6 text-gray-700">This area is for Eqence administrators.</p>
          : admin && !me.user.twoFactorEnabled
            ? <TwoFactorSetup onDone={setupDone} />
            : children(me)}
      </main>
    </div>
  );
}
