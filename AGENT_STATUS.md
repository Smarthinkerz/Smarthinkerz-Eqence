# Eqence agent status

## Last run
Started 2026-12-15 14:36 Muscat (UTC+4), finished 2026-12-15 14:49 Muscat. Status: FINISHED.

### Audited
- main 004fecb: pnpm install, lint (0 problems), type check, build and 372 unit tests all clean. `pnpm audit --prod`
  unchanged (1 moderate, esbuild dev server via drizzle-kit, not used at runtime). No new issues or answers from Fathi.
- API read through again in code (app, routes, publicApi, security, adminUsers): session and admin guards, origin
  check, webhook signatures and rate limits are in place. No new security finding in the parts read.
- Next step 4 (rest of the public page pass), plus titles, robots and descriptions on every route, in a browser.

### Fixed and merged (merge commits, code only, CI passed on each)
- PR #107 `agent/20261215-blog-cards`: one link per blog card (were three to the same post), American dates, Latin
  digits in Arabic dates, loading text in words in en, ar and ja. 4 tests. Merged as 03e20d3.
- PR #108 `agent/20261215-not-found-page`: the 404 page was English only with no site menu; unknown addresses and
  missing posts were marked "index, follow" while the host answers 200. Now translated, in the site layout, and noindex.
  3 tests. Merged as 5c45027.
- PR #109 `agent/20261215-app-page-titles`: no signed in page set a browser tab title. Each app and admin page now
  names itself; a test fails if a route is added without a title. Stale descriptions on legal and app pages fixed.
  Billing pages get a tab title only. Merged as 578b2c1.
- PR #110 `agent/20261215-prerender-legal`: /privacy and /terms were an empty shell without JavaScript and missing
  from the sitemap. The build writes them from the published admin text (text unchanged) and renders Markdown with the
  site's own component. The build still succeeds when the API is unreachable. 4 tests. Merged as e85db2b.
- The merged code: lint 0 problems, type check, build and 387 unit tests pass.

### Verified live
- No new production deployment (Vercel project "eqence" latest is still 58bb7ba, 2026-11-22), so nothing merged is
  live. www.eqence.com / and /blog answer 200; api.eqence.com /health 200. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API): merges cleanly with main. Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): merges cleanly. Waiting on Needs Fathi 10.
- #83 `agent/20261208-server-copy` (draft, API and assistant copy): merges cleanly. Waiting on Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41, #95 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. www.eqence.com runs 58bb7ba (your Nov 22 Vercel deploy of fix/function-and-tap). Vercel has not created any
   deployment for pushes to main since then, so the Git trigger is not firing. In the Vercel project "eqence": check
   Settings > Git (connected repository after the rename to Smarthinkerz/Smarthinkerz-Eqence, Ignored Build Step) and
   redeploy main (now e85db2b). Until then PRs #2 to #42, #44 to #65 and #67 to #110 (web parts) are not live: the
   live site still sends visitor IPs to ipapi.co and Google (not listed in the privacy policy), the unprotected
   www.eqence.com/api/waitlist mail endpoint is reachable, and a double press of Draft a reply can use two AI replies.
   A second Vercel project "smarthinkerz-eqence" exists with no recent deployments; consider removing it. Still the
   most important item.
3. GitHub repo homepage field points at https://eqence-enterprise.vercel.app (DEPLOYMENT_NOT_FOUND). Consider
   https://www.eqence.com.
4. Supabase organization unpaid: recorded as blocked; no action taken.
5. Before the API deploy: confirm the production WEB_ORIGINS lists every site origin the app is used from, since PR #4
   refuses writes from any other origin.
6. Optional: in GitHub branch protection for main, require the "CI / check" status before merging.
7. Decide the connected store limit. Plans advertise 1/3/5/10 connected sources (Enterprise unlimited) but the API
   lets any workspace connect any number of Judge.me stores. Options: (a) enforce the limit on POST
   /api/v1/connections/judgeme (what should a workspace with no plan get: 0 or 1?), or (b) drop the number from the
   pricing cards, FAQ and assistant. Plan and subscription logic, so the agent waits for your answer. (Still open.)
8. feat/outreach-unsubscribe (your commit 24f85e1, Oct 13): one click unsubscribe for outreach email. Needs migration
   0005 in production and OUTREACH_SECRET, and is behind main by 60+ commits. Say if you want it rebased into a PR.
   (No outreach or marketing email is sent today, so the privacy policy unsubscribe line holds as is.)
9. Review the limits listed in the README "Request limits" table and say if any should differ.
10. Billing page: PR #66 is ready for review (display only, no price, plan, checkout URL, webhook or order change).
   Merge it, or say the agent may merge it.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any code and can be
   deleted there (the API server uses its own RESEND_API_KEY).
13. PRs #43 and #83 (API only): review and merge them, then include them in the next server deploy of
   api.eqence.com. Or say the agent may merge API only PRs that wait for your next server deploy.
14. Optional: a native Arabic and Japanese speaker could review the five screen reader labels from PR #48
   (home.hero_region, home.video.*) in client/src/contexts/I18nContext.tsx.
15. Done: GitHub Actions runs again. CI ran all 18 steps and passed for 477a895, 05bd90b and PR #97 (first runs since the
   billing lock). Thank you.
16. Billing page buttons were not changed in the double press audit because they touch checkout. Say if the agent may
   apply the same "stay busy until done" guard there (display and button state only, no price or webhook change).
17. Optional, API (needs a server deploy): the draft endpoint accepts a second draft for an interaction that already
   has an open draft, and each one counts as a billable AI action. PR #92 stops the double press in the web app; a
   server side refusal would also cover two open tabs. Say if you want a PR for it.
18. Done: PR #95 (dependency security patch: hono, @hono/node-server, better-auth) merged this run as 477a895.
   It reaches the API only with the next server deploy of api.eqence.com (Needs Fathi 1).
19. Optional: a native Arabic speaker could read the Arabic FAQ price answer after PR #102 (client/src/content/faq.ts).
20. Optional: a native Arabic and Japanese speaker could read the pricing card lines from PR #103
   (pricing.f.* keys in client/src/contexts/I18nContext.tsx).
21. Optional: a native Arabic and Japanese speaker could read the new strings nav.language, blog.load_error and
   blog.retry in client/src/contexts/I18nContext.tsx.
22. The automated accessibility scan (axe-core, a test only tool run outside the repo) was stopped by this session's
   permission checks, so it was not run. If you want it, open the run and allow it.
23. Optional: a native Arabic and Japanese speaker could read the new strings blog.loading, notfound.title,
   notfound.body and notfound.home in client/src/contexts/I18nContext.tsx.

### Next steps for the next run
1. Check the Vercel project "eqence" for a build of e85db2b or later; if live, verify the public pages, Arabic and
   Japanese (pricing card lines #103, language menu #104, video buttons #105, blog #106 and #107, 404 page #108, /privacy and /terms HTML and sitemap #110), the
   phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist answering 404,
   /app loading its chunk, tab titles (#109), sign in and the code step, Inbox, Comments, Customers, Brand voice,
   Account and Admin pages, the app at 375px with no sideways scroll. Revert at once if broken.
2. Keep #43, #66 and #83 mergeable with main; rerun `pnpm audit --prod` and patch any new runtime advisory.
3. Wait for the "CI / check" result on every PR before merging, as well as the local check.
4. Next theme: prerendered pages. The Home, Pricing, About and Contact HTML uses the built in copy, not text edited in
   Admin > Front page, so crawlers may read older words than visitors; the build could apply the same overrides. Also
   add /privacy and /terms links to the prerendered footer, and test a full prerender run with a stubbed API.
5. Admin Blog editor: the AI draft box is replaced by a new AI result even if edited during the request; low impact,
   note only unless Fathi reports it.
6. If Fathi answered Needs Fathi 7, 8, 10, 11, 13, 16, 17 or 22, act on it.

## Previous run
Started 2026-12-15 08:36 Muscat (UTC+4), finished 2026-12-15 08:47 Muscat. Status: FINISHED.

### Audited
- main f8ca96e: pnpm install, lint (0 problems), type check, build and 363 unit tests all clean. `pnpm audit --prod`
  unchanged (1 moderate, esbuild dev server via drizzle-kit, not used at runtime). No new issues or answers from Fathi.
- Next step 4 (keyboard and Arabic pass over the public pages): Playwright on the built site in en, ar and ja for the
  nav, the language menu, the phone Menu panel, the home page video buttons and the blog; site chat and demo in
  Arabic with a mocked API (answer, error, Escape, focus return: all correct); footer read in code only. FAQ has no disclosure buttons, it is plain text.
- NOT done: an automated axe-core scan of all public pages. The session's permission checks stopped it (Needs Fathi 22).

### Fixed and merged (merge commits, code only, CI passed on each)
- PR #104 `agent/20261215-site-menus-keyboard`: the language list hung 45px off screen on Arabic phones, ignored
  Escape, dropped focus after a choice, and its button was named only by a flag. All fixed; it and the phone Menu
  panel also close when focus moves out. Checked at 320, 375 and 1280px. 5 tests. Merged as f5d3360.
- PR #105 `agent/20261215-video-buttons-clear-of-chat`: on the Arabic home page the chat button covered the hero
  pause button. Both video buttons now sit in the opposite corner. 1 test. Merged as a6f571d.
- PR #106 `agent/20261215-blog-load-errors`: an API failure showed "No posts yet" on the blog and "does not exist" on
  a post. Now a clear message with a retry, in en, ar and ja; only a 404 means not found. 3 tests. Merged as 004fecb.
- The merged code: lint 0 problems, type check, build and 372 unit tests pass.

### Verified live
- No new production deployment (Vercel project "eqence" latest is still 58bb7ba, 2026-11-22), so nothing merged is
  live. www.eqence.com /, /pricing, /blog, /app answer 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API): merges cleanly with main. Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): merges cleanly. Waiting on Needs Fathi 10.
- #83 `agent/20261208-server-copy` (draft, API and assistant copy): merges cleanly. Waiting on Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41, #95 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. www.eqence.com runs 58bb7ba (your Nov 22 Vercel deploy of fix/function-and-tap). Vercel has not created any
   deployment for pushes to main since then, so the Git trigger is not firing. In the Vercel project "eqence": check
   Settings > Git (connected repository after the rename to Smarthinkerz/Smarthinkerz-Eqence, Ignored Build Step) and
   redeploy main (now 004fecb). Until then PRs #2 to #42, #44 to #65 and #67 to #106 (web parts) are not live: the
   live site still sends visitor IPs to ipapi.co and Google (not listed in the privacy policy), the unprotected
   www.eqence.com/api/waitlist mail endpoint is reachable, and a double press of Draft a reply can use two AI replies.
   A second Vercel project "smarthinkerz-eqence" exists with no recent deployments; consider removing it. Still the
   most important item.
3. GitHub repo homepage field points at https://eqence-enterprise.vercel.app (DEPLOYMENT_NOT_FOUND). Consider
   https://www.eqence.com.
4. Supabase organization unpaid: recorded as blocked; no action taken.
5. Before the API deploy: confirm the production WEB_ORIGINS lists every site origin the app is used from, since PR #4
   refuses writes from any other origin.
6. Optional: in GitHub branch protection for main, require the "CI / check" status before merging.
7. Decide the connected store limit. Plans advertise 1/3/5/10 connected sources (Enterprise unlimited) but the API
   lets any workspace connect any number of Judge.me stores. Options: (a) enforce the limit on POST
   /api/v1/connections/judgeme (what should a workspace with no plan get: 0 or 1?), or (b) drop the number from the
   pricing cards, FAQ and assistant. Plan and subscription logic, so the agent waits for your answer. (Still open.)
8. feat/outreach-unsubscribe (your commit 24f85e1, Oct 13): one click unsubscribe for outreach email. Needs migration
   0005 in production and OUTREACH_SECRET, and is behind main by 60+ commits. Say if you want it rebased into a PR.
   (No outreach or marketing email is sent today, so the privacy policy unsubscribe line holds as is.)
9. Review the limits listed in the README "Request limits" table and say if any should differ.
10. Billing page: PR #66 is ready for review (display only, no price, plan, checkout URL, webhook or order change).
   Merge it, or say the agent may merge it.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any code and can be
   deleted there (the API server uses its own RESEND_API_KEY).
13. PRs #43 and #83 (API only): review and merge them, then include them in the next server deploy of
   api.eqence.com. Or say the agent may merge API only PRs that wait for your next server deploy.
14. Optional: a native Arabic and Japanese speaker could review the five screen reader labels from PR #48
   (home.hero_region, home.video.*) in client/src/contexts/I18nContext.tsx.
15. Done: GitHub Actions runs again. CI ran all 18 steps and passed for 477a895, 05bd90b and PR #97 (first runs since the
   billing lock). Thank you.
16. Billing page buttons were not changed in the double press audit because they touch checkout. Say if the agent may
   apply the same "stay busy until done" guard there (display and button state only, no price or webhook change).
17. Optional, API (needs a server deploy): the draft endpoint accepts a second draft for an interaction that already
   has an open draft, and each one counts as a billable AI action. PR #92 stops the double press in the web app; a
   server side refusal would also cover two open tabs. Say if you want a PR for it.
18. Done: PR #95 (dependency security patch: hono, @hono/node-server, better-auth) merged this run as 477a895.
   It reaches the API only with the next server deploy of api.eqence.com (Needs Fathi 1).
19. Optional: a native Arabic speaker could read the Arabic FAQ price answer after PR #102 (client/src/content/faq.ts).
20. Optional: a native Arabic and Japanese speaker could read the pricing card lines from PR #103
   (pricing.f.* keys in client/src/contexts/I18nContext.tsx).
21. Optional: a native Arabic and Japanese speaker could read the new strings nav.language, blog.load_error and
   blog.retry in client/src/contexts/I18nContext.tsx.
22. The automated accessibility scan (axe-core, a test only tool run outside the repo) was stopped by this session's
   permission checks, so it was not run. If you want it, open the run and allow it.

### Next steps for the next run
1. Check the Vercel project "eqence" for a build of 004fecb or later; if live, verify the public pages, Arabic and
   Japanese (pricing card lines #103, language menu #104, video buttons #105, blog #106), the phone Menu button, no
   request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist answering 404, /app loading its chunk,
   sign in and the code step, Inbox, Comments, Customers, Brand voice, Account and Admin pages, the app at 375px with
   no sideways scroll. Revert at once if broken.
2. Keep #43, #66 and #83 mergeable with main (unshallow the clone first); rerun `pnpm audit --prod` and patch any new
   runtime advisory.
3. Wait for the "CI / check" result on every PR before merging, as well as the local check.
4. Finish the public page pass: blog cards repeat the
   same link three times (cover, title, read more) for screen readers; blog dates use en-GB while the rest of the
   site is American English, and locale "ar" may show Arabic Indic digits in some browsers; the 404 page icon uses
   mr-2 instead of me-2 (wrong side in Arabic); the blog "…" loading text has no screen reader wording.
5. Admin Blog editor: the AI draft box is replaced by a new AI result even if edited during the request; low impact,
   note only unless Fathi reports it.
6. If Fathi answered Needs Fathi 7, 8, 10, 11, 13, 16, 17 or 22, act on it.
