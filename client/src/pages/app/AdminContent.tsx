// Front-page text editor. Every field shows the built-in default; anything typed here
// overrides it on the live site for that language. Clearing a field restores the default.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { translations, useI18n } from '../../contexts/I18nContext';
import MarkdownEditor from '../../components/MarkdownEditor';
import { api, API_URL, ApiError } from '../../lib/api';
import { errorText } from '../../lib/errors';
import { draftAfterSave } from '../../lib/siteText';
import LoadError from '../../components/LoadError';
import AppShell from './AppShell';
import { AdminTabs } from './AdminBlog';
import LiveNote from '../../components/LiveNote';

const GROUPS: { title: string; page: string; keys: string[] }[] = [
  { title: 'Navigation', page: '/', keys: ['nav.features', 'nav.pricing', 'nav.blog', 'nav.smarthinkerz', 'nav.login', 'nav.register'] },
  { title: 'Home page settings', page: '/', keys: ['home.videos'] },
  { title: 'Hero', page: '/', keys: ['hero.badge', 'hero.title', 'hero.subtitle', 'hero.cta'] },
  {
    title: 'Features', page: '/#features', keys: ['features.title', 'features.subtitle',
      ...['monitoring', 'sentiment', 'autoresponse', 'analytics', 'notifications', 'integrations'].flatMap((k) => [`features.${k}`, `features.${k}.desc`])],
  },
  { title: 'How it works', page: '/#how-it-works', keys: ['howit.title', 'howit.subtitle', 'howit.step1', 'howit.step1.desc', 'howit.step2', 'howit.step2.desc', 'howit.step3', 'howit.step3.desc'] },
  { title: 'Pricing', page: '/#pricing', keys: ['pricing.title', 'pricing.subtitle', 'pricing.cta', 'pricing.contact', 'pricing.f.replies', 'pricing.f.replies_unlimited', 'pricing.f.source_one', 'pricing.f.sources', 'pricing.f.sources_unlimited', 'pricing.f.included'] },
  { title: 'Legal pages', page: '/privacy', keys: ['legal.privacy.title', 'legal.privacy.body', 'legal.terms.title', 'legal.terms.body'] },
  { title: 'Blog page', page: '/blog', keys: ['blog.hero.image', 'blog.hero.title', 'blog.hero.subtitle', 'blog.section.title', 'blog.section.subtitle', 'blog.readmore', 'blog.back', 'blog.empty'] },
];
const LANGS = [{ code: 'en', label: 'English' }, { code: 'ar', label: 'العربية' }, { code: 'ja', label: '日本語' }];

// The saved site text, keyed `key|lang`.
function fetchSaved() {
  return api<{ rows: { key: string; lang: string; value: string }[] }>('/api/v1/admin/content').then(({ rows }) => {
    const m: Record<string, string> = {};
    for (const r of rows) m[`${r.key}|${r.lang}`] = r.value;
    return m;
  });
}

export default function AdminContent() {
  return <AppShell admin>{() => <Body />}</AppShell>;
}

function Body() {
  const { reloadContent } = useI18n();
  const [lang, setLang] = useState('en');
  const [saved, setSaved] = useState<Record<string, string>>({});   // key|lang -> value in the database
  const [draft, setDraft] = useState<Record<string, string>>({});   // key|lang -> value being edited
  const [busy, setBusy] = useState(false);
  // The field whose photo is uploading. Save waits for it, so a save never misses the new photo.
  const [uploading, setUploading] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // False until the saved text has loaded: a failed load must not show empty fields that look like
  // nothing is saved.
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  // load only uses state setters, so it is the same function on every render and the effect
  // below runs once, on mount.
  const load = useCallback(() => fetchSaved().then((m) => {
    setSaved(m); setDraft(m); setLoaded(true); setLoadError(null);
  }).catch((err) => setLoadError(errorText(err, 'Could not load the site text.'))), []);
  useEffect(() => { load(); }, [load]);

  const changed = useMemo(() => GROUPS.flatMap((g) => g.keys).filter((k) => (draft[`${k}|${lang}`] ?? '') !== (saved[`${k}|${lang}`] ?? '')), [draft, saved, lang]);

  async function save() {
    // aria-disabled, not disabled: a disabled button drops keyboard focus (also when the
    // last change is saved and the button turns into "No changes").
    if (busy || uploading || changed.length === 0) return;
    setBusy(true); setMsg(null);
    try {
      const values = Object.fromEntries(changed.map((k) => [k, (draft[`${k}|${lang}`] ?? '').trim() || null]));
      // Only this language is sent: keep the unsaved edits in the other languages, and anything
      // typed while the save runs.
      const sent = Object.fromEntries(changed.map((k) => [`${k}|${lang}`, draft[`${k}|${lang}`] ?? '']));
      const prevSaved = saved;
      await api('/api/v1/admin/content', { method: 'PUT', body: { lang, values } });
      const next = await fetchSaved();
      setSaved(next);
      setDraft((d) => draftAfterSave(d, sent, prevSaved, next));
      reloadContent();
      setMsg({ ok: true, text: `Saved ${changed.length} change${changed.length === 1 ? '' : 's'}. The live site shows them within a minute.` });
    } catch (e) {
      setMsg({ ok: false, text: errorText(e, 'Save failed') });
    } finally { setBusy(false); }
  }

  async function upload(id: string, file: File) {
    if (uploading || busy) return;
    setUploading(id); setMsg(null);
    try {
      const fd = new FormData(); fd.append('file', file);
      const res = await fetch(`${API_URL}/api/v1/admin/media`, { method: 'POST', credentials: 'include', body: fd });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || typeof j.url !== 'string') throw new ApiError(j.error || `Upload failed (${res.status})`, res.status);
      setDraft((d) => ({ ...d, [id]: j.url }));
      setMsg({ ok: true, text: 'Photo uploaded. Save to show it on the live site.' });
    } catch (e) { setMsg({ ok: false, text: errorText(e, 'Upload failed. Check the connection and try again.') }); }
    finally { setUploading(null); }
  }

  const rtl = lang === 'ar';
  if (!loaded) return (
    <div className="space-y-5">
      <AdminTabs active="content" />
      {loadError ? <LoadError message={loadError} onRetry={() => { setLoadError(null); load(); }} /> : <p className="text-gray-500">Loading…</p>}
    </div>
  );
  return (
    <div className="space-y-5">
      <h1 className="sr-only">Site content</h1>
      <AdminTabs active="content" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Language" className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5 text-sm">
          {LANGS.map((l) => (
            <button key={l.code} onClick={() => setLang(l.code)} aria-pressed={lang === l.code}
              className={`px-3 py-1.5 rounded-md ${lang === l.code ? 'bg-[#C41E3A] text-white' : 'text-gray-700'}`}>{l.label}</button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <LiveNote note={msg} inline className="text-sm" />
          <button onClick={save} aria-disabled={busy || !!uploading || changed.length === 0} className="btn-primary text-sm px-4 py-2 aria-disabled:opacity-50">
            {busy ? 'Saving…' : uploading ? 'Uploading photo…' : changed.length ? `Save ${changed.length} change${changed.length === 1 ? '' : 's'}` : 'No changes'}
          </button>
        </div>
      </div>
      {GROUPS.map((g) => (
        <section key={g.title} className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900">{g.title}</h2>
            <a href={g.page} target="_blank" rel="noopener" className="text-sm text-[#C41E3A] hover:underline">Open page ↗</a>
          </div>
          <div className="space-y-4">
            {g.keys.map((k) => {
              const def = translations[lang]?.[k] ?? translations.en[k] ?? '';
              const id = `${k}|${lang}`;
              const v = draft[id] ?? '';
              const legal = k.startsWith('legal.') && k.endsWith('.body');
              const long = legal || def.length > 70 || k.endsWith('.desc') || k.endsWith('subtitle');
              const Field = long ? 'textarea' : 'input';
              return (
                <div key={k}>
                  <label htmlFor={id} className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                    <code>{k}</code>{saved[id] && <span className="rounded bg-amber-50 px-1.5 text-amber-800">edited</span>}
                  </label>
                  {k === 'home.videos' ? (
                    <div>
                      <select id={id} value={v.toLowerCase() === 'off' ? 'off' : 'on'} disabled={lang !== 'en'}
                        onChange={(e) => setDraft((d) => ({ ...d, [id]: e.target.value === 'off' ? 'off' : '' }))}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-[#C41E3A] focus:ring-2 focus:ring-[#C41E3A]/20 outline-none disabled:opacity-50">
                        <option value="on">Background videos: shown</option>
                        <option value="off">Background videos: hidden (plain background)</option>
                      </select>
                      <p className="mt-1 text-xs text-gray-500">{lang === 'en' ? 'Applies to the home page in every language. The moving backgrounds behind the headline and behind How It Works.' : 'This setting is the same for every language. Change it on the English tab.'}</p>
                    </div>
                  ) : legal ? (
                    <MarkdownEditor id={id} dir={rtl ? 'rtl' : 'ltr'} value={v} maxLength={60000} rows={20}
                      placeholder="Paste or write the full text here. Use the toolbar for titles, bold and bullet points."
                      onChange={(nv) => setDraft((d) => ({ ...d, [id]: nv }))} />
                  ) : (
                    <Field id={id} dir={rtl ? 'rtl' : 'ltr'} value={v} placeholder={def} maxLength={5000}
                      {...(long ? { rows: 2 } : {})}
                      onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft((d) => ({ ...d, [id]: e.target.value }))}
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#C41E3A] focus:ring-2 focus:ring-[#C41E3A]/20 outline-none placeholder:text-gray-400" />
                  )}
                  {k.endsWith('.image') && (
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      {v && <img src={v} alt="" className="h-16 w-28 rounded object-cover" />}
                      <input type="file" accept="image/png,image/jpeg,image/webp" className="text-xs aria-disabled:opacity-50" aria-label={`Upload a new image for ${k}`}
                        aria-disabled={!!uploading || busy} aria-describedby={`${id}-upload`} onClick={(e) => { if (uploading || busy) e.preventDefault(); }}
                        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) upload(id, f); }} />
                      {uploading === id && <span className="text-xs text-gray-700">Uploading…</span>}
                      <span id={`${id}-upload`} className="text-xs text-gray-500">Banner photo, PNG/JPEG/WebP up to 4 MB, wide (e.g. 1920×600).</span>
                    </div>
                  )}
                  {saved[id] && <button className="mt-1 text-xs text-gray-500 hover:text-gray-800" onClick={() => setDraft((d) => ({ ...d, [id]: '' }))}>Reset to default</button>}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
