import { Hono } from "hono"
import { z } from "zod"
import type { AppEnv } from "../auth/auth.middleware.js"
import { ok } from "../shared/apiResponse.js"
import { validateBody } from "../shared/validate.js"
import { jsonBody } from "../http/json.js"
import { requireAuth, currentUserId } from "../auth/auth.middleware.js"
import * as expenseService from "./expense.service.js"

const CATEGORIES = ["UTILITIES", "LOGISTICS", "SALARY", "RENT", "MARKETING", "OTHERS"]
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

const expenseSchema = z
  .object({
    title: z.preprocess((v) => v ?? "", z.string()),
    category: z.any(),
    amount: z.any(),
    date: z.any(),
    description: z.preprocess((v) => (v === undefined ? null : v), z.union([z.string(), z.null()])),
  })
  .superRefine((val, ctx) => {
    if (!val.title.trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["title"], message: "Title is required" })
    else if (val.title.length > 120) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["title"], message: "Title must be at most 120 characters" })

    if (val.category === undefined || val.category === null || !CATEGORIES.includes(val.category))
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["category"], message: "Category is required" })

    if (val.amount === undefined || val.amount === null)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["amount"], message: "Amount is required" })
    else if (typeof val.amount !== "number" || val.amount < 0.0001)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["amount"], message: "Amount must be greater than zero" })

    if (val.date === undefined || val.date === null || (typeof val.date === "string" && !DATE_RE.test(val.date)))
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["date"], message: "Date is required" })

    if (typeof val.description === "string" && val.description.length > 2000)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["description"], message: "Description must be at most 2000 characters" })
  })

export const expenseRouter = new Hono<AppEnv>()
expenseRouter.use("*", requireAuth)

expenseRouter.get("/", async (c) => {
  return c.json(ok(await expenseService.listExpenses(currentUserId(c))))
})

expenseRouter.post("/", async (c) => {
  const input = validateBody(expenseSchema, await jsonBody(c)) as expenseService.ExpenseInput
  return c.json(ok("Expense recorded", await expenseService.createExpense(currentUserId(c), input)), 201)
})
