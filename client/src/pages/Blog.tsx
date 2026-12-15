// Public blog, laid out like cahitcontracting.com/blog: hero banner, section heading,
// three-column card grid (cover, month and year, title, excerpt, read more), then
// /blog/<slug> with a title banner and an 800px article column. Arabic readers get the
// Arabic fields when a post has them, otherwise the English text.
import { useEffect, useState } from 'react';
import { Link, useRoute } from 'wouter';
import LoadError from '../components/LoadError';
import Markdown from '../components/Markdown';
import SiteFooter from '../components/SiteFooter';
import SiteNav from '../components/SiteNav';
import { useI18n } from '../contexts/I18nContext';
import { API_URL } from '../lib/api';
import { blogDate } from '../lib/blogDate';
import { useNoIndex } from '../lib/pageMeta';

interface PostCard {
  slug: string; titleEn: string; titleAr: string | null; excerptEn: string | null; excerptAr: string | null;
  coverUrl: string | null; authorName: string | null; publishedAt: string;
}
interface Post extends PostCard { bodyEn: string; bodyAr: string | null; metaTitle: string | null; metaDescription: string | null }

const pick = (lang: string, en: string | null, ar: string | null) => (lang === 'ar' && ar ? ar : en ?? '');

function Cover({ url, title }: { url: string | null; title: string }) {
  return url ? (
    <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" />
  ) : (
    <div aria-hidden="true" className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#C41E3A] to-[#7a1324] text-5xl font-black text-white/90">
      {title.trim().charAt(0) || 'E'}
    </div>
  );
}

// One link per card: the title link stretches over the whole card, so a click anywhere opens
// the post while the keyboard and screen readers meet it once, not three times.
export function BlogCard({ post: p }: { post: PostCard }) {
  const { t, language } = useI18n();
  const title = pick(language, p.titleEn, p.titleAr);
  return (
    <article className="relative flex flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition-shadow hover:shadow-lg has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-[#C41E3A]">
      <div className="aspect-[16/10] overflow-hidden bg-gray-100"><Cover url={p.coverUrl} title={title} /></div>
      <div className="flex flex-1 flex-col p-6">
        <span className="text-xs font-semibold uppercase tracking-wide text-[#C41E3A]">{blogDate(p.publishedAt, language)}</span>
        <h3 className="mt-2 text-lg font-bold text-gray-900" dir="auto">
          <Link href={`/blog/${p.slug}`} className="hover:text-[#C41E3A] after:absolute after:inset-0 after:content-['']">{title}</Link>
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-600 line-clamp-4" dir="auto">{pick(language, p.excerptEn, p.excerptAr)}</p>
        <span aria-hidden="true" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#C41E3A]">
          {t('blog.readmore')} <span>{language === 'ar' ? '←' : '→'}</span>
        </span>
      </div>
    </article>
  );
}

// Only images uploaded to Eqence's own file store are used as a banner background.
const OWN_IMAGE = /^https:\/\/api\.eqence\.com\/files\/[A-Za-z0-9/_.-]+\.(png|jpe?g|webp)$/;

function Banner({ title, subtitle, image }: { title: string; subtitle?: string; image?: string }) {
  const bg = image && OWN_IMAGE.test(image) ? image : null;
  return (
    <section className="relative mt-16 overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-[#5a0f1c] text-white">
      {bg && <img src={bg} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />}
      {bg && <div className="absolute inset-0 bg-slate-950/55" />}
      <div className="container relative py-16 sm:py-24 text-center">
        <h1 className="text-4xl sm:text-5xl font-black" dir="auto">{title}</h1>
        {subtitle && <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-200" dir="auto">{subtitle}</p>}
      </div>
    </section>
  );
}

export default function Blog() {
  const { t } = useI18n();
  const [posts, setPosts] = useState<PostCard[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => { document.title = `${t('blog.hero.title')} | Eqence`; }, [t]);
  // A server error is a failed load, not an empty blog.
  useEffect(() => {
    let stale = false;
    setFailed(false);
    fetch(`${API_URL}/api/blog`)
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((j) => { if (!stale) setPosts(j.posts ?? []); })
      .catch(() => { if (!stale) setFailed(true); });
    return () => { stale = true; };
  }, [attempt]);

  return (
    <div className="min-h-screen bg-white">
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
      <Banner title={t('blog.hero.title')} subtitle={t('blog.hero.subtitle')} image={t('blog.hero.image')} />
      <section className="section-padding">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">{t('blog.section.title')}</h2>
            <p className="text-lg text-gray-600">{t('blog.section.subtitle')}</p>
          </div>
          {failed ? <div className="mx-auto max-w-xl"><LoadError message={t('blog.load_error')} onRetry={() => setAttempt((n) => n + 1)} retryLabel={t('blog.retry')} /></div>
            : posts === null ? <p className="text-center text-gray-500">{t('blog.loading')}</p>
            : posts.length === 0 ? <p className="text-center text-gray-600">{t('blog.empty')}</p>
            : (
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((p) => <BlogCard key={p.slug} post={p} />)}
              </div>
            )}
        </div>
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function BlogPost() {
  const { t, language } = useI18n();
  const [, params] = useRoute('/blog/:slug');
  const [post, setPost] = useState<Post | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Only a 404 means the post does not exist; anything else is a failed load.
  useEffect(() => {
    let stale = false;
    setPost(undefined); setFailed(false);
    fetch(`${API_URL}/api/blog/${encodeURIComponent(params?.slug ?? '')}`)
      .then((r) => {
        if (r.status === 404) return null;
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then((j) => { if (!stale) setPost(j?.post ?? null); })
      .catch(() => { if (!stale) setFailed(true); });
    return () => { stale = true; };
  }, [params?.slug, attempt]);

  // A post that does not exist: say so in the tab and keep the address out of search results.
  const missing = post === null && !failed;
  useNoIndex(missing);
  useEffect(() => { if (missing) document.title = `${t('notfound.title')} | Eqence`; }, [missing, t]);

  const title = post ? pick(language, post.titleEn, post.titleAr) : '';
  useEffect(() => {
    if (!post) return;
    document.title = `${post.metaTitle || title} | Eqence`;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    meta.content = post.metaDescription || pick(language, post.excerptEn, post.excerptAr) || '';
  }, [post, title, language]);

  const body = post ? (language === 'ar' && post.bodyAr ? post.bodyAr : post.bodyEn) : '';
  const rtl = language === 'ar' && !!post?.bodyAr;

  return (
    <div className="min-h-screen bg-white">
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
      {failed ? (
          <>
            <Banner title={t('blog.hero.title')} />
            <div className="container max-w-xl py-16">
              <LoadError message={t('blog.load_error')} onRetry={() => setAttempt((n) => n + 1)} retryLabel={t('blog.retry')} />
              <Link href="/blog" className="mt-4 inline-block text-[#C41E3A] hover:underline">{t('blog.back')}</Link>
            </div>
          </>
        ) : post === undefined ? <div className="mt-40 text-center text-gray-500">{t('blog.loading')}</div>
        : post === null ? (
          <>
            <Banner title={t('blog.hero.title')} />
            <div className="container py-16 text-center">
              <p className="text-gray-700">{t('blog.notfound')}</p>
              <Link href="/blog" className="mt-4 inline-block text-[#C41E3A] hover:underline">{t('blog.back')}</Link>
            </div>
          </>
        ) : (
          <>
            <Banner title={title} subtitle={blogDate(post.publishedAt, language, true)} />
            <section className="section-padding">
              <div className="mx-auto max-w-[800px] px-4">
                {post.coverUrl && <img src={post.coverUrl} alt={title} className="mb-8 w-full rounded-xl" />}
                <Markdown source={body} dir={rtl ? 'rtl' : 'auto'} />
                {post.authorName && <p className="mt-8 text-sm text-gray-500" dir="auto">{post.authorName}</p>}
                <Link href="/blog" className="mt-10 inline-block font-semibold text-[#C41E3A] hover:underline">
                  {language === 'ar' ? '→' : '←'} {t('blog.back')}
                </Link>
              </div>
            </section>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
