# Eqence

Eqence is SmarThinkerz's product for answering customer reviews and comments. It
collects reviews from connected platforms, drafts replies in the merchant's brand
voice with an AI model, and lets the merchant approve or edit each reply before it is
published. Eqence and C2C (Comment to Customer) are being merged into this one
codebase and one data model.

Public site: https://www.eqence.com. API: https://api.eqence.com.

## Repository layout

| Path                      | What it is                                                                                                                                                                                                  |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `client/`                 | React 19 + Vite web app: public pages (home, pricing, FAQ, blog, legal) and the signed in app under `/app` (inbox, connections, brand voice, customers, leads, sequences, billing, account and admin pages) |
| `scripts/prerender.mjs`   | Build step that writes crawler readable HTML for the public routes, plus `robots.txt`, `sitemap.xml` and `llms.txt`                                                                                         |
| `api/waitlist.ts`         | Vercel function behind the waitlist form (sends mail through Resend)                                                                                                                                        |
| `apps/api`                | Hono API server (`api.eqence.com`): Better Auth sign in, CRM and data routes, admin CMS, public chat and demo                                                                                               |
| `apps/worker`             | Background worker that runs outbox jobs (ingest, draft, publish) and scheduled syncs                                                                                                                        |
| `packages/core`           | Shared business logic: pricing, CMS rules, CRM, the SmarThinkerz Hub client, parity checks                                                                                                                  |
| `packages/db`             | Drizzle schema and SQL migrations for PostgreSQL                                                                                                                                                            |
| `packages/ai`             | AI provider wrapper used for reply drafts, the site assistant and blog help                                                                                                                                 |
| `packages/connectors`     | Review platform connectors (Judge.me today)                                                                                                                                                                 |
| `packages/vault`          | Encrypted file store for merchant platform credentials, kept out of the database                                                                                                                            |
| `infra/`                  | Deploy script, systemd units and nginx config for the API server                                                                                                                                            |
| `docs/intended-schema.md` | Design notes for the planned multi location schema (not live)                                                                                                                                               |
| `migrations/`             | Older Supabase era SQL kept for reference; see `docs/intended-schema.md`                                                                                                                                    |

## Requirements

- Node.js 20 or later
- pnpm 10 (`corepack enable` picks the version pinned in `package.json`)
- PostgreSQL 16 for the API, the worker and the integration tests

## Install, build and check

```sh
pnpm install
pnpm check          # type check the web app and the server packages
pnpm build          # build the web app into dist/ and prerender the public pages
pnpm test           # unit tests (no database, no network)
```

`pnpm dev` starts the web app on Vite's dev server.

## API server

The API reads its configuration from environment variables only and stops at boot
naming any required variable that is missing. See `apps/api/src/env.ts` for the full
list. The required ones are `DATABASE_URL` and `BETTER_AUTH_SECRET`; others such as
`PUBLIC_URL`, `WEB_ORIGINS`, `WEB_URL`, `COOKIE_DOMAIN`, `RESEND_API_KEY`,
`FILE_DIR`, `VAULT_DIR` and `VAULT_KEY` have defaults or are only needed by the
features that use them. Never commit values for any of these.

```sh
# apply the schema to a database
cd apps/api
node --import tsx src/migrate.ts ../../packages/db/migrations

# run the API in watch mode
pnpm --filter ./apps/api dev
```

## Request limits

Apart from the auth routes, the API counts requests in the `rate_counters` table
(`withinLimit` in `apps/api/src/security.ts`) and answers 429 with a plain message once a limit is
reached. Each window starts with the first request in it.

| What                                   | Limit                                                                                                                                                                         | Counted per              | Defined in                                |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ----------------------------------------- |
| Auth routes (sign in, sign up, reset)  | 100 a minute overall plus Better Auth's stricter built in rules for sign in and reset; kept by Better Auth, not `rate_counters`; `AUTH_RATE_LIMIT=off` turns it off for tests | client address           | `apps/api/src/auth.ts`                    |
| Two factor codes                       | 5 wrong codes lock the account for 15 minutes                                                                                                                                 | account                  | `apps/api/src/auth.ts`                    |
| Password reset and confirmation emails | 5 an hour; over it the request still succeeds but no email is sent                                                                                                            | recipient address        | `AUTH_MAIL_LIMIT`, `apps/api/src/auth.ts` |
| Connect a Judge.me store               | 10 an hour, failed attempts included                                                                                                                                          | workspace                | `WRITE_LIMITS`, `apps/api/src/routes.ts`  |
| Sync a connected store                 | 3 every 10 minutes                                                                                                                                                            | connection               | `WRITE_LIMITS`, `apps/api/src/routes.ts`  |
| AI reply drafts                        | 20 a minute                                                                                                                                                                   | workspace                | `WRITE_LIMITS`, `apps/api/src/routes.ts`  |
| Admin blog AI help                     | 10 a minute per admin, 150 a day for all admins                                                                                                                               | admin, then all          | `BLOG_AI_LIMITS`, `apps/api/src/cms.ts`   |
| Site assistant (`/api/chat`)           | 6 a minute, 40 an hour, 3,000 a day in total (`CHAT_DAILY_CAP`)                                                                                                               | client address, then all | `apps/api/src/publicApi.ts`               |
| Public demo (`/api/demo-chat`)         | 4 a minute, 20 an hour, 1,500 a day in total (`DEMO_DAILY_CAP`)                                                                                                               | client address, then all | `apps/api/src/publicApi.ts`               |

## Integration tests

The integration suites in `apps/api/test-int` and `apps/worker/test-int` run the API and
the worker against a real PostgreSQL. Use a throwaway database: the tests create and
delete their own rows. Every outside service (Judge.me, the AI provider, the mail
provider) is stubbed inside the tests.

```sh
cd apps/api
DATABASE_URL=postgres://user@localhost:5432/eqence_test node --import tsx src/migrate.ts ../../packages/db/migrations
DATABASE_URL=postgres://user@localhost:5432/eqence_test pnpm test:int
```

`apps/api/scripts/test-int.sh` sets the test only settings the suite needs.

## Continuous integration

`.github/workflows/ci.yml` runs on every pull request and every push to `main`: lint,
type check, build, unit tests, then the integration tests against a PostgreSQL 16
service container. It uses no secrets.

## Deployment

- The web app deploys to Vercel from `main` (`vercel.json`: `pnpm run build`, output `dist/`).
- The API and the worker run on a server under systemd behind nginx. `infra/deploy.sh`
  ships the committed state of the current branch and builds it on the server.
