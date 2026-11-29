# Eqence agent status

## Current run
Started 2026-11-30 02:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-11-29 20:36 Muscat (UTC+4), finished 2026-11-29 20:53 Muscat. Status: FINISHED.

### Audited
- main 41f5e3a: pnpm install, lint, type check, build, worker build, 90 unit tests and 84 integration tests (local
  throwaway Postgres 16, outside services stubbed) all clean.
- Client: Connections showed "Nothing connected yet" when the list failed to load (a merchant could connect the same
  store again), and Sync now and Disconnect failures were unhandled (nothing on screen). Auto-DM sequences stayed on
  "Loading..." forever if the list failed. delayLabel had no tests.
- Inbox: a reply the worker could not confirm (PR #12) read "Posting failed: Eqence could not confirm ... Edit and try
  again.", which invites a second post; a failure with no reason printed "null".
- Security, apps/api routes: POST /api/v1/connections/judgeme checks a Judge.me token on every call with no limit
  (usable to guess Judge.me tokens through Eqence); Sync now queued unlimited jobs; AI draft had no burst limit (only
  the monthly quota). Approve, reject and edit are cheap database writes and stay unlimited.
- Live: www.eqence.com /, /pricing, /faq, /about, /contact, /demo, /blog, /app, robots.txt, sitemap.xml, llms.txt all 200.
  api.eqence.com still does not answer (csb-fra paused).

### Fixed and merged (merge commits, code only, CI green on each)
- PR #15 `agent/20261129-load-errors`: Connections and Auto-DM show load errors with Try again; Sync and Disconnect
  errors shown. delayLabel moved to client/src/lib/sequences.ts, shared errorText helper, both with unit tests.
  Checked in a browser against the built site with the API mocked. Merged as 642ec2f.
- PR #16 `agent/20261129-unconfirmed-notice`: inbox tells the merchant to check the review in Judge.me first when a
  post is unconfirmed; other failures keep "Posting failed: reason. Edit and try again." (client/src/lib/replyStatus.ts,
  unit tests including a check that the worker message still starts with the matched prefix). Merged as 5d372d7.
- PR #17 `agent/20261129-write-rate-limits`: 429 limits, checked before any outside call: connect 10 per hour per
  workspace (failed attempts count), Sync now 3 per 10 minutes per store, AI draft 20 per minute per workspace. Uses the
  existing rate_counters table, no schema change. New integration test file writelimits.int.test.ts. Merged as afaa70a.
  Takes effect at the next API deploy.
- After the merges, main afaa70a: lint, check, build, worker build, 97 unit tests and 88 integration tests pass locally;
  CI green on main.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi). No deployment was created for any agent push.
  Live pages rechecked after the merges: all 200, unchanged. Nothing to revert.

### Open pull requests
- None. Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. api.eqence.com is down because csb-fra is paused. Sign up, sign in, the dashboard, the site assistant, the demo and the
   blog list cannot work live until it is back. Agent will not touch it. PRs #4, #7, #17 (API) and #10, #12, #13
   (worker) need a server deploy once it is back.
2. Vercel does not build agent pushes to main. Redeploy main (now afaa70a) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15 and #16 are not live.
3. GitHub repo homepage field points at https://eqence-enterprise.vercel.app (DEPLOYMENT_NOT_FOUND). Consider
   https://www.eqence.com.
4. Supabase organization unpaid: recorded as blocked; no action taken.
5. Before the API deploy: confirm the production WEB_ORIGINS lists every site origin the app is used from, since PR #4
   refuses writes from any other origin.
6. Optional: in GitHub branch protection for main, require the "CI / check" status before merging.
7. Decide the connected store limit. Plans advertise 1/3/5/10 connected sources (Enterprise unlimited) but the API
   lets any workspace connect any number of Judge.me stores. Options: (a) enforce the limit on POST
   /api/v1/connections/judgeme (what should a workspace with no plan get: 0 or 1?), or (b) drop the number from the
   pricing FAQ and assistant. This is plan and subscription logic, so the agent waits for your answer. (Still open.)
8. feat/outreach-unsubscribe (your commit 24f85e1, Oct 13): one click unsubscribe for outreach email. Needs migration
   0005 in production and OUTREACH_SECRET, and is 43 commits behind main. Say if you want it rebased into a PR.
9. Review the new limits in PR #17 (connect 10/hour, sync 3 per 10 minutes, drafts 20/minute) and say if any should
   differ for larger plans.

### Next steps for the next run
1. Check Vercel for a build of afaa70a or later; if live, verify the public pages, /app loading its chunk, and the
   Connections, Auto-DM and brand voice load errors while the API is down. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, implement the chosen option with tests (do not merge if it is (a) and touches plan
   logic without his go).
3. Other app pages with silent initial loads: audit Comments, Leads, Customers, Account and the admin pages for the same
   pattern (empty list shown on error) and fix with errorText and Try again.
4. Rate limits for the remaining authenticated writes that cost money or mail: POST /api/v1/comments (classifies with
   AI?), admin blog-ai, account delete and session revoke; check each and add tests.
5. Look for missing tests around Customers PATCH and the CRM author merge in apps/api/src/crm.ts.


## Previous run
Started 2026-11-29 14:36 Muscat (UTC+4), finished 2026-11-29 14:51 Muscat. Status: FINISHED.

### Audited
- main 0eb8e5b: pnpm install, lint, type check, build, worker build, 86 unit tests and 79 integration tests (local
  throwaway Postgres 16, outside services stubbed) all clean.
- Worker publish path: if Judge.me accepted a reply but the database update after it failed (or the worker stopped
  mid call), the outbox retried and posted the reply again; Judge.me emails the customer each time.
- Hourly maintenance queries in apps/worker/src/index.ts had no tests.
- Client: /app/brand-voice showed the default form when loading the saved voice failed, so Save would erase the
  merchant's banned phrases and signature; save errors were silent.
- docs/intended-schema.md against the code and site copy: the public site, FAQ and pricing only promise what exists
  (Judge.me reviews for Shopify, AI drafts in Arabic and English, approval before posting). SLA policies, assignments,
  approver roles, multi location and SSO are not advertised anywhere, so nothing to fix there. One gap found: the
  pricing FAQ and site assistant say each plan includes 1/3/5/10 "connected sources", but the API does not enforce
  that limit (any workspace, with or without a plan, can connect any number of stores). See Needs Fathi 7.
- Old branches: merge/engine, fix/site-claims, fix/videos-wait-for-setting and fix/function-and-tap are fully merged
  (0 commits ahead of main). feat/outreach-unsubscribe has one unmerged commit (one click unsubscribe, new table
  outreach_optouts, migration 0005, OUTREACH_SECRET). It needs a production migration and an env var, so not merged.
- Live: www.eqence.com /, /pricing, /faq, /about, /contact, /demo, /blog, /app, robots.txt, sitemap.xml, llms.txt all 200.
  api.eqence.com still does not answer (csb-fra paused).

### Fixed and merged (merge commits, code only, CI green on each)
- PR #12 `agent/20261129-publish-once`: the publish handler marks the reply "publish in flight" before calling the
  store; any store failure replaces the marker so normal retries still post; if a later attempt finds the marker, it
  marks the reply failed ("Eqence could not confirm whether the store received this reply...") instead of posting
  twice. Approving again clears it. No schema change. Two new worker integration tests (one uses a temporary trigger
  to make the database update fail); they fail on the old code. Merged as 206c81d. Takes effect at the next worker deploy.
- PR #13 `agent/20261129-worker-maintenance`: maintenance queries moved unchanged into apps/worker/src/maintenance.ts;
  each failure is logged by step name. New integration tests for what is deleted and kept and for the six hour sync
  (queued once, never for revoked or fresh stores). Merged as 254032c.
- PR #14 `agent/20261129-brand-voice-errors`: brand voice form waits for the saved voice, shows load errors with Try
  again and save errors; mapping moved to client/src/lib/brandVoice.ts with unit tests. Merged as 41f5e3a.
- After the merges, main 41f5e3a: lint, check, build, worker build, 90 unit tests and 84 integration tests all pass.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi). No deployment was created for any agent push.
  Live pages rechecked after the merges: all 200, unchanged. Nothing to revert.

### Open pull requests
- None. Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. api.eqence.com is down because csb-fra is paused. Sign up, sign in, the dashboard, the site assistant, the demo and the
   blog list cannot work live until it is back. Agent will not touch it. PRs #4, #7 (API) and #10, #12, #13 (worker)
   need a server deploy once it is back.
2. Vercel does not build agent pushes to main. Redeploy main (now 41f5e3a) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9 and #14 are not live.
3. GitHub repo homepage field points at https://eqence-enterprise.vercel.app (DEPLOYMENT_NOT_FOUND). Consider
   https://www.eqence.com.
4. Supabase organization unpaid: recorded as blocked; no action taken.
5. Before the API deploy: confirm the production WEB_ORIGINS lists every site origin the app is used from, since PR #4
   refuses writes from any other origin.
6. Optional: in GitHub branch protection for main, require the "CI / check" status before merging.
7. Decide the connected store limit. Plans advertise 1/3/5/10 connected sources (Enterprise unlimited) but the API
   lets any workspace connect any number of Judge.me stores. Options: (a) enforce the limit on POST
   /api/v1/connections/judgeme (what should a workspace with no plan get: 0 or 1?), or (b) drop the number from the
   pricing FAQ and assistant. This is plan and subscription logic, so the agent waits for your answer.
8. feat/outreach-unsubscribe (your commit 24f85e1, Oct 13): one click unsubscribe for outreach email. Needs migration
   0005 in production and OUTREACH_SECRET, and is 35 commits behind main. Say if you want it rebased into a PR.

### Next steps for the next run
1. Check Vercel for a build of 41f5e3a or later; if live, verify the public pages, /app loading its chunk, the brand
   voice load error while the API is down, and the "could not reach Eqence" message on sign in. Revert at once if
   anything breaks.
2. If Fathi answered Needs Fathi 7, implement the chosen option with tests (do not merge if it is (a) and touches
   plan logic without his go).
3. Connections and Sequences pages: their initial load failures are also silent (empty list); show an error with Try
   again like the brand voice page, and add unit tests for Sequences' delayLabel (move it to client/src/lib).
4. Inbox: check how a reply in "failed" with the new unconfirmed message reads, and consider wording that tells the
   merchant to check Judge.me rather than "Edit and try again".
5. Audit apps/api routes for missing rate limits on authenticated write endpoints (draft, approve) and add tests.
