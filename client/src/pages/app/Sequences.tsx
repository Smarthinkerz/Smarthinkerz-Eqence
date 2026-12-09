// Auto-DM sequence builder, carried over from Comment to Customer: a trigger (buying
// intent and keywords) and up to ten timed messages. Sequences are saved and ready;
// they start sending once a messaging channel (Instagram or Facebook) is connected.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { api } from '../../lib/api';
import { errorText } from '../../lib/errors';
import { afterSequenceSave, delayLabel } from '../../lib/sequences';
import { focusFirst } from '../../lib/focus';
import LoadError from '../../components/LoadError';
import AppShell from './AppShell';
import LiveNote from '../../components/LiveNote';

interface Step { delayMinutes: number; body: string }
interface Sequence { id: string; name: string; triggerIntent: number; triggerKeywords: string; steps: Step[]; isActive: boolean; updatedAt: string }
interface Listing { sequences: Sequence[]; allowed: boolean; minPlan: string | null; maxSteps: number; maxSequences: number; sending: boolean }
type Draft = Omit<Sequence, 'id' | 'updatedAt'> & { id?: string };

const input = 'w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-[#C41E3A] focus:ring-2 focus:ring-[#C41E3A]/20 outline-none text-sm';
const btn = 'px-3 py-1.5 rounded-md border border-gray-200 text-sm hover:border-gray-300 disabled:opacity-50';
const blank = (): Draft => ({ name: '', triggerIntent: 70, triggerKeywords: '', steps: [{ delayMinutes: 0, body: '' }], isActive: true });

export default function Sequences() {
  return <AppShell>{() => <Body />}</AppShell>;
}

function Body() {
  const [data, setData] = useState<Listing | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  // The draft on screen now, read when a save returns (the closure still holds the one sent).
  const draftNow = useRef<Draft | null>(null);
  draftNow.current = draft;
  const [busy, setBusy] = useState(false);
  // The sequence being deleted (null when none): its Delete button says so and every other
  // Delete is aria-disabled until the list reloads.
  const [deleting, setDeleting] = useState<string | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  // Keyboard focus: the form heading when the form opens, the button that opened it (or the
  // page heading) when it closes, and the message before a removed one.
  const formHeading = useRef<HTMLHeadingElement>(null);
  const pageHeading = useRef<HTMLHeadingElement>(null);
  const newButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [focusTarget, setFocusTarget] = useState<{ kind: 'form' } | { kind: 'closed' } | { kind: 'step'; index: number } | null>(null);
  useEffect(() => {
    if (!focusTarget) return;
    if (focusTarget.kind === 'form') focusFirst(formHeading.current);
    else if (focusTarget.kind === 'closed') focusFirst(opener.current, newButton.current, pageHeading.current);
    else focusFirst(document.getElementById(`sq-step-${focusTarget.index}`));
    setFocusTarget(null);
  }, [focusTarget]);
  const openDraft = (d: Draft) => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setDraft(d); setNote(null); setFocusTarget({ kind: 'form' });
  };
  const closeDraft = () => { setDraft(null); setFocusTarget({ kind: 'closed' }); };
  const load = () => api<Listing>('/api/v1/sequences').then((d) => { setData(d); setLoadError(null); });
  const firstLoad = () => {
    setLoadError(null);
    load().catch((err) => setLoadError(errorText(err, 'Could not load your sequences.')));
  };
  useEffect(firstLoad, []);
  // After a change: the list stays on screen and a failed refresh says so separately.
  const reload = () => { load().catch((err) => setLoadError(`Your change was saved, but the list could not be refreshed. ${errorText(err, '')}`.trim())); };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    if (busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setBusy(true); setNote(null);
    const sent = draft;
    try {
      const { id, ...body } = sent;
      const res = await api<{ sequence?: { id: string } }>(id ? `/api/v1/sequences/${id}` : '/api/v1/sequences', { method: id ? 'PUT' : 'POST', body });
      // Text typed while the save ran must not be thrown away by closing the form.
      const next = afterSequenceSave(draftNow.current, sent, res?.sequence?.id ?? id);
      if (next.close) {
        closeDraft();
        setNote({ ok: true, text: 'Sequence saved.' });
      } else {
        if (next.draft) setDraft(next.draft);
        setNote({ ok: true, text: next.draft ? 'Sequence saved. Changes made during the save are not saved yet.' : 'Sequence saved.' });
      }
    } catch (err) { setNote({ ok: false, text: errorText(err, 'Could not save.') }); return; } finally { setBusy(false); }
    // Outside the try: a failed reload must not read as a failed save.
    reload();
  }

  async function remove(s: Sequence) {
    if (deleting || busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    if (!confirm(`Delete the sequence "${s.name}"?`)) return;
    setDeleting(s.id); setNote(null);
    try { await api(`/api/v1/sequences/${s.id}`, { method: 'DELETE' }); }
    catch (err) { setNote({ ok: false, text: errorText(err, 'Could not delete.') }); setDeleting(null); return; }
    setNote({ ok: true, text: 'Sequence deleted.' });
    // Its Delete button is gone once the list reloads, so focus moves on then.
    await load().catch((err) => setLoadError(`Your change was saved, but the list could not be refreshed. ${errorText(err, '')}`.trim()));
    setDeleting(null);
    opener.current = null;
    setFocusTarget({ kind: 'closed' });
  }

  const atMax = !!draft && !!data && draft.steps.length >= data.maxSteps;
  const addStep = () => {
    if (!draft || atMax) return;
    setDraft({ ...draft, steps: [...draft.steps, { delayMinutes: 60, body: '' }] });
    setFocusTarget({ kind: 'step', index: draft.steps.length });
  };
  const setStep = (i: number, patch: Partial<Step>) => draft && setDraft({ ...draft, steps: draft.steps.map((s, j) => (j === i ? { ...s, ...patch } : s)) });

  if (!data) {
    return loadError
      ? <div className="max-w-3xl"><LoadError message={loadError} onRetry={firstLoad} /></div>
      : <p className="text-gray-500">Loading…</p>;
  }
  return (
    <div className="space-y-5 max-w-3xl">
      {loadError && <LoadError message={loadError} onRetry={firstLoad} />}
      <section className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 ref={pageHeading} tabIndex={-1} className="text-lg font-bold text-gray-900 outline-none rounded focus-visible:ring-2 focus-visible:ring-[#C41E3A]/40">Auto DM sequences</h1>
          {data.allowed && !draft && data.sequences.length < data.maxSequences && <button ref={newButton} className="btn-primary text-sm px-4 py-2" onClick={() => openDraft(blank())}>New sequence</button>}
        </div>
        <p className="text-sm text-gray-600 mt-1">Plan a series of private messages for customers who show buying intent: when it starts, and what is sent after each delay.</p>
        {!data.sending && (
          <p className="mt-3 rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">
            <b>Not sending yet.</b> Sequences you build here are saved, but no message is sent until a messaging channel (Instagram or Facebook) is connected to Eqence. That connection is coming soon; today Eqence works with Judge.me product reviews.
          </p>
        )}
        {!data.allowed && (
          <p className="mt-3 rounded-lg bg-gray-50 border border-gray-200 p-3 text-sm text-gray-700">
            Auto DM sequences are included from the <b>{data.minPlan ?? 'next'}</b> plan up. <Link href="/app/billing" className="text-[#C41E3A] underline">See plans</Link>
          </p>
        )}
        <LiveNote note={note} className="mt-3 p-3 rounded-lg text-sm" />
      </section>

      {draft && (
        <form onSubmit={save} className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 ref={formHeading} tabIndex={-1} className="font-semibold text-gray-900 outline-none rounded focus-visible:ring-2 focus-visible:ring-[#C41E3A]/40">{draft.id ? 'Edit sequence' : 'New sequence'}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="sq-name" className="block text-xs font-medium text-gray-700 mb-1">Name</label>
              <input id="sq-name" className={input} required maxLength={120} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </div>
            <div>
              <label htmlFor="sq-intent" className="block text-xs font-medium text-gray-700 mb-1">Start when buying intent is at least: {draft.triggerIntent} / 100</label>
              <input id="sq-intent" type="range" min={0} max={100} className="w-full" value={draft.triggerIntent} onChange={(e) => setDraft({ ...draft, triggerIntent: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <label htmlFor="sq-kw" className="block text-xs font-medium text-gray-700 mb-1">Keywords that also start it (optional, comma separated)</label>
            <input id="sq-kw" className={input} maxLength={500} placeholder="price, how much, بكم" value={draft.triggerKeywords} onChange={(e) => setDraft({ ...draft, triggerKeywords: e.target.value })} />
          </div>
          <ol className="space-y-3">
            {draft.steps.map((s, i) => (
              <li key={i} className="rounded-lg border border-gray-200 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
                  <span className="font-medium text-gray-900">Message {i + 1}</span>
                  <label className="flex items-center gap-2">Wait
                    <input type="number" min={0} max={43200} className="w-24 px-2 py-1 rounded border border-gray-200" value={s.delayMinutes}
                      onChange={(e) => setStep(i, { delayMinutes: Math.max(0, Math.min(43200, Math.floor(Number(e.target.value) || 0))) })} />
                    minutes <span className="text-gray-500">({delayLabel(s.delayMinutes)})</span>
                  </label>
                  {draft.steps.length > 1 && <button type="button" aria-label={`Remove message ${i + 1}`} className="text-red-700 hover:underline" onClick={() => { setDraft({ ...draft, steps: draft.steps.filter((_, j) => j !== i) }); setFocusTarget({ kind: 'step', index: Math.max(0, i - 1) }); }}>Remove</button>}
                </div>
                <textarea id={`sq-step-${i}`} aria-label={`Message ${i + 1} text`} dir="auto" rows={3} required maxLength={1000} className={`${input} mt-2`} placeholder="What should this message say?" value={s.body} onChange={(e) => setStep(i, { body: e.target.value })} />
                <div className="text-right text-[11px] text-gray-500">{s.body.length} / 1000</div>
              </li>
            ))}
          </ol>
          {atMax && <p id="sq-max" className="text-xs text-gray-600">A sequence can have up to {data.maxSteps} messages.</p>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <button type="button" className={`${btn} aria-disabled:opacity-60`} aria-disabled={atMax} aria-describedby={atMax ? 'sq-max' : undefined} onClick={addStep}>Add message</button>
              <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={draft.isActive} onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })} /> Active</label>
            </div>
            <div className="flex gap-2">
              <button type="button" className={btn} onClick={closeDraft}>Cancel</button>
              <button className="btn-primary text-sm px-4 py-2 aria-disabled:opacity-60" aria-disabled={busy}>{busy ? 'Saving…' : 'Save sequence'}</button>
            </div>
          </div>
        </form>
      )}

      <section className="bg-white rounded-xl border border-gray-200">
        <h2 className="px-5 pt-4 font-semibold text-gray-900">Your sequences <span className="text-sm font-normal text-gray-500">({data.sequences.length} of {data.maxSequences})</span></h2>
        {data.sequences.length === 0 ? <p className="px-5 py-4 text-sm text-gray-500">No sequences yet.</p> : (
          <ul className="divide-y divide-gray-100">
            {data.sequences.map((s) => (
              <li key={s.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <div className="font-medium text-gray-900">{s.name} {!s.isActive && <span className="ms-1 rounded bg-gray-100 px-1.5 text-xs text-gray-600">paused</span>}</div>
                  <div className="text-gray-500">{s.steps.length} message{s.steps.length === 1 ? '' : 's'} · starts at intent {s.triggerIntent}+{s.triggerKeywords ? ` or “${s.triggerKeywords}”` : ''}</div>
                </div>
                {data.allowed && (
                  <div className="flex gap-2">
                    <button className={btn} aria-label={`Edit ${s.name}`} onClick={() => openDraft({ id: s.id, name: s.name, triggerIntent: s.triggerIntent, triggerKeywords: s.triggerKeywords, steps: s.steps, isActive: s.isActive })}>Edit</button>
                    <button className={`${btn} text-red-700 border-red-200 aria-disabled:opacity-60`} aria-disabled={!!deleting} aria-label={deleting === s.id ? `Deleting ${s.name}` : `Delete ${s.name}`} onClick={() => remove(s)}>{deleting === s.id ? 'Deleting…' : 'Delete'}</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
