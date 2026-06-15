import { Hono } from "hono"
import type { AppEnv } from "../auth/auth.middleware.js"
import { ok } from "../shared/apiResponse.js"
import { requireAdmin } from "../auth/auth.middleware.js"
import * as admin from "./admin.service.js"

// /api/v1/admin/** — ADMIN only (mirrors SecurityConfig hasRole("ADMIN")).
export const adminRouter = new Hono<AppEnv>()
adminRouter.use("*", requireAdmin)

adminRouter.get("/users", async (c) => c.json(ok(await admin.listUsers())))

adminRouter.get("/users/:id", async (c) => c.json(ok(await admin.getUser(c.req.param("id")))))

adminRouter.patch("/users/:id/suspend", async (c) => c.json(ok("User suspended", await admin.suspendUser(c.req.param("id")))))

adminRouter.patch("/users/:id/reactivate", async (c) => c.json(ok("User reactivated", await admin.reactivateUser(c.req.param("id")))))

adminRouter.patch("/users/:id/ban", async (c) => c.json(ok("User banned", await admin.banUser(c.req.param("id")))))

adminRouter.patch("/users/:id/unban", async (c) => c.json(ok("User unbanned", await admin.unbanUser(c.req.param("id")))))

adminRouter.delete("/users/:id", async (c) => c.json(ok("User soft-deleted", await admin.softDeleteUser(c.req.param("id")))))

adminRouter.post("/users/:id/suspicious-activity/scan", async (c) =>
  c.json(ok("Suspicious-activity scan complete", await admin.scanUser(c.req.param("id")))),
)

adminRouter.get("/users/:id/suspicious-activity", async (c) =>
  c.json(ok(await admin.getActivityLogs(c.req.param("id")))),
)
