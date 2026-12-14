// Account: where you are signed in, change password, export your data, delete the
// account, and (super user only) view the product as a plan.
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { api, API_URL, type Me, ApiError } from '../../lib/api';
import { errorText } from '../../lib/errors';
import LoadError from '../../components/LoadError';
import AppShell from './AppShell';
import LiveNote from '../../components/LiveNote';
import { clearSent } from '../../lib/keepTyped';

const input = 'w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-[#C41E3A] focus:ring-2 focus:ring-[#C41E3A]/20 outline-none text-sm';
const card = 'bg-white rounded-xl border border-gray-200 p-5';
const btn = 'px-3 py-1.5 rounded-md border border-gray-200 text-sm hover:border-gray-300 disabled:opacity-50';

interface SessionRow { id: string; ipAddress: string | null; userAgent: string | null; createdAt: string; current: boolean }
type Note = { ok: boolean; text: string } | null;

export default function Account() {
  return <AppShell>{(me) => <Body me={me} />}</AppShell>;
}

function Notice({ note }: { note: Note }) {
  return <LiveNote note={note} className="mt-3 p-3 rounded-lg text-sm" />;
}

/** A short, readable name for a browser from its user-agent string. */
export function deviceName(ua: string | null): string {
  if (!ua) return 'Unknown device';
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  const os = /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '';
  return os ? `${browser} on ${os}` : browser;
}

function Body({ me }: { me: Me }) {
  const [, navigate] = useLocation();
  const [sessions, setSessions] = useState<SessionRow[] | null>(null);
  const [sessNote, setSessNote] = useState<Note>(null);
  const [sessError, setSessError] = useState<string | null>(null);
  const loadSessions = () => api<{ sessions: SessionRow[] }>('/api/v1/me/sessions')
    .then((r) => { setSessions(r.sessions); setSessError(null); })
    .catch((err) => setSessError(errorText(err, 'Could not load where you are signed in.')));
  useEffect(() => { loadSessions(); }, []);

  // Which sign out runs: only that button says so, and further presses are ignored until it ends.
  const [revoking, setRevoking] = useState<'others' | 'all' | null>(null);
  async function revoke(scope: 'others' | 'all') {
    if (revoking) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    if (scope === 'all' && !confirm('Sign out everywhere, including this device?')) return;
    setRevoking(scope); setSessNote(null);
    try {
      const r = await api<{ revoked: number }>('/api/v1/me/sessions/revoke', { method: 'POST', body: { scope } });
      if (scope === 'all') { navigate('/app/sign-in'); return; }
      setSessNote({ ok: true, text: r.revoked ? `Signed out ${r.revoked} other device${r.revoked === 1 ? '' : 's'}.` : 'No other devices were signed in.' });
    } catch (e) { setSessNote({ ok: false, text: errorText(e, 'Could not sign out.') }); setRevoking(null); return; }
    // Outside the try: a failed reload must not read as a failed sign out.
    await loadSessions();
    setRevoking(null);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <section className={card}>
        <h1 className="text-lg font-bold text-gray-900">Account</h1>
        <dl className="mt-3 grid grid-cols-[8rem_minmax(0,1fr)] gap-y-1 text-sm wrap-anywhere">
          <dt className="text-gray-500">Name</dt><dd className="text-gray-900">{me.user.name}</dd>
          <dt className="text-gray-500">Email</dt><dd className="text-gray-900">{me.user.email}{me.user.emailVerified ? '' : ' (not confirmed)'}</dd>
          <dt className="text-gray-500">Two factor sign in</dt><dd className="text-gray-900">{me.user.twoFactorEnabled ? 'On' : 'Off'}</dd>
        </dl>
      </section>

      {me.user.isSuperUser && <ViewAs />}

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold text-gray-900">Where you are signed in</h2>
          <div className="flex gap-2">
            <button className={`${btn} aria-disabled:opacity-50`} aria-disabled={!!revoking} onClick={() => revoke('others')}>{revoking === 'others' ? 'Signing out…' : 'Sign out other devices'}</button>
            <button className={`${btn} text-red-700 border-red-200 aria-disabled:opacity-50`} aria-disabled={!!revoking} onClick={() => revoke('all')}>{revoking === 'all' ? 'Signing out…' : 'Sign out everywhere'}</button>
          </div>
        </div>
        <Notice note={sessNote} />
        {sessError && <div className="mt-3"><LoadError message={sessError} onRetry={() => { setSessError(null); loadSessions(); }} /></div>}
        {sessions === null ? (sessError ? null : <p className="mt-3 text-sm text-gray-500">Loading…</p>) : (
          <ul className="mt-3 divide-y divide-gray-100 text-sm">
            {sessions.map((s) => (
              <li key={s.id} className="py-2 flex flex-wrap justify-between gap-2">
                <span className="text-gray-900">{deviceName(s.userAgent)}{s.current && <span className="ms-2 rounded bg-green-50 px-1.5 text-xs text-green-800">this device</span>}</span>
                <span className="text-gray-500">{s.ipAddress || 'address not recorded'} · since {new Date(s.createdAt).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ChangePassword />
      <ExportData />
      {!(me.user.isSuperUser || me.user.role === 'admin') && <DeleteAccount onDone={() => navigate('/')} />}
    </div>
  );
}

function ViewAs() {
  const [state, setState] = useState<{ current: string; options: string[] } | null>(null);
  const [note, setNote] = useState<Note>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  // The plan being switched to: only that button says so, and other presses wait for it.
  const [switching, setSwitching] = useState<string | null>(null);
  const loadState = () => {
    setLoadError(null);
    api<{ current: string; options: string[] }>('/api/v1/me/view-as').then(setState)
      .catch((err) => setLoadError(errorText(err, 'Could not load the plan you are viewing as.')));
  };
  useEffect(loadState, []);
  if (!state) {
    return loadError
      ? <section className={card}><h2 className="font-semibold text-gray-900">View the product as a plan</h2><div className="mt-3"><LoadError message={loadError} onRetry={loadState} /></div></section>
      : null;
  }
  const label = (o: string) => (o === 'unlimited' ? 'Unlimited (super user)' : o === 'none' ? 'No plan' : o.replace('eqence-', '').replace(/^./, (c) => c.toUpperCase()));
  return (
    <section className={card}>
      <h2 className="font-semibold text-gray-900">View the product as a plan</h2>
      <p className="text-sm text-gray-600 mt-1">Super user only. Changes what this account is shown and allowed (reply allowance, Auto DM). It never creates a subscription or a charge.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {state.options.map((o) => (
          <button key={o} aria-pressed={state.current === o} aria-disabled={!!switching}
            className={`px-3 py-1.5 rounded-md text-sm border aria-disabled:opacity-60 ${state.current === o ? 'bg-[#C41E3A] text-white border-[#C41E3A]' : 'border-gray-200 text-gray-700 hover:border-gray-300'}`}
            onClick={async () => {
              if (switching) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
              setSwitching(o); setNote(null);
              try {
                const r = await api<{ current: string }>('/api/v1/me/view-as', { method: 'PUT', body: { plan: o } });
                setState({ ...state, current: r.current });
                setNote({ ok: true, text: `Now viewing the product as: ${label(r.current)}.` });
              } catch (e) { setNote({ ok: false, text: errorText(e, 'Could not switch.') }); } finally { setSwitching(null); }
            }}>{switching === o ? 'Switching…' : label(o)}</button>
        ))}
      </div>
      <Notice note={note} />
    </section>
  );
}

function ChangePassword() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  // The fields stay editable while the change runs; fieldsNow is what is on screen when it returns.
  const fieldsNow = useRef({ current, next });
  fieldsNow.current = { current, next };
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setBusy(true); setNote(null);
    const sent = { current, next };
    try {
      await api('/api/auth/change-password', { method: 'POST', body: { currentPassword: sent.current, newPassword: sent.next, revokeOtherSessions: true } });
      // Empty only the fields still holding what was sent. A field typed into meanwhile keeps its
      // text, and the note says the password set is the one entered when Change was pressed.
      const r = clearSent(fieldsNow.current, sent, ['current', 'next']);
      setCurrent(r.value.current); setNext(r.value.next);
      setNote({ ok: true, text: r.kept
        ? 'Password changed to the one entered when you pressed Change. Other devices were signed out. Text typed since then was not used.'
        : 'Password changed. Other devices were signed out.' });
    } catch (err) {
      setNote({ ok: false, text: errorText(err, 'Could not change the password.') });
    } finally { setBusy(false); }
  }
  return (
    <section className={card}>
      <h2 className="font-semibold text-gray-900">Change password</h2>
      <form onSubmit={submit} className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor="pw-cur" className="block text-xs font-medium text-gray-700 mb-1">Current password</label>
          <input id="pw-cur" type="password" autoComplete="current-password" required className={input} value={current} onChange={(e) => setCurrent(e.target.value)} />
        </div>
        <div>
          <label htmlFor="pw-new" className="block text-xs font-medium text-gray-700 mb-1">New password (10 characters or more)</label>
          <input id="pw-new" type="password" autoComplete="new-password" required minLength={10} className={input} value={next} onChange={(e) => setNext(e.target.value)} />
        </div>
        <button className="btn-primary text-sm px-4 py-2 aria-disabled:opacity-60" aria-disabled={busy}>{busy ? 'Saving…' : 'Change'}</button>
      </form>
      <Notice note={note} />
    </section>
  );
}

function ExportData() {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);
  async function download() {
    if (busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setBusy(true); setNote(null);
    try {
      const res = await fetch(`${API_URL}/api/v1/me/export`, { credentials: 'include' });
      if (!res.ok) throw new ApiError(`Export failed (${res.status})`, res.status);
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a');
      a.href = url; a.download = `eqence-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
      setNote({ ok: true, text: 'Your export was downloaded.' });
    } catch (e) { setNote({ ok: false, text: errorText(e, 'Export failed.') }); } finally { setBusy(false); }
  }
  return (
    <section className={card}>
      <h2 className="font-semibold text-gray-900">Export your data</h2>
      <p className="text-sm text-gray-600 mt-1">Downloads one file with your account details, workspace, connected sources, reviews, replies, brand voice and usage. Store passwords and API tokens are never included.</p>
      <button className={`${btn} mt-3 aria-disabled:opacity-50`} aria-disabled={busy} onClick={download}>{busy ? 'Preparing…' : 'Download my data'}</button>
      <Notice note={note} />
    </section>
  );
}

function DeleteAccount({ onDone }: { onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);
  // Opening the form removes its button and Cancel removes the form, so focus moves to the
  // password field on open and back to "Delete my account…" on Cancel, never to the page body.
  const opener = useRef<HTMLButtonElement>(null);
  const reopenFocus = useRef(false);
  useEffect(() => {
    if (!open && reopenFocus.current) { reopenFocus.current = false; opener.current?.focus(); }
  }, [open]);
  function cancel() { reopenFocus.current = true; setOpen(false); setNote(null); }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setBusy(true); setNote(null);
    try {
      await api('/api/v1/me/delete', { method: 'POST', body: { password, confirm: confirmText } });
      onDone();
    } catch (err) {
      setNote({ ok: false, text: errorText(err, 'Could not delete the account.') });
      setBusy(false);
    }
  }
  return (
    <section className={`${card} border-red-200`}>
      <h2 className="font-semibold text-red-800">Delete account</h2>
      <p className="text-sm text-gray-600 mt-1">Permanently removes your account, your workspace, imported reviews, replies and the stored connection to your store. This cannot be undone, and it does not refund a plan already paid for. Export your data first if you want a copy.</p>
      {!open ? <button ref={opener} className={`${btn} mt-3 text-red-700 border-red-200`} onClick={() => setOpen(true)}>Delete my account…</button> : (
        <form onSubmit={submit} className="mt-3 grid gap-3 sm:max-w-sm">
          <div>
            <label htmlFor="del-pw" className="block text-xs font-medium text-gray-700 mb-1">Your password</label>
            <input id="del-pw" autoFocus type="password" autoComplete="current-password" required className={input} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div>
            <label htmlFor="del-ok" className="block text-xs font-medium text-gray-700 mb-1">Type DELETE to confirm</label>
            <input id="del-ok" required className={input} value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 rounded-lg bg-red-700 text-white text-sm disabled:opacity-50 aria-disabled:opacity-50" disabled={confirmText !== 'DELETE'} aria-disabled={busy}>{busy ? 'Deleting…' : 'Delete permanently'}</button>
            <button type="button" className={btn} onClick={cancel}>Cancel</button>
          </div>
          <Notice note={note} />
        </form>
      )}
    </section>
  );
}
