// Blog manager: list, write (English and Arabic), cover upload, publish, and an AI
// writing assistant. AI output only goes into the form; nothing is saved until "Save".
import { useEffect, useRef, useState } from 'react';
import { Link, useRoute, useLocation } from 'wouter';
import MarkdownEditor from '../../components/MarkdownEditor';
import { api, API_URL, ApiError } from '../../lib/api';
import { errorText, isNotFound } from '../../lib/errors';
import { fillUntouched, keepTypedDuringSave } from '../../lib/keepTyped';
import LoadError from '../../components/LoadError';
import AppShell from './AppShell';
import LiveNote, { LiveText, type Note } from '../../components/LiveNote';
import { focusFirst, focusLost } from '../../lib/focus';

export interface AdminPost {
  id: string; slug: string; status: 'draft' | 'published';
  titleEn: string; titleAr: string | null; excerptEn: string | null; excerptAr: string | null;
  bodyEn: string; bodyAr: string | null; coverUrl: string | null;
  metaTitle: string | null; metaDescription: string | null; authorName: string | null;
  publishedAt: string | null; updatedAt: string;
}

export function AdminTabs({ active }: { active: 'dashboard' | 'content' | 'blog' | 'users' | 'audit' | 'security' | 'system' }) {
  const tab = (key: string, href: string, label: string) => (
    <Link href={href} className={`px-3 py-1.5 rounded-md text-sm ${active === key ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 text-gray-700'}`}>{label}</Link>
  );
  return <div className="flex flex-wrap gap-2">{tab('dashboard', '/app/admin', 'Dashboard')}{tab('content', '/app/admin/content', 'Front page')}{tab('blog', '/app/admin/blog', 'Blog')}{tab('users', '/app/admin/users', 'Users')}{tab('audit', '/app/admin/audit', 'Audit log')}{tab('security', '/app/admin/security', 'Security')}{tab('system', '/app/admin/system', 'System')}</div>;
}

export default function AdminBlog() {
  return <AppShell admin>{() => <ListBody />}</AppShell>;
}

function ListBody() {
  const [posts, setPosts] = useState<AdminPost[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const load = () => api<{ posts: AdminPost[] }>('/api/v1/admin/blog')
    .then((r) => { setPosts(r.posts); setLoadError(null); })
    .catch((err) => setLoadError(errorText(err, 'Could not load the blog posts.')));
  useEffect(() => { load(); }, []);
  // After a delete the editor (and its focused Delete button) is gone and focus fell to the page
  // body. The editor passes { deleted: true } in the history state: focus the list heading and
  // say "Post deleted." (set after mount, so the live region already on the page announces it).
  const [note, setNote] = useState<Note>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if ((history.state as { deleted?: boolean } | null)?.deleted !== true) return;
    history.replaceState(null, ''); // a reload or Back must not say it again
    headingRef.current?.focus();
    setNote({ ok: true, text: 'Post deleted.' });
  }, []);
  return (
    <div className="space-y-5">
      <AdminTabs active="blog" />
      <div className="flex items-center justify-between">
        <h1 ref={headingRef} tabIndex={-1} className="text-lg font-bold text-gray-900 outline-none rounded focus-visible:ring-2 focus-visible:ring-[#C41E3A]/40">Blog posts</h1>
        <Link href="/app/admin/blog/new" className="btn-primary text-sm px-4 py-2">New post</Link>
      </div>
      <LiveNote note={note} className="p-3 rounded-lg text-sm" />
      {posts === null ? (loadError ? <LoadError message={loadError} onRetry={() => { setLoadError(null); load(); }} /> : <p className="text-gray-500">Loading…</p>) : posts.length === 0 ? (
        <p className="bg-white rounded-xl border border-gray-200 p-6 text-gray-600">No posts yet.</p>
      ) : (
        <ul className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {posts.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div className="min-w-0">
                <Link href={`/app/admin/blog/${p.id}`} className="font-medium text-gray-900 hover:text-[#C41E3A]">{p.titleEn}</Link>
                <div className="text-xs text-gray-500">/blog/{p.slug} · updated {new Date(p.updatedAt).toLocaleString()}{p.titleAr ? ' · AR' : ''}</div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <span className={`rounded px-2 py-0.5 text-xs ${p.status === 'published' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{p.status}</span>
                {p.status === 'published' && <a href={`/blog/${p.slug}`} target="_blank" rel="noopener" className="text-[#C41E3A] hover:underline">View ↗</a>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AdminBlogEdit() {
  return <AppShell admin>{() => <EditBody />}</AppShell>;
}

const empty: Partial<AdminPost> = { titleEn: '', titleAr: '', excerptEn: '', excerptAr: '', bodyEn: '', bodyAr: '', coverUrl: '', metaTitle: '', metaDescription: '', authorName: '', status: 'draft' };
const input = 'w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#C41E3A] focus:ring-2 focus:ring-[#C41E3A]/20 outline-none';

function EditBody() {
  const [, params] = useRoute('/app/admin/blog/:id');
  const [, navigate] = useLocation();
  const isNew = params?.id === 'new';
  const [post, setPost] = useState<Partial<AdminPost> | null>(isNew ? { ...empty } : null);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [topic, setTopic] = useState('');
  const [length, setLength] = useState<'short' | 'medium' | 'long'>('short');
  const [aiOut, setAiOut] = useState('');

  const [loadError, setLoadError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const loadPost = () => {
    if (isNew || !params?.id) return;
    setLoadError(null);
    api<{ post: AdminPost }>(`/api/v1/admin/blog/${params.id}`).then((r) => setPost(r.post))
      .catch((err) => { setNotFound(isNotFound(err)); setLoadError(isNotFound(err) ? 'This post was not found.' : errorText(err, 'Could not load this post.')); });
  };
  // A new post gets its id after the first save; the editor already holds it, so loading it
  // again would only replace anything typed since.
  // Runs only when the address changes, like before.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (!(post && post.id === params?.id)) loadPost(); }, [params?.id, isNew]);
  // The post as last rendered, read after an await (the render's own `post` is a snapshot).
  const latestPost = useRef(post);
  latestPost.current = post;
  // Unpublish removes its own button once the post is a draft, and focus fell to the page
  // body. After a save re-renders the buttons, a lost focus moves to Publish instead.
  const publishRef = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    if (focusLost()) focusFirst(publishRef.current);
  }, [post]);

  if (!post) return (
    <div className="space-y-4">
      <AdminTabs active="blog" />
      {loadError ? <LoadError message={loadError} onRetry={notFound ? undefined : loadPost} /> : <p className="text-gray-500">{isNew ? '' : 'Loading…'}</p>}
    </div>
  );
  // Updates take the latest post, not the one this render saw: an AI request, translation or
  // upload can run for minutes while the admin keeps typing, and its result must not undo that.
  const set = (k: keyof AdminPost, v: string) => setPost((p) => p && { ...p, [k]: v });

  async function save(status?: 'draft' | 'published') {
    if (busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setBusy('save'); setMsg(null);
    const body = {
      titleEn: post!.titleEn, titleAr: post!.titleAr, excerptEn: post!.excerptEn, excerptAr: post!.excerptAr,
      bodyEn: post!.bodyEn, bodyAr: post!.bodyAr, coverUrl: post!.coverUrl, metaTitle: post!.metaTitle,
      metaDescription: post!.metaDescription, authorName: post!.authorName, status: status ?? post!.status,
      ...(isNew ? {} : { slug: post!.slug }),
    };
    try {
      const r = isNew
        ? await api<{ post: AdminPost }>('/api/v1/admin/blog', { method: 'POST', body })
        : await api<{ post: AdminPost }>(`/api/v1/admin/blog/${post!.id}`, { method: 'PATCH', body });
      refocus.current = true;
      // Text typed while the save ran stays in the editor (unsaved) instead of being replaced.
      const sent: Partial<AdminPost> = { ...body };
      delete sent.status; // the status buttons are not typed into
      const typed = latestPost.current ? keepTypedDuringSave(latestPost.current, sent, r.post).pending : false;
      setPost((p) => p && keepTypedDuringSave(p, sent, r.post).value);
      const done = r.post.status === 'published' ? 'Saved and published.' : 'Saved as draft.';
      setMsg({ ok: true, text: typed ? `${done} Text typed during the save is not saved yet.` : done });
      if (isNew) navigate(`/app/admin/blog/${r.post.id}`, { replace: true });
    } catch (e) { setMsg({ ok: false, text: errorText(e, 'Save failed') }); }
    finally { setBusy(''); }
  }

  async function upload(file: File) {
    if (busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setBusy('upload'); setMsg(null);
    try {
      const fd = new FormData(); fd.append('file', file);
      const res = await fetch(`${API_URL}/api/v1/admin/media`, { method: 'POST', credentials: 'include', body: fd });
      const j = await res.json();
      if (!res.ok) throw new ApiError(j.error || `Upload failed (${res.status})`, res.status);
      setPost((p) => p && { ...p, coverUrl: j.url });
    } catch (e) { setMsg({ ok: false, text: errorText(e, 'Upload failed') }); }
    finally { setBusy(''); }
  }

  // Busy: while an upload runs, its result would put the removed cover back.
  function removeCover() {
    if (busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    set('coverUrl', '');
  }

  async function ai(action: string, text = '') {
    if (busy) return null; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setBusy(action); setMsg(null);
    try {
      const r = await api<{ text: string }>('/api/v1/admin/blog-ai', { method: 'POST', body: { action, topic: topic || post!.titleEn, text, length } });
      return r.text;
    } catch (e) { setMsg({ ok: false, text: errorText(e, 'AI request failed') }); return null; }
    finally { setBusy(''); }
  }

  async function translateToArabic() {
    if (busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    const [t, x, b] = [post!.titleEn ?? '', post!.excerptEn ?? '', post!.bodyEn ?? ''];
    if (!t && !b) return setMsg({ ok: false, text: 'Write the English title and body first.' });
    setBusy('translate_ar'); setMsg(null);
    // Arabic typed while the translation runs (it can take minutes) is kept, not replaced.
    const before = { titleAr: post!.titleAr ?? '', excerptAr: post!.excerptAr ?? '', bodyAr: post!.bodyAr ?? '' };
    try {
      const run = (text: string) => text.trim() ? api<{ text: string }>('/api/v1/admin/blog-ai', { method: 'POST', body: { action: 'translate_ar', text } }).then((r) => r.text) : Promise.resolve('');
      const [ta, xa, ba] = await Promise.all([run(t), run(x), run(b)]);
      const result = { titleAr: ta, excerptAr: xa, bodyAr: ba };
      const now = latestPost.current;
      const kept = now ? fillUntouched({ titleAr: now.titleAr ?? '', excerptAr: now.excerptAr ?? '', bodyAr: now.bodyAr ?? '' }, before, result).kept : false;
      setPost((p) => p && { ...p, ...fillUntouched({ titleAr: p.titleAr ?? '', excerptAr: p.excerptAr ?? '', bodyAr: p.bodyAr ?? '' }, before, result).value });
      setMsg({ ok: true, text: kept
        ? 'Arabic fields filled from the English, except the ones you edited during the translation. Review them, then save.'
        : 'Arabic fields filled from the English. Review them, then save.' });
    } catch (e) { setMsg({ ok: false, text: errorText(e, 'Translation failed') }); }
    finally { setBusy(''); }
  }

  async function remove() {
    // Busy: a delete must not start while a save, upload or AI request is still running.
    if (busy || !post!.id || !confirm('Delete this post permanently?')) return;
    setBusy('delete'); setMsg(null);
    try { await api(`/api/v1/admin/blog/${post!.id}`, { method: 'DELETE' }); }
    catch (e) { setMsg({ ok: false, text: errorText(e, 'Could not delete the post.') }); setBusy(''); return; }
    navigate('/app/admin/blog', { state: { deleted: true } });
  }

  const btn = 'px-3 py-1.5 rounded-md border border-gray-200 bg-white text-sm hover:border-gray-300 disabled:opacity-50 aria-disabled:opacity-50';
  return (
    <div className="space-y-5">
      <AdminTabs active="blog" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/app/admin/blog" className="text-sm text-gray-500 hover:text-gray-800">← All posts</Link>
          <h1 className="text-lg font-bold text-gray-900">{isNew ? 'New post' : post.titleEn || 'Untitled'}</h1>
          {!isNew && <p className="text-xs text-gray-500">Status: {post.status}{post.status === 'published' && <> · <a href={`/blog/${post.slug}`} target="_blank" rel="noopener" className="text-[#C41E3A] hover:underline">view live ↗</a></>}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LiveNote note={msg} inline className="text-sm" />
          <button className={btn} aria-disabled={!!busy} onClick={() => save('draft')}>Save draft</button>
          <button ref={publishRef} className="btn-primary text-sm px-4 py-2 aria-disabled:opacity-50" aria-disabled={!!busy} onClick={() => save('published')}>
            {post.status === 'published' ? 'Save and keep published' : 'Publish'}
          </button>
          {!isNew && post.status === 'published' && <button className={btn} aria-disabled={!!busy} onClick={() => save('draft')}>Unpublish</button>}
          {!isNew && <button className="px-3 py-1.5 rounded-md border border-red-200 text-sm text-red-700 hover:bg-red-50 aria-disabled:opacity-50" aria-disabled={!!busy} onClick={remove}>{busy === 'delete' ? 'Deleting…' : 'Delete'}</button>}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
            <h2 className="font-semibold text-gray-900">English</h2>
            <input aria-label="English title" className={input} placeholder="Title" value={post.titleEn ?? ''} onChange={(e) => set('titleEn', e.target.value)} maxLength={300} />
            <textarea aria-label="English excerpt" className={input} rows={2} placeholder="Excerpt (shown on the blog card)" value={post.excerptEn ?? ''} onChange={(e) => set('excerptEn', e.target.value)} maxLength={600} />
            <MarkdownEditor ariaLabel="English post text" rows={16} placeholder="Write or paste the post. Links: [text](https://…), images: ![alt](https://…)" value={post.bodyEn ?? ''} onChange={(v) => set('bodyEn', v)} />
          </section>
          <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">العربية (Arabic, optional)</h2>
              <button className={btn} aria-disabled={!!busy} onClick={translateToArabic}>{busy === 'translate_ar' ? 'Translating…' : 'Translate from English with AI'}</button>
            </div>
            <LiveText kind="status" className="text-sm text-gray-500"
              text={busy === 'translate_ar' && ((post.bodyEn ?? '').trim().split(/\s+/).length > 1000 ? 'Translating a long post. This can take two to three minutes; keep this page open.' : 'Translating. This can take up to a minute.')} />
            <input aria-label="Arabic title" dir="rtl" className={input} placeholder="العنوان" value={post.titleAr ?? ''} onChange={(e) => set('titleAr', e.target.value)} maxLength={300} />
            <textarea aria-label="Arabic excerpt" dir="rtl" className={input} rows={2} placeholder="المقتطف" value={post.excerptAr ?? ''} onChange={(e) => set('excerptAr', e.target.value)} maxLength={600} />
            <MarkdownEditor ariaLabel="Arabic post text" dir="rtl" rows={12} placeholder="نص المقالة" value={post.bodyAr ?? ''} onChange={(v) => set('bodyAr', v)} />
          </section>
        </div>

        <aside className="space-y-5">
          <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
            <h2 className="font-semibold text-gray-900">Cover image</h2>
            {post.coverUrl && <img src={post.coverUrl} alt="" className="w-full rounded-lg" />}
            <input type="file" accept="image/png,image/jpeg,image/webp" aria-label="Upload a cover image" aria-disabled={!!busy}
              onClick={(e) => { if (busy) e.preventDefault(); }}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ''; }} className="text-sm" />
            <p className="text-xs text-gray-500">PNG, JPEG or WebP, up to 4 MB. 1600×1000 works well.</p>
            {post.coverUrl && <button className="text-xs text-gray-500 hover:text-gray-800 aria-disabled:opacity-50" aria-disabled={!!busy} onClick={removeCover}>Remove cover</button>}
          </section>
          <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
            <h2 className="font-semibold text-gray-900">Details</h2>
            {!isNew && <label className="block text-xs text-gray-500">Address: /blog/<input className={`${input} mt-1`} value={post.slug ?? ''} onChange={(e) => set('slug', e.target.value)} maxLength={120} /></label>}
            <input aria-label="Author name" className={input} placeholder="Author name (optional)" value={post.authorName ?? ''} onChange={(e) => set('authorName', e.target.value)} maxLength={100} />
            <input aria-label="SEO title" className={input} placeholder="SEO title (under 60 characters)" value={post.metaTitle ?? ''} onChange={(e) => set('metaTitle', e.target.value)} maxLength={70} />
            <textarea aria-label="SEO description" className={input} rows={2} placeholder="SEO description (under 155 characters)" value={post.metaDescription ?? ''} onChange={(e) => set('metaDescription', e.target.value)} maxLength={170} />
          </section>
          <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
            <h2 className="font-semibold text-gray-900">AI writing assistant</h2>
            <input aria-label="Topic for the AI draft" className={input} placeholder="Topic (defaults to the English title)" value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={500} />
            <div className="flex flex-wrap gap-2">
              <button className={btn} aria-disabled={!!busy} onClick={async () => { const t = await ai('titles'); if (t) setAiOut(t); }}>Title ideas</button>
              <button className={btn} aria-disabled={!!busy} onClick={async () => { const t = await ai('outline'); if (t) setAiOut(t); }}>Outline</button>
              <span className="inline-flex items-center gap-1">
                <button className={btn} aria-disabled={!!busy} onClick={async () => { const t = await ai('full_post', aiOut); if (t) setAiOut(t); }}>Write full post</button>
                <select aria-label="Post length" value={length} onChange={(e) => { if (!busy) setLength(e.target.value as typeof length); }} aria-disabled={!!busy}
                  className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-sm aria-disabled:opacity-50">
                  <option value="short">Short, about 600 words</option>
                  <option value="medium">Medium, about 1,500 words</option>
                  <option value="long">Long, up to 3,500 words</option>
                </select>
              </span>
              <button className={btn} aria-disabled={!!busy} onClick={async () => { const t = await ai('excerpt', post.bodyEn ?? ''); if (t) setPost((p) => p && { ...p, excerptEn: t }); }}>Write excerpt</button>
              <button className={btn} aria-disabled={!!busy} onClick={async () => {
                const t = await ai('seo', post.bodyEn ?? ''); if (!t) return;
                setPost((p) => p && { ...p, metaTitle: t.match(/META TITLE:\s*(.+)/)?.[1]?.trim().slice(0, 70) ?? p.metaTitle, metaDescription: t.match(/META DESCRIPTION:\s*(.+)/)?.[1]?.trim().slice(0, 170) ?? p.metaDescription });
              }}>SEO fields</button>
              <button className={btn} disabled={!(post.bodyEn ?? '').trim()} aria-disabled={!!busy} onClick={async () => { const t = await ai('improve', post.bodyEn ?? ''); if (t) setAiOut(t); }}>Improve body</button>
            </div>
            <LiveText kind="status" className="text-sm text-gray-500"
              text={!!busy && !['save', 'upload', 'translate_ar', 'delete'].includes(busy) && (busy === 'full_post' ? (length === 'long' ? 'Writing a long post. This can take two to three minutes; keep this page open.' : length === 'medium' ? 'Writing. This can take up to a minute.' : 'Writing…') : 'Working…')} />
            {aiOut && <p className="text-xs text-gray-500">{aiOut.trim().split(/\s+/).filter(Boolean).length.toLocaleString()} words</p>}
            {aiOut && (
              <div className="space-y-2">
                <textarea aria-label="AI draft" className={`${input} font-mono`} rows={10} value={aiOut} onChange={(e) => setAiOut(e.target.value)} />
                <div className="flex flex-wrap gap-2">
                  <button className={btn} onClick={() => setPost((p) => p && { ...p, bodyEn: aiOut })}>Use as English body</button>
                  <button className={btn} onClick={() => setPost((p) => p && { ...p, titleEn: aiOut.split('\n')[0].replace(/^\s*(\d+[.)]|#+|[-*])\s*/, '').replace(/\*\*/g, '').trim() })}>Use first line as title</button>
                  <button className={btn} onClick={() => setAiOut('')}>Clear</button>
                </div>
                <p className="text-xs text-gray-500">AI text is a draft. Check facts before publishing.</p>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
