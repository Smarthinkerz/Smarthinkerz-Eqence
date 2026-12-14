// Comments and messages from channels that are not connected directly yet. The merchant
// pastes what a customer wrote on Instagram, Facebook, TikTok or WhatsApp; Eqence reads
// it (sentiment, intent, buying score), drafts a reply, and the merchant sends that reply
// on the platform. Everything shown here is the workspace's own data.
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, type InteractionRow } from '../../lib/api';
import { errorText } from '../../lib/errors';
import { latestRequest } from '../../lib/latest';
import { clearSent } from '../../lib/keepTyped';
import LoadError from '../../components/LoadError';
import AppShell from './AppShell';
import { ReviewCard, sourceLabel } from './Inbox';
import LiveNote from '../../components/LiveNote';

const input = 'w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-[#C41E3A] focus:ring-2 focus:ring-[#C41E3A]/20 outline-none text-sm';
const PLATFORMS = ['instagram', 'facebook', 'tiktok', 'whatsapp', 'manual'];
interface Stats { total: number; replied: number; pending: number; hot: number }

export default function Comments() {
  return <AppShell>{() => <Body />}</AppShell>;
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return <div className="bg-white rounded-xl border border-gray-200 p-4"><div className="text-2xl font-bold text-gray-900">{value}</div><div className="text-xs text-gray-500">{label}</div></div>;
}

function Body() {
  const [rows, setRows] = useState<InteractionRow[] | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [usage, setUsage] = useState<{ limit: number; used: number } | null>(null);
  const [platform, setPlatform] = useState('');
  const [form, setForm] = useState({ platform: 'instagram', channelType: 'comment', authorName: '', body: '' });
  // The form stays editable while Add runs; formNow is what is on screen when the answer arrives.
  const formNow = useRef(form);
  formNow.current = form;
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  // Set when loading fails; the page then says so instead of showing an empty list and zero counts.
  const [loadError, setLoadError] = useState<string | null>(null);

  // The 3 second refresh, the reload after Add and the reload after a card action can overlap.
  // Only the newest answer is shown: an older one would drop a comment that was just added
  // (and then the refresh stops, since no entry looks unread any more).
  const latest = useRef(latestRequest()).current;
  const load = useCallback(async () => {
    const t = latest.start();
    try {
      const [r, s, u] = await Promise.all([
        api<{ interactions: InteractionRow[] }>('/api/v1/interactions?channel=social'),
        api<Stats>('/api/v1/comments/stats'),
        api<{ aiActions: { limit: number; used: number } }>('/api/v1/usage'),
      ]);
      if (!latest.isLatest(t)) return;
      setRows(r.interactions); setStats(s); setUsage(u.aiActions); setLoadError(null);
    } catch (err) {
      if (latest.isLatest(t)) throw err;
    }
  }, [latest]);
  const refresh = useCallback(() => load().catch((err) => setLoadError(errorText(err, 'Could not load your comments and messages.'))), [load]);
  useEffect(() => { refresh(); }, [refresh]);
  // A new entry is read by the AI in the background; refresh until its labels arrive.
  useEffect(() => {
    if (!rows?.some((r) => r.status === 'new')) return;
    const t = setTimeout(refresh, 3000);
    return () => clearTimeout(t);
  }, [rows, refresh]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setBusy(true); setNote(null);
    const sent = form;
    try {
      await api('/api/v1/comments', { method: 'POST', body: sent });
      // Empty only the fields still holding what was sent: text typed during Add is the next
      // entry and stays, and a platform or type picked meanwhile is not put back.
      const r = clearSent(formNow.current, sent, ['authorName', 'body']);
      formNow.current = r.value;
      setForm(r.value);
      setNote({ ok: true, text: r.kept ? 'Added. Eqence is reading it now. The text typed during Add is not added yet.' : 'Added. Eqence is reading it now.' });
    } catch (err) { setNote({ ok: false, text: errorText(err, 'Could not add it.') }); } finally { setBusy(false); }
    // Reloading is separate: a failed reload must not report the comment as not added.
    await refresh();
  }

  const shown = (rows ?? []).filter((r) => !platform || r.source === platform);
  const canDraft = !!usage && (usage.limit === -1 || usage.used < usage.limit);
  return (
    <div className="space-y-5">
      <h1 className="sr-only">Comments and messages</h1>
      {loadError && <LoadError message={loadError} onRetry={() => { setLoadError(null); refresh(); }} />}
      {stats && (
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          <Stat label="Comments and messages" value={stats.total} />
          <Stat label="Replied" value={stats.replied} />
          <Stat label="Waiting for a reply" value={stats.pending} />
          <Stat label="Strong buying intent" value={stats.hot} />
        </div>
      )}

      <section className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-lg font-bold text-gray-900">Add a comment or message</h2>
        <p className="text-sm text-gray-600 mt-1">
          Paste what a customer wrote on Instagram, Facebook, TikTok or WhatsApp. Eqence reads it, scores the buying intent and drafts a reply for you to send there.
          Direct connection to Instagram and Facebook is coming soon; until then entries are added by hand.
        </p>
        <form onSubmit={add} className="mt-4 grid gap-3 sm:grid-cols-[10rem_9rem_1fr]">
          <label className="text-xs font-medium text-gray-700">Where
            <select className={`${input} mt-1`} value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
              {PLATFORMS.map((p) => <option key={p} value={p}>{sourceLabel[p]}</option>)}
            </select>
          </label>
          <label className="text-xs font-medium text-gray-700">Type
            <select className={`${input} mt-1`} value={form.channelType} onChange={(e) => setForm({ ...form, channelType: e.target.value })}>
              <option value="comment">Public comment</option>
              <option value="dm">Private message</option>
            </select>
          </label>
          <label className="text-xs font-medium text-gray-700">Customer name or handle
            <input className={`${input} mt-1`} required maxLength={80} placeholder="@sarah_m" value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} />
          </label>
          <label className="text-xs font-medium text-gray-700 sm:col-span-3">What they wrote
            <textarea dir="auto" className={`${input} mt-1`} rows={3} required maxLength={2000} placeholder="How much is this? Can you deliver to Sohar?" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          </label>
          <div className="sm:col-span-3 flex flex-wrap items-center gap-3">
            <button className="btn-primary text-sm px-4 py-2 aria-disabled:opacity-60" aria-disabled={busy}>{busy ? 'Adding…' : 'Add'}</button>
            <LiveNote note={note} inline className="text-sm" />
          </div>
        </form>
      </section>

      <div className="flex flex-wrap items-center gap-1">
        {['', ...PLATFORMS].map((p) => (
          <button key={p} onClick={() => setPlatform(p)} aria-pressed={platform === p}
            className={`px-3 py-1 rounded-full text-xs ${platform === p ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 text-gray-700'}`}>{p ? sourceLabel[p] : 'All platforms'}</button>
        ))}
      </div>

      {rows === null ? (loadError ? null : <p className="text-gray-500">Loading…</p>)
        : shown.length === 0 ? <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-600">No comments or messages yet. Add the first one above.</div>
          : shown.map((r) => <ReviewCard key={r.id} row={r} onChange={refresh} canDraft={canDraft} />)}
    </div>
  );
}
