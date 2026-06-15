import { Hono } from "hono"
import { z } from "zod"
import type { AppEnv } from "../auth/auth.middleware.js"
import { ok } from "../shared/apiResponse.js"
import { validateBody } from "../shared/validate.js"
import { jsonBody } from "../http/json.js"
import { requireAuth, currentUserId } from "../auth/auth.middleware.js"
import * as aiService from "./ai.service.js"

// ChatRequest: prompt NotBlank/<=4000, optional sessionId (UUID).
const chatSchema = z
  .object({
    prompt: z.preprocess((v) => v ?? "", z.string()),
    sessionId: z.preprocess((v) => (v === undefined || v === null || v === "" ? undefined : v), z.string().uuid().optional()),
  })
  .superRefine((val, ctx) => {
    if (!val.prompt.trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["prompt"], message: "must not be blank" })
    else if (val.prompt.length > 4000) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["prompt"], message: "size must be between 0 and 4000" })
  })

export const aiRouter = new Hono<AppEnv>()
aiRouter.use("*", requireAuth)

aiRouter.post("/chat", async (c) => {
  const input = validateBody(chatSchema, await jsonBody(c))
  return c.json(ok("Chat response generated", await aiService.chat(currentUserId(c), input.prompt, input.sessionId)))
})

aiRouter.get("/history", async (c) => {
  const sessionId = c.req.query("sessionId") || undefined
  return c.json(ok(await aiService.getHistory(currentUserId(c), sessionId)))
})
