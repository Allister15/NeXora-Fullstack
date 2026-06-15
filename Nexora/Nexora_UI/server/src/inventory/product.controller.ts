import { Hono } from "hono"
import { z } from "zod"
import type { AppEnv } from "../auth/auth.middleware.js"
import { ok } from "../shared/apiResponse.js"
import { validateBody } from "../shared/validate.js"
import { jsonBody } from "../http/json.js"
import { requireAuth, currentUserId } from "../auth/auth.middleware.js"
import * as productService from "./product.service.js"

const int = (def: number) => z.preprocess((v) => (v === undefined || v === null ? def : v), z.number())
const optStr = z.preprocess((v) => (v === undefined ? null : v), z.union([z.string(), z.null()]))

const productSchema = z
  .object({
    name: z.preprocess((v) => v ?? "", z.string()),
    sku: z.preprocess((v) => v ?? "", z.string()),
    costPrice: z.any(),
    sellingPrice: z.any(),
    quantity: int(0),
    minimumThreshold: int(0),
    category: optStr,
    description: optStr,
  })
  .superRefine((val, ctx) => {
    if (!val.name.trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["name"], message: "Name is required" })
    else if (val.name.length > 120) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["name"], message: "Name must be at most 120 characters" })
    if (!val.sku.trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["sku"], message: "SKU is required" })
    else if (val.sku.length > 64) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["sku"], message: "SKU must be at most 64 characters" })
    if (typeof val.costPrice !== "number" || val.costPrice < 0.0001)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["costPrice"], message: "Cost price must be greater than zero" })
    if (typeof val.sellingPrice !== "number" || val.sellingPrice < 0.0001)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["sellingPrice"], message: "Selling price must be greater than zero" })
    if (val.quantity < 0) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["quantity"], message: "Quantity must be zero or greater" })
    if (val.minimumThreshold < 0) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["minimumThreshold"], message: "Minimum threshold must be zero or greater" })
    if (typeof val.category === "string" && val.category.length > 80)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["category"], message: "Category must be at most 80 characters" })
    if (typeof val.description === "string" && val.description.length > 2000)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["description"], message: "Description must be at most 2000 characters" })
  })

const restockSchema = z
  .object({ quantity: int(0) })
  .superRefine((val, ctx) => {
    if (val.quantity < 1) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["quantity"], message: "Restock quantity must be at least 1" })
  })

export const productRouter = new Hono<AppEnv>()
productRouter.use("*", requireAuth)

productRouter.get("/", async (c) => {
  return c.json(ok(await productService.listProducts(currentUserId(c))))
})

productRouter.get("/:id", async (c) => {
  return c.json(ok(await productService.getProduct(currentUserId(c), c.req.param("id"))))
})

productRouter.post("/", async (c) => {
  const input = validateBody(productSchema, await jsonBody(c)) as productService.ProductInput
  return c.json(ok("Product created", await productService.createProduct(currentUserId(c), input)), 201)
})

productRouter.put("/:id", async (c) => {
  const input = validateBody(productSchema, await jsonBody(c)) as productService.ProductInput
  return c.json(ok("Product updated", await productService.updateProduct(currentUserId(c), c.req.param("id"), input)))
})

productRouter.patch("/:id/restock", async (c) => {
  const input = validateBody(restockSchema, await jsonBody(c))
  return c.json(ok("Stock increased", await productService.restockProduct(currentUserId(c), c.req.param("id"), input.quantity)))
})

productRouter.delete("/:id", async (c) => {
  await productService.deleteProduct(currentUserId(c), c.req.param("id"))
  return c.json(ok("Product deleted", null))
})
