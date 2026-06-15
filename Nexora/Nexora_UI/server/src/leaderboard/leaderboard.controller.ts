import { Hono } from "hono"
import type { AppEnv } from "../auth/auth.middleware.js"
import { ok } from "../shared/apiResponse.js"
import { requireAuth, currentUserId } from "../auth/auth.middleware.js"
import * as leaderboard from "./leaderboard.service.js"

export const leaderboardRouter = new Hono<AppEnv>()
leaderboardRouter.use("*", requireAuth)

leaderboardRouter.get("/top", async (c) => {
  const limitRaw = c.req.query("limit")
  const limit = limitRaw !== undefined ? Number(limitRaw) : 10
  const scope = c.req.query("scope") ?? ""
  const safeLimit = Number.isFinite(limit) ? limit : 10
  if (!scope || !scope.trim()) {
    return c.json(ok(await leaderboard.getTop(safeLimit)))
  }
  return c.json(ok(await leaderboard.getTopByScope(leaderboard.parseScope(scope), safeLimit)))
})

leaderboardRouter.get("/me", async (c) => {
  const scope = c.req.query("scope") ?? ""
  const userId = currentUserId(c)
  if (!scope || !scope.trim()) {
    return c.json(ok(await leaderboard.getForUser(userId)))
  }
  return c.json(ok(await leaderboard.getForUserByScope(userId, leaderboard.parseScope(scope))))
})
