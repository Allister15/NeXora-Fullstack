import { Hono } from "hono"
import type { AppEnv } from "../auth/auth.middleware.js"
import { ok } from "../shared/apiResponse.js"
import { requireAuth, currentUserId } from "../auth/auth.middleware.js"
import * as notificationService from "./notification.service.js"

export const notificationRouter = new Hono<AppEnv>()
notificationRouter.use("*", requireAuth)

notificationRouter.get("/", async (c) => {
  return c.json(ok(await notificationService.listForCurrentUser(currentUserId(c))))
})

notificationRouter.patch("/:id/read", async (c) => {
  return c.json(ok("Notification marked as read", await notificationService.markAsRead(currentUserId(c), c.req.param("id"))))
})
