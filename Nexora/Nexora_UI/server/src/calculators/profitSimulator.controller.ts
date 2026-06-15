import { Hono } from "hono"
import { z } from "zod"
import type { AppEnv } from "../auth/auth.middleware.js"
import { ok } from "../shared/apiResponse.js"
import { validateBody } from "../shared/validate.js"
import { jsonBody } from "../http/json.js"
import { requireAuth } from "../auth/auth.middleware.js"
import { Decimal, toNum, HALF_UP } from "../shared/money.js"

// ProfitSimulationRequest: productCost/sellingPrice/fixedExpenses NotNull/>=0.0, unitsSold Min 0.
const int = z.preprocess((v) => (v === undefined || v === null ? 0 : v), z.number())
const profitSchema = z
  .object({ productCost: z.any(), sellingPrice: z.any(), unitsSold: int, fixedExpenses: z.any() })
  .superRefine((val, ctx) => {
    const money = (key: "productCost" | "sellingPrice" | "fixedExpenses") => {
      const v = (val as Record<string, unknown>)[key]
      if (v === undefined || v === null) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [key], message: "must not be null" })
      else if (typeof v !== "number" || v < 0.0) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [key], message: "must be greater than or equal to 0.0" })
    }
    money("productCost")
    money("sellingPrice")
    money("fixedExpenses")
    if (val.unitsSold < 0) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["unitsSold"], message: "must be greater than or equal to 0" })
  })

function s2(v: Decimal): number {
  return toNum(v.toDecimalPlaces(2, HALF_UP))
}

export const profitSimulatorRouter = new Hono<AppEnv>()
profitSimulatorRouter.use("*", requireAuth)

profitSimulatorRouter.post("/calculate", async (c) => {
  const input = validateBody(profitSchema, await jsonBody(c)) as {
    productCost: number
    sellingPrice: number
    unitsSold: number
    fixedExpenses: number
  }
  const units = new Decimal(input.unitsSold)
  const price = new Decimal(input.sellingPrice)
  const cost = new Decimal(input.productCost)

  const revenue = price.times(units)
  const totalCost = cost.times(units).plus(input.fixedExpenses)
  const netProfit = revenue.minus(totalCost)
  const marginPercent = price.isZero()
    ? new Decimal(0)
    : price.minus(cost).div(price).toDecimalPlaces(6, HALF_UP).times(100)

  return c.json(
    ok({
      revenue: s2(revenue),
      totalCost: s2(totalCost),
      netProfit: s2(netProfit),
      marginPercent: s2(marginPercent),
    }),
  )
})
