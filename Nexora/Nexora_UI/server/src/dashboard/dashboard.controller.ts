import { Hono } from "hono"
import type { AppEnv } from "../auth/auth.middleware.js"
import { ok } from "../shared/apiResponse.js"
import { requireAuth, currentUserId } from "../auth/auth.middleware.js"
import * as dashboard from "./dashboard.service.js"

export const dashboardRouter = new Hono<AppEnv>()
dashboardRouter.use("*", requireAuth)

dashboardRouter.get("/", async (c) => c.json(ok(await dashboard.getDashboard(currentUserId(c)))))

dashboardRouter.get("/compare", async (c) => {
  const monthA = c.req.query("monthA") ?? ""
  const monthB = c.req.query("monthB") ?? ""
  return c.json(ok(await dashboard.compareMonths(currentUserId(c), monthA, monthB)))
})

dashboardRouter.get("/periods", async (c) => c.json(ok(await dashboard.getPeriodSummary(currentUserId(c)))))

dashboardRouter.get("/trends", async (c) => c.json(ok(await dashboard.getTrends(currentUserId(c)))))

dashboardRouter.get("/periods/year", async (c) => c.json(ok(await dashboard.getYearlyPeriod(currentUserId(c)))))

dashboardRouter.get("/trends/yearly", async (c) => c.json(ok(await dashboard.getYearlyTrend(currentUserId(c)))))

dashboardRouter.get("/expenses/breakdown", async (c) => c.json(ok(await dashboard.getExpenseBreakdown(currentUserId(c)))))

dashboardRouter.get("/products/breakdown", async (c) => {
  const topN = Number(c.req.query("topN") ?? 6)
  return c.json(ok(await dashboard.getProductBreakdown(currentUserId(c), Number.isFinite(topN) ? topN : 6)))
})

dashboardRouter.get("/revenue-profit-overview", async (c) => {
  const months = Number(c.req.query("months") ?? 12)
  return c.json(ok(await dashboard.getRevenueProfitOverview(currentUserId(c), Number.isFinite(months) ? months : 12)))
})

dashboardRouter.get("/tax-summary", async (c) => c.json(ok(await dashboard.getTaxSummary(currentUserId(c)))))
