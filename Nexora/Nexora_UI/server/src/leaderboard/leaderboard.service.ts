import { randomUUID } from "node:crypto"
import { prisma } from "../db/prisma.js"
import { Decimal, D, toNum } from "../shared/money.js"
import { BusinessRuleException } from "../shared/errors.js"
import { businessToday, addDays, firstOfMonth, endOfMonth, firstOfYear, lastOfYear, yearOf } from "../shared/businessDate.js"

export type LeaderboardScope = "DAILY" | "MONTHLY" | "YEARLY" | "OVERALL"

export type LeaderboardEntryResponse = {
  id: string
  userId: string
  score: number
  rank: number
  displayName: string
}

type UserRow = {
  id: string
  email: string
  owner_name: string
  business_name: string
}

export function parseScope(value: string): LeaderboardScope {
  const upper = value.trim().toUpperCase()
  if (upper === "DAILY" || upper === "MONTHLY" || upper === "YEARLY" || upper === "OVERALL") {
    return upper
  }
  throw new BusinessRuleException(`Unknown leaderboard scope: ${value}`)
}

function resolveDisplayName(u: UserRow): string {
  if (u.business_name && u.business_name.trim()) return u.business_name
  if (u.owner_name && u.owner_name.trim()) return u.owner_name
  return u.email
}

// Scoring window per scope (DAILY = yesterday, the window the cron job ranks on).
function windowFor(scope: LeaderboardScope): { start: Date; end: Date } {
  const today = businessToday()
  switch (scope) {
    case "DAILY": {
      const y = addDays(today, -1)
      return { start: y, end: y }
    }
    case "MONTHLY":
      return { start: firstOfMonth(today), end: endOfMonth(today) }
    case "YEARLY":
      return { start: firstOfYear(yearOf(today)), end: lastOfYear(yearOf(today)) }
    case "OVERALL":
      return { start: new Date(Date.UTC(1970, 0, 1)), end: new Date(Date.UTC(9999, 11, 31)) }
  }
}

// Net profit (sales profit − expenses) over [start, end].
async function netProfit(userId: string, start: Date, end: Date): Promise<Decimal> {
  const [saleAgg, expenseAgg] = await Promise.all([
    prisma.transactions.aggregate({ _sum: { profit: true }, where: { user_id: userId, date: { gte: start, lte: end } } }),
    prisma.expenses.aggregate({ _sum: { amount: true }, where: { user_id: userId, date: { gte: start, lte: end } } }),
  ])
  const profit = saleAgg._sum.profit ? D(saleAgg._sum.profit) : new Decimal(0)
  const expenses = expenseAgg._sum.amount ? D(expenseAgg._sum.amount) : new Decimal(0)
  return profit.minus(expenses)
}

async function eligibleUsers(): Promise<UserRow[]> {
  return (await prisma.users.findMany({
    where: { banned: false, deleted: false, role: "USER" },
    orderBy: { created_at: "asc" },
    select: { id: true, email: true, owner_name: true, business_name: true },
  })) as unknown as UserRow[]
}

type Ranked = { user: UserRow; score: Decimal; rank: number }

async function rankForScope(scope: LeaderboardScope): Promise<Ranked[]> {
  const { start, end } = windowFor(scope)
  const users = await eligibleUsers()
  const scored = await Promise.all(users.map(async (user) => ({ user, score: await netProfit(user.id, start, end) })))
  // Highest score first; stable for ties (preserves created_at order).
  scored.sort((a, b) => b.score.comparedTo(a.score))
  return scored.map((s, i) => ({ user: s.user, score: s.score, rank: i + 1 }))
}

// ── Cached (cron-built) reads ────────────────────────────────────────────────
export async function getTop(limit: number): Promise<LeaderboardEntryResponse[]> {
  const rows = await prisma.leaderboard_entries.findMany({
    orderBy: { rank: "asc" },
    take: Math.max(1, limit),
    include: { users: { select: { id: true, email: true, owner_name: true, business_name: true } } },
  })
  return rows.map((e) => ({
    id: e.id,
    userId: (e as any).users.id,
    score: toNum(D(e.score)),
    rank: e.rank,
    displayName: resolveDisplayName((e as any).users),
  }))
}

export async function getForUser(userId: string): Promise<LeaderboardEntryResponse | null> {
  const e = await prisma.leaderboard_entries.findUnique({
    where: { user_id: userId },
    include: { users: { select: { id: true, email: true, owner_name: true, business_name: true } } },
  })
  if (!e) return null
  return {
    id: e.id,
    userId: (e as any).users.id,
    score: toNum(D(e.score)),
    rank: e.rank,
    displayName: resolveDisplayName((e as any).users),
  }
}

// ── Live (scope-aware) reads ─────────────────────────────────────────────────
export async function getTopByScope(scope: LeaderboardScope, limit: number): Promise<LeaderboardEntryResponse[]> {
  const ranked = await rankForScope(scope)
  return ranked.slice(0, Math.max(1, limit)).map((r) => ({
    id: r.user.id,
    userId: r.user.id,
    score: toNum(r.score),
    rank: r.rank,
    displayName: resolveDisplayName(r.user),
  }))
}

export async function getForUserByScope(userId: string, scope: LeaderboardScope): Promise<LeaderboardEntryResponse | null> {
  const ranked = await rankForScope(scope)
  const r = ranked.find((x) => x.user.id === userId)
  if (!r) return null
  return { id: r.user.id, userId: r.user.id, score: toNum(r.score), rank: r.rank, displayName: resolveDisplayName(r.user) }
}

// ── Cron rebuild (DAILY / yesterday window, the @Primary strategy) ────────────
export async function rebuildLeaderboard(): Promise<void> {
  const ranked = await rankForScope("DAILY")
  for (const r of ranked) {
    const existing = await prisma.leaderboard_entries.findUnique({ where: { user_id: r.user.id } })
    if (existing) {
      await prisma.leaderboard_entries.update({
        where: { id: existing.id },
        data: { score: r.score, rank: r.rank, updated_at: new Date() },
      })
    } else {
      const now = new Date()
      await prisma.leaderboard_entries.create({
        data: { id: randomUUID(), created_at: now, updated_at: now, user_id: r.user.id, score: r.score, rank: r.rank },
      })
    }
  }
}
