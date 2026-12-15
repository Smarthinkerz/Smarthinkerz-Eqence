# Eqence agent status

## Current run
Started 2026-12-15 08:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-15 02:36 Muscat (UTC+4), finished 2026-12-15 02:44 Muscat. Status: FINISHED.

### Audited
- main a3f843f: pnpm install, lint (0 problems), type check, build and 358 unit tests all clean. `pnpm audit --prod`
  unchanged (1 moderate, esbuild dev server via drizzle-kit, not used at runtime). No new issues, PR comments or
  answers from Fathi since the last run. Clone was shallow again; unshallowed first.
- Next step 4 (Arabic and Japanese number agreement in app strings): the signed in app screens (Inbox, Customers,
  Account, Admin) are English only, so there are no localized count strings there. Checked every localized string
  that shows a number instead. Gap found in the pricing cards (home and /pricing): Arabic "1 مصدر مرتبط", Arabic
  Enterprise "غير محدود رد ..." and "غير محدود مصادر ..." (wrong order and agreement), Japanese "無制限 件の ...",
  and `toLocaleString()` with no locale (Arabic browser locales could show ٢٬٠٠٠ next to Latin digit prices).

### Fixed and merged (merge commit, code only)
- PR #103 `agent/20261215-plan-card-counts`: new planFeatureLines in client/src/lib/plans.ts; new keys
  pricing.f.source_one, pricing.f.replies_unlimited, pricing.f.sources_unlimited (en, ja, ar), listed in the admin
  content editor; unused pricing.unlimited and pricing.f.source removed; numbers always en-US. Display only, values
  still from SITE_LADDER, no price, plan or checkout change. test/plan-card-lines.test.ts (5 tests, including a guard
  that fails if the ladder gets a count whose Arabic form the keys do not cover). Browser check of the built site at
  375px in en, ar and ja: correct lines, no sideways scroll. CI passed. Merged as f8ca96e.
- On main f8ca96e: lint 0 problems, type check, build and 363 unit tests pass.

### Verified live
- No new production deployment (Vercel project "eqence" latest is still 58bb7ba, 2026-11-22; none for f8ca96e), so
  nothing merged is live. www.eqence.com /, /pricing, /app answer 200; api.eqence.com /health 200. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API): merges cleanly with f8ca96e. Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): merges cleanly. Waiting on Needs Fathi 10.
- #83 `agent/20261208-server-copy` (draft, API and assistant copy): merges cleanly. Held for the server deploy, see
  Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41, #95 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. www.eqence.com runs 58bb7ba (your Nov 22 Vercel deploy of fix/function-and-tap). Vercel has not created any
   deployment for pushes to main since then, so the Git trigger is not firing. In the Vercel project "eqence": check
   Settings > Git (connected repository after the rename to Smarthinkerz/Smarthinkerz-Eqence, Ignored Build Step) and
   redeploy main (now f8ca96e). Until then PRs #2 to #42, #44 to #65 and #67 to #103 (web parts) are not live: the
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

### Next steps for the next run
1. Check the Vercel project "eqence" for a build of f8ca96e or later; if live, verify the public pages, Arabic and
   Japanese (including the pricing card lines from #103), the language menu, the phone Menu button, no request to
   ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist answering 404, /app loading its chunk, sign in
   and the code step, Inbox, Comments, Customers, Brand voice, Account and Admin pages, the app at 375px with no
   sideways scroll. Revert at once if broken.
2. Keep #43, #66 and #83 mergeable with main (unshallow the clone first); rerun `pnpm audit --prod` and patch any new
   runtime advisory.
3. Wait for the "CI / check" result on every PR before merging, as well as the local check.
4. Localized number audit is done. Next theme: keyboard and screen reader pass over the public pages in Arabic (RTL):
   focus order of the nav, language menu and Menu button, the FAQ disclosure buttons and the site chat, with Playwright
   on the built site.
5. Admin Blog editor: the AI draft box is replaced by a new AI result even if edited during the request; low impact,
   note only unless Fathi reports it.
6. If Fathi answered Needs Fathi 7, 8, 10, 11, 13, 16 or 17, act on it.

## Previous run
Started 2026-12-14 20:36 Muscat (UTC+4), finished 2026-12-14 20:50 Muscat. Status: FINISHED.

### Audited
- main 78dfb93: pnpm install, lint (0 problems), type check, build and 355 unit tests all clean. `pnpm audit --prod`
  unchanged (1 moderate, esbuild dev server via drizzle-kit, not used at runtime). No new issues, PR comments or
  answers from Fathi since the last run. Clone was shallow again; unshallowed first.
- Next step 4 (public copy against the product): Home, Pricing, FAQ (English and Arabic), About, Contact, Demo, the
  published blog post and llms.txt, read from the built HTML. Every concrete claim checked against the code: minus 0.4
  alert once per review (packages/core/src/pipeline.ts), six hour resync (apps/worker/src/maintenance.ts), banned
  phrase refusal (packages/ai), token kept in the vault and removed on disconnect (apps/api/src/routes.ts), monthly
  count from the first of the month (UTC), "Try it now" box present. No dash characters in customer facing copy.
  Only gaps: the connected sources number (Needs Fathi 7, already open) and broken Arabic number agreement in the
  Arabic price answer ("29 دولار", "100 ردًا مقترحًا", "و1 مصدر مربوط").

### Fixed and merged (merge commit, code only)
- PR #102 `agent/20261214-arabic-plan-counts`: new client/src/lib/arCount.ts picks the Arabic noun form from the
  number; FAQ price answer now reads "29 دولارًا", "100 رد مقترح بالذكاء الاصطناعي", "ومصدر واحد مربوط",
  "499 دولارًا". Prices still come from SITE_LADDER; no price, plan, checkout or billing change.
  test/arabic-plan-counts.test.ts (3 tests). Built /faq text checked. CI passed. Merged as a3f843f.
- On main a3f843f: lint 0 problems, type check, build and 358 unit tests pass.

### Verified live
- No new production deployment (Vercel project "eqence" latest is still 58bb7ba, 2026-11-22; none for a3f843f), so
  nothing merged is live. www.eqence.com /, /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up.
  Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API): merges cleanly with a3f843f. Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): merges cleanly. Waiting on Needs Fathi 10.
- #83 `agent/20261208-server-copy` (draft, API and assistant copy): merges cleanly. Held for the server deploy, see
  Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41, #95 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. www.eqence.com runs 58bb7ba (your Nov 22 Vercel deploy of fix/function-and-tap). Vercel has not created any
   deployment for pushes to main since then, so the Git trigger is not firing. In the Vercel project "eqence": check
   Settings > Git (connected repository after the rename to Smarthinkerz/Smarthinkerz-Eqence, Ignored Build Step) and
   redeploy main (now a3f843f). Until then PRs #2 to #42, #44 to #65 and #67 to #102 (web parts) are not live: the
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

### Next steps for the next run
1. Check the Vercel project "eqence" for a build of a3f843f or later; if live, verify the public pages, Arabic and
   Japanese, the language menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google
   Fonts, /api/waitlist answering 404, /app loading its chunk, sign in and the code step, Inbox, Comments, Customers,
   Brand voice, Account and Admin pages, the app at 375px with no sideways scroll. Revert at once if broken.
2. Keep #43, #66 and #83 mergeable with main (unshallow the clone first); rerun `pnpm audit --prod` and patch any new
   runtime advisory.
3. Wait for the "CI / check" result on every PR before merging, as well as the local check.
4. Public copy audit is done. Next theme: the Arabic and Japanese app strings in I18nContext.tsx for other number
   and noun agreement slips (counts in Inbox, Customers, Account usage, Admin), using arCount where a number is shown.
5. Admin Blog editor: the AI draft box is replaced by a new AI result even if edited during the request; low impact,
   note only unless Fathi reports it.
6. If Fathi answered Needs Fathi 7, 8, 10, 11, 13, 16 or 17, act on it.

