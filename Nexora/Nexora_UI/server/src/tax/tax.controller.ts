import { Hono } from "hono"
import { z } from "zod"
import type { AppEnv } from "../auth/auth.middleware.js"
import { ok } from "../shared/apiResponse.js"
import { validateBody } from "../shared/validate.js"
import { jsonBody } from "../http/json.js"
import { requireAuth, currentUserId } from "../auth/auth.middleware.js"
import * as taxService from "./tax.service.js"

// UpdateTaxProfileRequest — enums + non-negative asset value, messages matched to Jakarta.
const updateTaxProfileSchema = z
  .object({
    entityType: z.any(),
    taxRegime: z.any(),
    vatRegistered: z.preprocess((v) => v ?? false, z.boolean()),
    assetValue: z.any(),
  })
  .superRefine((val, ctx) => {
    if (val.entityType === undefined || val.entityType === null) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["entityType"], message: "Entity type is required" })
    } else if (!["INDIVIDUAL", "CORPORATION", "BMBE"].includes(val.entityType)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["entityType"], message: "Entity type is required" })
    }
    if (val.taxRegime === undefined || val.taxRegime === null) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["taxRegime"], message: "Tax regime is required" })
    } else if (!["VAT_12", "PERCENTAGE_3", "FLAT_8", "GRADUATED_OSD", "GRADUATED_ITEMIZED"].includes(val.taxRegime)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["taxRegime"], message: "Tax regime is required" })
    }
    if (val.assetValue === undefined || val.assetValue === null) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["assetValue"], message: "Asset value is required" })
    } else if (typeof val.assetValue !== "number" || val.assetValue < 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["assetValue"], message: "Asset value cannot be negative" })
    }
  })

export const taxRouter = new Hono<AppEnv>()
taxRouter.use("*", requireAuth)

taxRouter.get("/profile", async (c) => {
  return c.json(ok(await taxService.getProfile(currentUserId(c))))
})

taxRouter.put("/profile", async (c) => {
  const input = validateBody(updateTaxProfileSchema, await jsonBody(c))
  const result = await taxService.updateProfile(currentUserId(c), input as taxService.UpdateTaxProfileInput)
  return c.json(ok("Tax profile updated", result))
})
