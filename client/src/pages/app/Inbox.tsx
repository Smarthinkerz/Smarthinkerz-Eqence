// Unified inbox: every review, comment and message with its sentiment, and the reply
// workflow (draft with AI, edit, approve and post, or reject). Items added by hand cannot
// be posted by Eqence, so approving one copies the reply for the merchant to paste.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { api, type InteractionRow, type ReplyRow } from '../../lib/api';
import { errorText } from '../../lib/errors';
import { latestRequest } from '../../lib/latest';
import { failedReplyNotice } from '../../lib/replyStatus';
import { focusFirst, focusLost } from '../../lib/focus';
import LoadError from '../../components/LoadError';
import { LiveText } from '../../components/LiveNote';
import AppShell from './AppShell';

const sentimentStyle: Record<string, string> = {
  negative: 'bg-red-50 text-red-700 border-red-200',
  mixed: 'bg-amber-50 text-amber-800 border-amber-200',
  neutral: 'bg-gray-50 text-gray-700 border-gray-200',
  positive: 'bg-green-50 text-green-700 border-green-200',
};

export const sourceLabel: Record<string, string> = {
  judgeme: 'Judge.me', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', whatsapp: 'WhatsApp', manual: 'Other',
};
export const channelLabel: Record<string, string> = { review: 'review', comment: 'comment', dm: 'message' };

const channels = [
  { key: '', label: 'All channels' },
  { key: 'review', label: 'Reviews' },
  { key: 'comment', label: 'Comments' },
  { key: 'dm', label: 'Messages' },
];

const filters = [
  { key: '', label: 'All' },
  { key: 'triaged', label: 'Needs reply' },
  { key: 'responded', label: 'Replied' },
  { key: 'new', label: 'Not analyzed yet' },
];

export default function Inbox() {
  return <AppShell>{() => <InboxBody />}</AppShell>;
}

function InboxBody() {
  const [filter, setFilter] = useState('');
  const [channel, setChannel] = useState('');
  const [rows, setRows] = useState<InteractionRow[] | null>(null);
  const [usage, setUsage] = useState<{ limit: number; used: number } | null>(null);
  // Set when loading fails; the page then says so instead of staying on "Loading" or showing old rows as current.
  const [loadError, setLoadError] = useState<string | null>(null);

  // Filters change faster than the API answers: only the newest answer is shown.
  const latest = useRef(latestRequest()).current;
  const load = useCallback(async () => {
    const t = latest.start();
    const q = `?status=${filter}&channel=${channel}`;
    try {
      const [r, u] = await Promise.all([
        api<{ interactions: InteractionRow[] }>(`/api/v1/interactions${q}`),
        api<{ aiActions: { limit: number; used: number } }>('/api/v1/usage'),
      ]);
      if (!latest.isLatest(t)) return;
      setRows(r.interactions);
      setUsage(u.aiActions);
      setLoadError(null);
    } catch (err) {
      if (latest.isLatest(t)) throw err;
    }
  }, [filter, channel, latest]);
  const refresh = useCallback(() => load().catch((err) => setLoadError(errorText(err, 'Could not load your inbox.'))), [load]);

  useEffect(() => { refresh(); }, [refresh]);
  // Replies are posted by the worker; refresh while any is on its way.
  useEffect(() => {
    if (!rows?.some((r) => r.responses.some((x) => x.status === 'approved'))) return;
    const t = setTimeout(refresh, 4000);
    return () => clearTimeout(t);
  }, [rows, refresh]);

  return (
    <div className="space-y-4">
      <h1 className="sr-only">Inbox</h1>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 flex-wrap">
          {filters.map((f) => (
            <button key={f.key} onClick={() => setFilter(f.key)} aria-pressed={filter === f.key}
              className={`px-3 py-1.5 rounded-md text-sm ${filter === f.key ? 'bg-[#C41E3A] text-white' : 'bg-white border border-gray-200 text-gray-700'}`}>
              {f.label}
            </button>
          ))}
        </div>
        {usage && (
          <div className="text-sm text-gray-600">
            AI replies this month: <b>{usage.used}</b>{usage.limit === -1 ? ' (unlimited)' : ` of ${usage.limit}`}
          </div>
        )}
      </div>
      <div role="group" aria-label="Channel" className="flex gap-1 flex-wrap">
        {channels.map((f) => (
          <button key={f.key} onClick={() => setChannel(f.key)} aria-pressed={channel === f.key}
            className={`px-3 py-1 rounded-full text-xs ${channel === f.key ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 text-gray-700'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {loadError && <LoadError message={loadError} onRetry={() => { setLoadError(null); refresh(); }} />}
      {rows === null ? (loadError ? null : <p className="text-gray-500">Loading…</p>)
        : rows.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-600">
            {filter || channel ? 'Nothing matches these filters.' : <>Nothing here yet. <Link href="/app/connections" className="text-[#C41E3A] hover:underline">Connect your Judge.me store</Link> to import reviews, or <Link href="/app/comments" className="text-[#C41E3A] hover:underline">add a comment by hand</Link>.</>}
          </div>
        ) : rows.map((r) => <ReviewCard key={r.id} row={r} onChange={refresh} canDraft={!!usage && (usage.limit === -1 || usage.used < usage.limit)} />)}
    </div>
  );
}

type CardAction = 'approve' | 'discard' | 'draft' | 'remove';

export function ReviewCard({ row, onChange, canDraft }: { row: InteractionRow; onChange: () => unknown; canDraft: boolean }) {
  const open = row.responses.find((x) => ['draft', 'pending_approval', 'failed'].includes(x.status));
  const sent = row.responses.find((x) => x.status === 'published' || x.status === 'approved');
  const [text, setText] = useState(open?.body ?? '');
  // Which card request is running, so only the pressed button says so ("Posting…" and so on).
  const [pending, setPending] = useState<CardAction | null>(null);
  const busy = pending !== null;
  const [error, setError] = useState('');
  const rtl = row.language === 'ar';
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => { setText(open?.body ?? ''); }, [open?.id, open?.body]);

  // Busy buttons use aria-disabled, not disabled: a focused button that turns disabled drops
  // keyboard focus to the page body (Chromium). So presses while busy are ignored here.
  async function run(action: CardAction, fn: () => Promise<unknown>) {
    if (busy) return;
    setPending(action); setError('');
    try { await fn(); }
    catch (err) { setError(errorText(err, 'Something went wrong.')); setPending(null); return; }
    // The refresh below replaces the pressed button (Approve, Discard and Draft swap the
    // controls), so keep keyboard focus on this card instead of losing it to the page.
    cardRef.current?.focus();
    // The card stays busy until the refresh lands: until then it still shows the old
    // buttons, and a second press would draft again (another billable AI reply) or try to
    // approve a reply that is already on its way. The page's refresh reports its own failure.
    try { await onChange(); }
    finally { setPending(null); }
    // The refresh can drop the card (a filter no longer matches it): go to the main region.
    if (focusLost()) focusFirst(cardRef.current);
  }

  const approve = (reply: ReplyRow) => run('approve', async () => {
    // Added by hand: the merchant sends it on the platform, so put the text on the clipboard first.
    if (row.manual) await navigator.clipboard?.writeText(text.trim()).catch(() => {});
    if (text.trim() !== reply.body) await api(`/api/v1/responses/${reply.id}`, { method: 'PATCH', body: { body: text } });
    await api(`/api/v1/responses/${reply.id}/approve`, { method: 'POST', body: {} });
  });

  return (
    <article ref={cardRef} tabIndex={-1} aria-labelledby={`card-${row.id}`} className="bg-white rounded-xl border border-gray-200 p-5 wrap-anywhere outline-none focus-visible:ring-2 focus-visible:ring-[#C41E3A]/40">
      <div id={`card-${row.id}`} className="flex flex-wrap items-center gap-2 text-sm">
        {row.rating != null && <span aria-label={`${row.rating} out of 5 stars`} className="text-amber-500">{'★'.repeat(row.rating)}<span className="text-gray-300">{'★'.repeat(5 - row.rating)}</span></span>}
        {row.sentiment && <span className={`px-2 py-0.5 rounded border text-xs ${sentimentStyle[row.sentiment]}`}>{row.sentiment}</span>}
        {row.leadScore != null && row.leadScore >= 40 && <span className={`px-2 py-0.5 rounded border text-xs ${row.leadScore >= 70 ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-sky-50 text-sky-800 border-sky-200'}`} title="How strongly this customer shows intent to buy">buying intent {row.leadScore}</span>}
        <span className="text-gray-500">
          {row.authorName && (row.authorId ? <Link href={`/app/customers?c=${row.authorId}`} className="font-medium text-gray-800 hover:text-[#C41E3A]">{row.authorName}</Link> : <span className="font-medium text-gray-800">{row.authorName}</span>)}
          {row.authorName ? ' · ' : ''}{sourceLabel[row.source] ?? row.source} {channelLabel[row.channelType] ?? row.channelType}{row.manual ? ' · added by hand' : ''}
        </span>
        {row.subject && <span className="text-gray-500">on {row.subject}</span>}
        <span className="text-gray-500 ms-auto">{new Date(row.postedAt).toLocaleDateString()}</span>
      </div>
      {row.title && <h2 className="mt-2 font-semibold text-gray-900" dir="auto">{row.title}</h2>}
      <p className="mt-1 text-gray-800 whitespace-pre-line" dir="auto">{row.body || <i className="text-gray-500">No text, rating only.</i>}</p>

      {sent && (
        <div className="mt-4 rounded-lg bg-gray-50 border border-gray-200 p-3 text-sm">
          <div className="text-xs text-gray-500 mb-1">{sent.status === 'published' ? `${row.manual ? 'Marked as replied' : 'Replied'} ${sent.publishedAt ? new Date(sent.publishedAt).toLocaleString() : ''}` : 'Posting reply…'}</div>
          <p dir="auto" className="whitespace-pre-line">{sent.body}</p>
        </div>
      )}

      <LiveText text={error} className="mt-3 p-2 rounded bg-red-50 text-red-700 text-sm border border-red-200" />
      <LiveText text={open?.status === 'failed' && failedReplyNotice(open.error)} className="mt-3 p-2 rounded bg-red-50 text-red-700 text-sm border border-red-200" />

      {!sent && (open ? (
        <div className="mt-4 space-y-2">
          <label className="text-xs font-medium text-gray-600" htmlFor={`reply-${row.id}`}>Your reply ({open.generatedBy === 'ai' ? 'AI draft' : 'edited'}; {row.manual ? `Eqence cannot post to ${sourceLabel[row.source] ?? 'this channel'} yet, so the reply is copied for you to paste there` : 'nothing is posted until you approve'})</label>
          <textarea id={`reply-${row.id}`} dir={rtl ? 'rtl' : 'auto'} rows={4} maxLength={5000} value={text} onChange={(e) => setText(e.target.value)}
            className="w-full rounded-lg border border-gray-200 p-3 text-sm focus:border-[#C41E3A] focus:ring-2 focus:ring-[#C41E3A]/20 outline-none" />
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary text-sm px-4 py-2 disabled:opacity-60 aria-disabled:opacity-60" disabled={!text.trim()} aria-disabled={busy} onClick={() => approve(open)}>
              {pending === 'approve' ? (row.manual ? 'Copying…' : 'Posting…') : row.manual ? 'Copy and mark as replied' : 'Approve and post'}
            </button>
            <button className="px-4 py-2 text-sm rounded-lg border border-gray-200 aria-disabled:opacity-60" aria-disabled={busy}
              onClick={() => run('discard', () => api(`/api/v1/responses/${open.id}/reject`, { method: 'POST', body: {} }))}>{pending === 'discard' ? 'Discarding…' : 'Discard'}</button>
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <button className="px-4 py-2 text-sm rounded-lg border border-[#C41E3A] text-[#C41E3A] hover:bg-red-50 disabled:opacity-60 aria-disabled:opacity-60"
            disabled={!canDraft} aria-disabled={busy} title={canDraft ? '' : 'No AI replies available: choose or upgrade a plan under Billing'}
            onClick={() => run('draft', () => api(`/api/v1/interactions/${row.id}/draft`, { method: 'POST', body: {} }))}>
            {pending === 'draft' ? 'Drafting…' : 'Draft a reply'}
          </button>
          {row.manual && (
            <button className="ms-2 px-3 py-2 text-sm text-gray-500 hover:text-red-700 aria-disabled:opacity-60" aria-disabled={busy}
              onClick={() => !busy && confirm('Remove this entry?') && run('remove', () => api(`/api/v1/comments/${row.id}`, { method: 'DELETE' }))}>{pending === 'remove' ? 'Removing…' : 'Remove'}</button>
          )}
        </div>
      ))}
    </article>
  );
}
