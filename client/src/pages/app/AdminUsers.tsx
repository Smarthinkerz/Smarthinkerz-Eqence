// Admin → Users: search accounts, change role, disable or re-enable.
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';
import { errorText } from '../../lib/errors';
import { latestRequest } from '../../lib/latest';
import LoadError from '../../components/LoadError';
import AppShell from './AppShell';
import { AdminTabs } from './AdminBlog';
import { revealOnFocus } from '../../lib/revealOnFocus';
import LiveNote from '../../components/LiveNote';

const PAGE_SIZE = 50; // matches the limit in apps/api/src/adminUsers.ts

interface Row {
  id: string; name: string; email: string; emailVerified: boolean; role: string; isSuperUser: boolean;
  twoFactorEnabled: boolean; disabled: boolean; migratedFromC2c: boolean; createdAt: string;
  plan: string | null; planStatus: string | null; planExpiresAt: string | null;
}

export default function AdminUsers() {
  return <AppShell admin>{(me) => <Body myId={me.user.id} iAmSuper={me.user.isSuperUser} />}</AppShell>;
}

function Body({ myId, iAmSuper }: { myId: string; iAmSuper: boolean }) {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [total, setTotal] = useState(0);
  // The API returns 50 accounts per page; without paging, accounts past the first 50 were unreachable.
  const [page, setPage] = useState(1);
  const [shownPage, setShownPage] = useState(1); // the page the rows on screen belong to
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  // The account change that is running. Row buttons say what is happening and ignore presses
  // until the list has reloaded (aria-disabled, not disabled, which drops keyboard focus).
  const [rowBusy, setRowBusy] = useState<{ id: string; action: 'role' | 'access' } | null>(null);

  const [loadError, setLoadError] = useState<string | null>(null);
  // Search and paging change faster than the API answers: only the newest answer is shown.
  const latest = useRef(latestRequest()).current;
  const load = useCallback(() => {
    const t = latest.start();
    return api<{ users: Row[]; total: number }>(`/api/v1/admin/users?q=${encodeURIComponent(q)}&page=${page}`)
      .then((r) => {
        if (!latest.isLatest(t)) return;
        // A page that emptied (accounts removed elsewhere) goes back to the first page.
        if (!r.users.length && page > 1) { setPage(1); return; }
        setRows(r.users); setTotal(r.total); setShownPage(page); setLoadError(null);
      })
      .catch((err) => { if (latest.isLatest(t)) setLoadError(errorText(err, 'Could not load users.')); });
  }, [q, page, latest]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  async function change(u: Row, body: { role?: string; disabled?: boolean }, question: string, done: string) {
    if (rowBusy) return;
    if (!confirm(`${question}\n\n${u.email}`)) return;
    setMsg(null);
    setRowBusy({ id: u.id, action: body.role ? 'role' : 'access' });
    try {
      try {
        await api(`/api/v1/admin/users/${u.id}`, { method: 'PATCH', body });
        setMsg({ ok: true, text: `${u.email} ${done}` });
      } catch (e) { setMsg({ ok: false, text: errorText(e, 'Change failed') }); return; }
      // Busy until the list shows the new state, so the label does not flip back for a moment.
      await load();
    } finally { setRowBusy(null); }
  }

  const btn = 'px-2.5 py-1 rounded-md border border-gray-200 text-xs hover:border-gray-300 aria-disabled:opacity-50';
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const first = (shownPage - 1) * PAGE_SIZE + 1;
  return (
    <div className="space-y-5">
      <AdminTabs active="users" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-bold text-gray-900">Users {rows && <span className="text-sm font-normal text-gray-500">({total})</span>}</h1>
        <input type="search" aria-label="Search users" placeholder="Search name or email" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }}
          className="w-full sm:w-72 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#C41E3A] focus:ring-2 focus:ring-[#C41E3A]/20 outline-none" />
      </div>
      <LiveNote note={msg} className="p-3 rounded-lg text-sm" />
      {loadError && <LoadError message={loadError} onRetry={() => { setLoadError(null); load(); }} />}
      {rows === null ? (loadError ? null : <p className="text-gray-500">Loading…</p>) : (
        <div className="relative overflow-x-auto bg-white rounded-xl border border-gray-200" onFocus={revealOnFocus}>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
              <tr><th className="px-4 py-2">Account</th><th className="px-4 py-2">Role</th><th className="px-4 py-2">Plan</th><th className="px-4 py-2">Security</th><th className="px-4 py-2">Joined</th><th className="px-4 py-2"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((u) => {
                const locked = u.id === myId || (u.isSuperUser && !iAmSuper);
                const busyRole = rowBusy?.id === u.id && rowBusy.action === 'role';
                const busyAccess = rowBusy?.id === u.id && rowBusy.action === 'access';
                return (
                  <tr key={u.id} className={u.disabled ? 'bg-gray-50 text-gray-500' : ''}>
                    <td className="px-4 py-2">
                      <div className="font-medium text-gray-900">{u.name}</div>
                      <div className="text-xs text-gray-500">{u.email}{u.migratedFromC2c ? ' · from C2C' : ''}{u.emailVerified ? '' : ' · email not confirmed'}</div>
                    </td>
                    <td className="px-4 py-2">{u.isSuperUser ? 'super user' : u.role}{u.disabled && <span className="ms-1 rounded bg-red-50 px-1.5 text-xs text-red-700">disabled</span>}</td>
                    <td className="px-4 py-2 text-xs">{u.planStatus === 'active' ? `${u.plan?.replace('eqence-', '')} until ${u.planExpiresAt ? new Date(u.planExpiresAt).toLocaleDateString() : '-'}` : u.planStatus ?? '-'}</td>
                    <td className="px-4 py-2 text-xs">{u.twoFactorEnabled ? '2FA on' : '2FA off'}</td>
                    <td className="px-4 py-2 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-right">
                      {locked ? <span className="text-xs text-gray-500">{u.id === myId ? 'you' : 'super user'}</span> : (
                        <div className="flex justify-end gap-2">
                          {!u.isSuperUser && (u.role === 'admin'
                            ? <button className={btn} aria-disabled={!!rowBusy} onClick={() => change(u, { role: 'user' }, 'Remove the admin role from this account?', 'is now a regular user.')}>{busyRole ? 'Updating role…' : 'Make user'}</button>
                            : <button className={btn} aria-disabled={!!rowBusy} onClick={() => change(u, { role: 'admin' }, 'Make this account an admin?', 'is now an admin.')}>{busyRole ? 'Updating role…' : 'Make admin'}</button>)}
                          {u.disabled
                            ? <button className={btn} aria-disabled={!!rowBusy} onClick={() => change(u, { disabled: false }, 'Let this account sign in again?', 'can sign in again.')}>{busyAccess ? 'Enabling…' : 'Enable'}</button>
                            : <button className={`${btn} text-red-700 border-red-200`} aria-disabled={!!rowBusy} onClick={() => change(u, { disabled: true }, 'Disable this account and sign it out everywhere?', 'is disabled and signed out.')}>{busyAccess ? 'Disabling…' : 'Disable'}</button>}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {rows && pages > 1 && (
        <nav aria-label="User pages" className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-gray-600">Showing {first} to {first + rows.length - 1} of {total}</span>
          <div className="flex items-center gap-2">
            <button className={btn} aria-disabled={page <= 1} onClick={() => { if (page > 1) setPage(page - 1); }}>Previous</button>
            <span className="text-gray-600">Page {page} of {pages}</span>
            <button className={btn} aria-disabled={page >= pages} onClick={() => { if (page < pages) setPage(page + 1); }}>Next</button>
          </div>
        </nav>
      )}
    </div>
  );
}
