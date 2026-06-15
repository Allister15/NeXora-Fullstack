import { Hono } from "hono"
import { z } from "zod"
import type { AppEnv } from "../auth/auth.middleware.js"
import { ok } from "../shared/apiResponse.js"
import { validateBody } from "../shared/validate.js"
import { jsonBody } from "../http/json.js"
import { requireAuth, currentUserId } from "../auth/auth.middleware.js"
import * as saleService from "./sale.service.js"

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const int = z.preprocess((v) => (v === undefined || v === null ? 0 : v), z.number())

const createSaleSchema = z
  .object({
    transactionDate: z.any(),
    productId: z.any(),
    quantity: int,
    sellingPrice: z.any(),
  })
  .superRefine((val, ctx) => {
    if (val.transactionDate === undefined || val.transactionDate === null || (typeof val.transactionDate === "string" && !DATE_RE.test(val.transactionDate)))
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["transactionDate"], message: "Transaction date is required" })
    if (val.productId === undefined || val.productId === null || typeof val.productId !== "string")
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["productId"], message: "Product id is required" })
    if (val.quantity < 1)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["quantity"], message: "Quantity must be at least 1" })
    if (val.sellingPrice === undefined || val.sellingPrice === null)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["sellingPrice"], message: "Selling price is required" })
    else if (typeof val.sellingPrice !== "number" || val.sellingPrice < 0.0001)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["sellingPrice"], message: "Selling price must be greater than zero" })
  })

export const saleRouter = new Hono<AppEnv>()
saleRouter.use("*", requireAuth)

saleRouter.get("/", async (c) => {
  return c.json(ok(await saleService.listSales(currentUserId(c))))
})

saleRouter.post("/", async (c) => {
  const input = validateBody(createSaleSchema, await jsonBody(c)) as saleService.CreateSaleInput
  return c.json(ok("Sale recorded", await saleService.recordSale(currentUserId(c), input)), 201)
})
