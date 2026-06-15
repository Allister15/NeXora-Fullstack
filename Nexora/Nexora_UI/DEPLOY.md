# Deploying Nexora to Cloudflare (Pages/Workers only)

Nexora now runs entirely on Cloudflare: the **Vite SPA** is served as static assets and
the **API** runs in a single **Cloudflare Worker** (Hono) from the same origin. The
database is **Neon** (serverless Postgres over HTTP) and email is **Resend** (HTTP API).
No Node host, no SMTP, no localhost Postgres.

```
Browser ──> Cloudflare ──┬─ static assets (the built SPA)         dist/
                         └─ /api/*  ──> Worker (Hono)  server/src/worker.ts
                                          ├─ Neon (Postgres)   @prisma/adapter-neon
                                          ├─ Resend (email)
                                          └─ OpenRouter (AI, fetch)
                         Cron Trigger ──> Worker scheduled() ─ leaderboard rebuild
```

## 0. Prerequisites (accounts you provision)

- **Neon** account → a project + database. Copy its **pooled** connection string.
- **Resend** account → an API key, and a **verified sending domain** (so OTP/reset
  emails reach any user; `onboarding@resend.dev` only delivers to your own address).
- **Cloudflare** account → `npx wrangler login` (run inside `Nexora_UI/server`).
- Local tools: Node 20+, and `pg_dump`/`psql` (ships with PostgreSQL) for the data copy.

## 1. Create the Neon database and copy your data

You chose to carry over existing data. Dump your current local DB and restore it into Neon.

```bash
# From anywhere. Replace PASS with your local Postgres password.
pg_dump "postgresql://postgres:PASS@localhost:5432/Nexora" \
  --no-owner --no-privileges --no-acl -f nexora_dump.sql

# Restore into Neon (use the DIRECT connection string from the Neon dashboard).
psql "postgresql://USER:PASSWORD@ep-xxxx.REGION.aws.neon.tech/neondb?sslmode=require" \
  -f nexora_dump.sql
```

Notes:
- Local Postgres is v18; Neon is v16/17. This schema is simple, so the plain dump
  restores cleanly. If a v18-only statement ever errors, re-run with
  `pg_dump --no-comments` or dump per-table.
- Existing **admin accounts come over with the data**, so no separate seeding is needed.
  (For a *fresh* DB instead, apply the schema with `npx prisma db push` from `server/`,
  pointed at Neon, then create admins manually.)

## 2. Configure secrets

**Local (`server/.dev.vars`)** — already scaffolded; fill in real values:
`DATABASE_URL` (Neon **pooled** URL), `RESEND_API_KEY`, `MAIL_FROM` (verified sender),
`JWT_SECRET` (reuse the old one to keep existing sessions valid), `OPENROUTER_API_KEY`.

**Production (Cloudflare secrets)** — from `Nexora_UI/server`:
```bash
npx wrangler secret put DATABASE_URL
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put JWT_SECRET
npx wrangler secret put OPENROUTER_API_KEY
# MAIL_FROM can be a secret or a [vars] entry in wrangler.jsonc.
```
Non-secret config (tax rates, model, TTLs, timezone…) lives in `server/wrangler.jsonc`.

## 3. Run locally (Workers runtime)

From `Nexora_UI/`:
```bash
npm run setup        # installs web + server deps, generates Prisma client
npm run dev          # Vite SPA on :5173  +  wrangler dev (Worker API) on :8787
```
The SPA calls the Worker at `:8787` in dev (`.env.development`); same-origin `/api/v1`
in production (`.env.production`). To send real email locally, keep `EMAIL_PROVIDER=resend`
in `.dev.vars`; set it to `log` to skip sending and have the API echo `devOtp`/`resetLink`.

## 4. Deploy

From `Nexora_UI/server`:
```bash
npm run deploy       # builds the SPA (../dist) then `wrangler deploy`
```
After the first deploy you'll get a `https://nexora.<account>.workers.dev` URL. Update
two values in `server/wrangler.jsonc` to your real URL and redeploy:
- `PASSWORD_RESET_URL_BASE` → `https://<your-domain>/reset-password`
- `CORS_ORIGINS` → your domain (or leave localhost for dev; same-origin needs no CORS).

The leaderboard **Cron Trigger** (`0 18 * * *` UTC = 02:00 Asia/Manila) is registered
automatically by the deploy.

## 5. Smoke test (post-deploy)

- `GET /api/v1/health` → `{ success:true, data:{ status:"UP" } }`
- Register → receive OTP email (Resend) → verify → land in dashboard.
- Login with an existing account (carried over from your old DB).
- Forgot password → reset email → reset → login with new password.
- Open Nova AI → get a reply. Dashboard, transactions, tax, leaderboard load.
- Admin login → user list loads.

## What changed vs. the Node/Express backend

- Express → **Hono** (Workers-native); all service/business logic reused unchanged.
- Prisma over TCP → **Prisma + `@prisma/adapter-neon`** (HTTP/WebSocket to Neon).
- `jsonwebtoken` → **jose** (Web Crypto); bcryptjs unchanged; existing hashes still valid.
- nodemailer SMTP → **Resend** HTTP API (same OTP + reset email content).
- `node-cron` → **Cloudflare Cron Trigger** (`scheduled()` handler).
- Same `/api/v1` routes, envelopes, status codes, and error codes as before.
