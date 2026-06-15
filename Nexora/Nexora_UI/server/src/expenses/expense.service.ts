import { randomUUID } from "node:crypto"
import { prisma } from "../db/prisma.js"
import { Decimal, toNum, toLocalDate, parseLocalDate } from "../shared/money.js"
import { ResourceNotFoundException } from "../shared/errors.js"

export type ExpenseCategory = "UTILITIES" | "LOGISTICS" | "SALARY" | "RENT" | "MARKETING" | "OTHERS"

type ExpenseRow = {
  id: string
  title: string
  category: string
  amount: Decimal
  date: Date
  description: string | null
  created_at: Date
}

export type ExpenseResponse = {
  id: string
  title: string
  category: string
  amount: number
  date: string
  description: string | null
  createdAt: Date
}

export type ExpenseInput = {
  title: string
  category: ExpenseCategory
  amount: number
  date: string
  description?: string | null
}

function toResponse(e: ExpenseRow): ExpenseResponse {
  return {
    id: e.id,
    title: e.title,
    category: e.category,
    amount: toNum(e.amount),
    date: toLocalDate(e.date),
    description: e.description,
    createdAt: e.created_at,
  }
}

function trimToNull(v?: string | null): string | null {
  if (v === undefined || v === null) return null
  const t = v.trim()
  return t === "" ? null : t
}

export async function listExpenses(userId: string): Promise<ExpenseResponse[]> {
  const rows = (await prisma.expenses.findMany({
    where: { user_id: userId },
    orderBy: { date: "desc" },
  })) as unknown as ExpenseRow[]
  return rows.map(toResponse)
}

export async function createExpense(userId: string, input: ExpenseInput): Promise<ExpenseResponse> {
  const user = await prisma.users.findUnique({ where: { id: userId } })
  if (!user) throw new ResourceNotFoundException("User", userId)

  const now = new Date()
  const created = (await prisma.expenses.create({
    data: {
      id: randomUUID(),
      created_at: now,
      updated_at: now,
      user_id: userId,
      title: input.title.trim(),
      amount: new Decimal(input.amount),
      category: input.category,
      date: parseLocalDate(input.date),
      description: trimToNull(input.description),
    },
  })) as unknown as ExpenseRow
  return toResponse(created)
}
