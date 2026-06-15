import { Hono } from "hono"
import { z } from "zod"
import type { AppEnv } from "../auth/auth.middleware.js"
import { ok } from "../shared/apiResponse.js"
import { validateBody } from "../shared/validate.js"
import { jsonBody } from "../http/json.js"
import { requireAuth, currentUserId } from "../auth/auth.middleware.js"
import * as campers from "./campers.service.js"

const SKILL = ["ADVANCED", "INTERMEDIATE", "BEGINNER"]
const AWARDS = ["NONE", "MIP", "MDP", "MVP"]

const createBatchSchema = z
  .object({ name: z.preprocess((v) => v ?? "", z.string()) })
  .superRefine((val, ctx) => {
    if (!val.name.trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["name"], message: "Batch name is required" })
    else if (val.name.length > 120) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["name"], message: "Batch name must be 120 characters or fewer" })
  })

const intAge = z.preprocess((v) => (v === undefined || v === null ? 0 : v), z.number())
const camperSchema = z
  .object({
    name: z.preprocess((v) => v ?? "", z.string()),
    age: intAge,
    skillLevel: z.any(),
    sandoSize: z.preprocess((v) => v ?? "", z.string()),
    sandoColor: z.preprocess((v) => v ?? "", z.string()),
    pictureUrl: z.preprocess((v) => (v === undefined ? null : v), z.union([z.string(), z.null()])),
  })
  .superRefine((val, ctx) => {
    if (!val.name.trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["name"], message: "Name is required" })
    else if (val.name.length > 120) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["name"], message: "size must be between 0 and 120" })
    if (val.age < 4) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["age"], message: "Age must be at least 4" })
    else if (val.age > 99) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["age"], message: "Age must be 99 or under" })
    if (val.skillLevel === undefined || val.skillLevel === null || !SKILL.includes(val.skillLevel))
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["skillLevel"], message: "Skill level is required" })
    if (!val.sandoSize.trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["sandoSize"], message: "Sando size is required" })
    if (!val.sandoColor.trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["sandoColor"], message: "Sando color is required" })
    if (typeof val.pictureUrl === "string" && val.pictureUrl.length > 2_097_152)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["pictureUrl"], message: "size must be between 0 and 2097152" })
  })

const awardSchema = z
  .object({ award: z.any() })
  .superRefine((val, ctx) => {
    if (val.award === undefined || val.award === null || !AWARDS.includes(val.award))
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["award"], message: "Award is required" })
  })

export const camperRouter = new Hono<AppEnv>()
camperRouter.use("*", requireAuth)

camperRouter.get("/batches", async (c) => c.json(ok(await campers.listBatches(currentUserId(c)))))

camperRouter.post("/batches", async (c) => {
  const input = validateBody(createBatchSchema, await jsonBody(c)) as campers.CreateBatchInput
  return c.json(ok(await campers.createBatch(currentUserId(c), input)), 201)
})

camperRouter.delete("/batches/:batchId", async (c) => {
  await campers.deleteBatch(currentUserId(c), c.req.param("batchId"))
  return c.body(null, 204)
})

camperRouter.get("/batches/:batchId/campers", async (c) => {
  return c.json(ok(await campers.listCampers(currentUserId(c), c.req.param("batchId"))))
})

camperRouter.post("/batches/:batchId/campers", async (c) => {
  const input = validateBody(camperSchema, await jsonBody(c)) as campers.CamperInput
  return c.json(ok(await campers.createCamper(currentUserId(c), c.req.param("batchId"), input)), 201)
})

camperRouter.put("/batches/:batchId/campers/:camperId", async (c) => {
  const input = validateBody(camperSchema, await jsonBody(c)) as campers.CamperInput
  return c.json(ok(await campers.updateCamper(currentUserId(c), c.req.param("batchId"), c.req.param("camperId"), input)))
})

camperRouter.patch("/batches/:batchId/campers/:camperId/award", async (c) => {
  const input = validateBody(awardSchema, await jsonBody(c)) as { award: campers.Award }
  return c.json(ok(await campers.toggleAward(currentUserId(c), c.req.param("batchId"), c.req.param("camperId"), input.award)))
})

camperRouter.delete("/batches/:batchId/campers/:camperId", async (c) => {
  await campers.deleteCamper(currentUserId(c), c.req.param("batchId"), c.req.param("camperId"))
  return c.body(null, 204)
})
