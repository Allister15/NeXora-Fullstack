# Nexora backend — Cloudflare Worker (Hono + Prisma/Neon + Resend)

The Nexora API runs as a single **Cloudflare Worker** using **Hono**, with **Prisma over
the Neon serverless driver** for Postgres and **Resend** for email — so the whole app
(SPA + API) deploys to Cloudflare alone. Same `/api/v1` contract, envelopes, status codes,
and error codes as the previous Express backend; all service/business logic is reused.

- Entry: `src/worker.ts` (fetch → Hono app; scheduled → leaderboard cron)
- App + routing/error envelope: `src/app.ts`
- DB: `src/db/prisma.ts` (`@prisma/adapter-neon`)
- Auth: `src/auth/jwt.ts` (jose / Web Crypto), `src/auth/password.ts` (bcryptjs)
- Email: `src/auth/email/emailService.ts` (Resend)
- Config: `src/config/env.ts` (reads `process.env`, populated by Wrangler vars/secrets)
- Cloudflare config: `wrangler.jsonc`

## Commands (run from this `server/` folder)

```bash
npm run typecheck        # tsc --noEmit
npm run dry-run          # wrangler bundle without deploying (offline build check)
npm run dev              # wrangler dev — Worker API on http://localhost:8787
npm run deploy           # builds the SPA (../dist) then `wrangler deploy`
```

For the full local stack (SPA + API together) run `npm run dev` from `Nexora_UI/`.

## Config

- Non-secret vars live in `wrangler.jsonc`.
- Secrets are NOT committed: local in `server/.dev.vars`, production via
  `wrangler secret put <NAME>` (DATABASE_URL, RESEND_API_KEY, JWT_SECRET,
  OPENROUTER_API_KEY).

See **`../DEPLOY.md`** for the complete Neon + Resend + Cloudflare setup, data migration,
and smoke-test checklist.
