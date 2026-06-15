import { Hono } from "hono"
import { z } from "zod"
import type { AppEnv } from "../auth/auth.middleware.js"
import { ok } from "../shared/apiResponse.js"
import { validateBody } from "../shared/validate.js"
import { jsonBody } from "../http/json.js"
import { requireAuth } from "../auth/auth.middleware.js"
import { Decimal, toNum, HALF_UP } from "../shared/money.js"
import { BusinessRuleException } from "../shared/errors.js"

// MarginCalculateRequest: cost NotNull/>=0.0001, margin NotNull/[0.0, 0.9999].
const marginSchema = z
  .object({ cost: z.any(), margin: z.any() })
  .superRefine((val, ctx) => {
    if (val.cost === undefined || val.cost === null)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["cost"], message: "must not be null" })
    else if (typeof val.cost !== "number" || val.cost < 0.0001)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["cost"], message: "must be greater than or equal to 0.0001" })
    if (val.margin === undefined || val.margin === null)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["margin"], message: "must not be null" })
    else if (typeof val.margin !== "number" || val.margin < 0.0)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["margin"], message: "must be greater than or equal to 0.0" })
    else if (val.margin > 0.9999)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["margin"], message: "must be less than or equal to 0.9999" })
  })

// sellingPrice = cost / (1 - margin), scale 4 HALF_UP (MarginPricingStrategy).
function calculateSellingPrice(cost: number, marginRate: number): Decimal {
  const c = new Decimal(cost)
  const m = new Decimal(marginRate)
  if (c.lessThanOrEqualTo(0)) throw new BusinessRuleException("Cost must be greater than zero")
  if (m.lessThan(0) || m.greaterThanOrEqualTo(1))
    throw new BusinessRuleException("Margin must be between 0 (inclusive) and 1 (exclusive)")
  return c.div(new Decimal(1).minus(m)).toDecimalPlaces(4, HALF_UP)
}

export const marginRouter = new Hono<AppEnv>()
marginRouter.use("*", requireAuth)

marginRouter.post("/calculate", async (c) => {
  const input = validateBody(marginSchema, await jsonBody(c)) as { cost: number; margin: number }
  const price = calculateSellingPrice(input.cost, input.margin)
  return c.json(ok({ cost: input.cost, margin: input.margin, suggestedSellingPrice: toNum(price) }))
})
