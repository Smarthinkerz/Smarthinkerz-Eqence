import { useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';
import { errorText } from '../../lib/errors';
import { voiceForm, voicePayload, voiceSavedNote, type Voice } from '../../lib/brandVoice';
import AppShell from './AppShell';
import LiveNote from '../../components/LiveNote';
import LoadError from '../../components/LoadError';

const inputClass = 'w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-[#C41E3A] focus:ring-2 focus:ring-[#C41E3A]/20 outline-none text-sm';

export default function BrandVoice() {
  return <AppShell>{() => <Body />}</AppShell>;
}

function Body() {
  const [tone, setTone] = useState('');
  const [banned, setBanned] = useState('');
  const [signature, setSignature] = useState('');
  const [dialect, setDialect] = useState('');
  const [version, setVersion] = useState<number | null>(null);
  // The form stays hidden until the saved voice has loaded: saving the defaults over a
  // voice that failed to load would erase the merchant's banned phrases and signature.
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  // The fields on screen now, read when a save returns (the closure still holds the ones sent).
  const formNow = useRef({ tone, banned, signature, dialect });
  formNow.current = { tone, banned, signature, dialect };

  const load = () => {
    setLoadError(null);
    api<{ brandVoice: Voice | null }>('/api/v1/brand-voice').then(({ brandVoice: v }) => {
      const f = voiceForm(v);
      setTone(f.tone); setBanned(f.banned); setSignature(f.signature); setDialect(f.dialect); setVersion(v?.version ?? null);
      setLoaded(true);
    }).catch((err) => setLoadError(errorText(err, 'Could not load your brand voice.')));
  };
  useEffect(load, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setBusy(true); setNote(null);
    const sent = { tone, banned, signature, dialect };
    try {
      const { brandVoice } = await api<{ brandVoice: Voice }>('/api/v1/brand-voice', {
        method: 'PUT', body: voicePayload(sent),
      });
      const text = voiceSavedNote(sent, formNow.current);
      setVersion(brandVoice.version); setNote({ ok: true, text });
      // A plain "Saved." fades; the note about unsaved changes stays until the next save.
      if (text === 'Saved.') setTimeout(() => setNote((n) => (n?.text === 'Saved.' ? null : n)), 2500);
    } catch (err) {
      setNote({ ok: false, text: errorText(err, 'Could not save. Please try again.') });
    } finally { setBusy(false); }
  }

  if (!loaded) {
    return loadError
      ? <div className="max-w-2xl"><LoadError message={loadError} onRetry={load} /></div>
      : <p className="text-gray-500">Loading…</p>;
  }

  return (
    <form onSubmit={save} className="bg-white rounded-xl border border-gray-200 p-5 space-y-4 max-w-2xl">
      <div>
        <h1 className="text-lg font-bold text-gray-900">Brand voice</h1>
        <p className="text-sm text-gray-600">How AI drafts sound. Every draft still waits for your approval.{version ? ` Version ${version}.` : ''}</p>
      </div>
      <label className="block text-sm"><span className="font-medium text-gray-700">Tone</span>
        <input className={inputClass} value={tone} onChange={(e) => setTone(e.target.value)} maxLength={200} /></label>
      <label className="block text-sm"><span className="font-medium text-gray-700">Arabic style notes</span>
        <input className={inputClass} placeholder="e.g. friendly, avoid very formal Arabic" value={dialect} onChange={(e) => setDialect(e.target.value)} maxLength={300} /></label>
      <label className="block text-sm"><span className="font-medium text-gray-700">Never say (one phrase per line)</span>
        <textarea className={inputClass} rows={4} value={banned} onChange={(e) => setBanned(e.target.value)} /></label>
      <label className="block text-sm"><span className="font-medium text-gray-700">Signature</span>
        <input className={inputClass} placeholder="e.g. The Example Store team" value={signature} onChange={(e) => setSignature(e.target.value)} maxLength={200} /></label>
      <div className="flex items-center gap-3">
        <button className="btn-primary text-sm px-4 py-2 aria-disabled:opacity-60" aria-disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        <LiveNote note={note} inline className="text-sm" />
      </div>
    </form>
  );
}
