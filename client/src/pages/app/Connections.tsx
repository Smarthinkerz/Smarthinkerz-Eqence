import { useEffect, useRef, useState } from 'react';
import { api, type ConnectionRow } from '../../lib/api';
import { errorText } from '../../lib/errors';
import AppShell from './AppShell';
import LiveNote from '../../components/LiveNote';
import LoadError from '../../components/LoadError';
import { connectionStatusText } from '../../lib/connectionStatus';
import { focusFirst } from '../../lib/focus';

const inputClass = 'w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-[#C41E3A] focus:ring-2 focus:ring-[#C41E3A]/20 outline-none text-sm';

export default function Connections() {
  return <AppShell>{() => <ConnectionsBody />}</AppShell>;
}

function ConnectionsBody() {
  // null until the list has loaded, so a failed load is never shown as "Nothing connected yet".
  const [rows, setRows] = useState<ConnectionRow[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [shopDomain, setShopDomain] = useState('');
  const [apiToken, setApiToken] = useState('');
  const [busy, setBusy] = useState(false);
  // The store row whose Sync now or Disconnect request is running; a second press is ignored.
  const [rowBusy, setRowBusy] = useState<{ id: string; action: 'sync' | 'disconnect' } | null>(null);
  const [message, setMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const listHeading = useRef<HTMLHeadingElement>(null);

  const load = () => api<{ connections: ConnectionRow[] }>('/api/v1/connections').then((r) => { setRows(r.connections); setLoadError(null); });
  const firstLoad = () => {
    setLoadError(null);
    load().catch((err) => setLoadError(errorText(err, 'Could not load your connected stores.')));
  };
  useEffect(firstLoad, []);

  async function syncNow(id: string) {
    if (rowBusy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setRowBusy({ id, action: 'sync' }); setMessage(null);
    try {
      await api(`/api/v1/connections/${id}/sync`, { method: 'POST', body: {} });
      setMessage({ kind: 'ok', text: 'Sync queued.' });
    } catch (err) { setMessage({ kind: 'err', text: errorText(err, 'Could not queue a sync.') }); } finally { setRowBusy(null); }
  }

  async function disconnect(id: string) {
    if (rowBusy) return;
    if (!confirm('Disconnect this store? Eqence stops reading its reviews.')) return;
    setRowBusy({ id, action: 'disconnect' }); setMessage(null);
    try {
      await api(`/api/v1/connections/${id}`, { method: 'DELETE' });
      setMessage({ kind: 'ok', text: 'Store disconnected. Eqence no longer reads its reviews.' });
      // The row's buttons are gone now; keep keyboard focus on that row (or the list heading).
      await load().catch(() => {});
      focusFirst(document.getElementById(`conn-${id}`), listHeading.current);
    } catch (err) { setMessage({ kind: 'err', text: errorText(err, 'Could not disconnect this store.') }); } finally { setRowBusy(null); }
  }

  async function connect(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setBusy(true); setMessage(null);
    try {
      await api('/api/v1/connections/judgeme', { method: 'POST', body: { shopDomain, apiToken } });
      setApiToken('');
      setMessage({ kind: 'ok', text: 'Connected. Your reviews are being imported now.' });
      await load().catch(() => setMessage({ kind: 'ok', text: 'Connected. Your reviews are being imported now. Reload the page to see the store in the list.' }));
    } catch (err) {
      setMessage({ kind: 'err', text: errorText(err, 'Could not connect.') });
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-xl border border-gray-200 p-5">
        <h1 className="text-lg font-bold text-gray-900">Connect your Judge.me reviews</h1>
        <p className="text-sm text-gray-600 mt-1">
          In Judge.me (Shopify admin → Apps → Judge.me), open <b>Settings → Integrations</b> and click <b>View API tokens</b>. Copy the <b>Private API Token</b> (not the public one) and your <b>shop domain</b> (yourstore.myshopify.com) and paste them here. The token is stored encrypted and is only used to read your reviews and post the replies you approve.
        </p>
        <LiveNote note={message && { ok: message.kind !== 'err', text: message.text }} className="mt-4 p-3 rounded-lg text-sm border"
          okClass="bg-green-50 text-green-800 border-green-200" errClass="bg-red-50 text-red-700 border-red-200" />
        <form onSubmit={connect} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label htmlFor="shop" className="block text-xs font-medium text-gray-700 mb-1">Store domain</label>
            <input id="shop" className={inputClass} placeholder="yourstore.myshopify.com" required value={shopDomain} onChange={(e) => setShopDomain(e.target.value)} />
          </div>
          <div>
            <label htmlFor="tok" className="block text-xs font-medium text-gray-700 mb-1">Judge.me private API token</label>
            <input id="tok" type="password" autoComplete="off" className={inputClass} required value={apiToken} onChange={(e) => setApiToken(e.target.value)} />
          </div>
          <button className="btn-primary text-sm px-4 py-2 aria-disabled:opacity-60" aria-disabled={busy}>{busy ? 'Checking…' : 'Connect'}</button>
        </form>
      </section>

      <section className="bg-white rounded-xl border border-gray-200">
        <h2 ref={listHeading} tabIndex={-1} className="mx-5 mt-4 font-semibold text-gray-900 outline-none rounded focus-visible:ring-2 focus-visible:ring-[#C41E3A]/40">Connected sources</h2>
        {rows === null ? (
          loadError
            ? <div className="mx-5 my-4"><LoadError message={loadError} onRetry={firstLoad} /></div>
            : <p className="px-5 py-4 text-sm text-gray-500">Loading…</p>
        ) : rows.length === 0 ? <p className="px-5 py-4 text-sm text-gray-500">Nothing connected yet.</p> : (
          <ul className="divide-y divide-gray-100">
            {rows.map((c) => {
              const syncText = rowBusy?.id === c.id && rowBusy.action === 'sync' ? 'Syncing…' : 'Sync now';
              const disconnectText = rowBusy?.id === c.id && rowBusy.action === 'disconnect' ? 'Disconnecting…' : 'Disconnect';
              return (
              <li key={c.id} id={`conn-${c.id}`} tabIndex={-1} className="px-5 py-3 flex flex-wrap items-center gap-3 justify-between text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C41E3A]/40">
                <div>
                  <div className="font-medium text-gray-900">Judge.me · {c.externalAccount}</div>
                  <div className="text-gray-500">
                    {connectionStatusText(c.status, c.error)}
                    {c.lastSyncAt && ` · last synced ${new Date(c.lastSyncAt).toLocaleString()}`}
                  </div>
                </div>
                {c.status !== 'revoked' && (
                  <div className="flex gap-2">
                    <button type="button" aria-label={`${syncText}, ${c.externalAccount}`} className="px-3 py-1.5 rounded-md border border-gray-200 hover:border-gray-300 aria-disabled:opacity-60"
                      aria-disabled={!!rowBusy} onClick={() => syncNow(c.id)}>{syncText}</button>
                    <button type="button" aria-label={`${disconnectText} ${c.externalAccount}`} className="px-3 py-1.5 rounded-md border border-red-200 text-red-700 hover:bg-red-50 aria-disabled:opacity-60"
                      aria-disabled={!!rowBusy} onClick={() => disconnect(c.id)}>{disconnectText}</button>
                  </div>
                )}
              </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
