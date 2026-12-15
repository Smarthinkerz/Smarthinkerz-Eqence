// The blog list: each card is one link (the cover, title and "Read more" used to be three
// links to the same post), dates follow the site language with Latin digits, and the loading
// text is words. Rendered to static markup; nothing is fetched.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Router } from 'wouter';
import { blogDate } from '../client/src/lib/blogDate';

(globalThis as { React?: unknown }).React = React;
(globalThis as { localStorage?: unknown }).localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { I18nProvider } = await import('../client/src/contexts/I18nContext');
const { BlogCard } = await import('../client/src/pages/Blog');

const post = {
  slug: 'a-post', titleEn: 'A post', titleAr: null, excerptEn: 'Text', excerptAr: null,
  coverUrl: 'https://example.test/c.jpg', authorName: null, publishedAt: '2026-12-15T12:00:00Z',
};
const html = renderToStaticMarkup(React.createElement(Router, { ssrPath: '/blog' },
  React.createElement(I18nProvider, null, React.createElement(BlogCard, { post }))));

test('a card has one link, named by the post title and stretched over the card', () => {
  assert.deepEqual([...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g)].map((m) => [m[1], m[2]]), [['/blog/a-post', 'A post']]);
  assert.match(html, /<article class="relative /);
  assert.match(html, /<a [^>]*after:absolute after:inset-0/);
});

test('the cover is decoration, since the title says the same words', () => {
  assert.match(html, /<img src="https:\/\/example\.test\/c\.jpg" alt=""/);
});

test('dates are American English, and Arabic dates keep Latin digits', () => {
  assert.equal(blogDate(post.publishedAt, 'en'), 'December 2026');
  assert.equal(blogDate(post.publishedAt, 'en', true), 'December 15, 2026');
  assert.match(blogDate(post.publishedAt, 'ar', true), /15.*2026/);
  assert.doesNotMatch(blogDate(post.publishedAt, 'ar', true), /[٠-٩]/);
  assert.equal(blogDate(post.publishedAt, 'ja', true), '2026年12月15日');
});

test('loading is said in words, not a bare ellipsis', () => {
  const src = readFileSync(join(import.meta.dirname, '..', 'client', 'src', 'pages', 'Blog.tsx'), 'utf8');
  assert.equal(src.split("{t('blog.loading')}").length - 1, 2);
  assert.doesNotMatch(src, />…</);
});
