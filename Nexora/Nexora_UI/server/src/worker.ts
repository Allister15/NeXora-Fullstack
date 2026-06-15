import { createApp } from "./app.js"
import { rebuildLeaderboard } from "./leaderboard/leaderboard.service.js"
import { prismaStore, createPrismaClient } from "./db/prisma.js"

// Cloudflare Worker entry. /api/* is handled by the Hono app; everything else is
// served from the static-asset binding (the built Vite SPA), with SPA fallback.
// The scheduled() handler is driven by the Cron Trigger (leaderboard rebuild).

type Env = {
  ASSETS: { fetch: (req: Request) => Promise<Response> }
}

const app = createApp()

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname.startsWith("/api/")) {
      return app.fetch(request, env as unknown as Record<string, unknown>, ctx)
    }
    return env.ASSETS.fetch(request)
  },

  // Cron Trigger → leaderboard rebuild (mirrors LeaderboardScheduler).
  async scheduled(_event: ScheduledController, _env: Env, ctx: ExecutionContext): Promise<void> {
    const client = createPrismaClient()
    const run = prismaStore
      .run(client, () => rebuildLeaderboard())
      .finally(() => client.$disconnect().catch(() => {}))
    ctx.waitUntil(run)
  },
}
