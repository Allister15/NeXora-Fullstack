import { randomUUID } from "node:crypto"
import { prisma } from "../db/prisma.js"
import { Decimal, D } from "../shared/money.js"
import { ResourceNotFoundException, NexoraError, ForbiddenException } from "../shared/errors.js"
import { ymd } from "../shared/businessDate.js"

// Admin domain errors (codes match the Spring exceptions).
class ProtectedAdminAccountException extends ForbiddenException {
  constructor() {
    super("Administrator accounts cannot be suspended, banned, or deleted")
  }
}
class UserAlreadySuspendedException extends NexoraError {
  constructor(id: string) {
    super(`User is already suspended: ${id}`, "USER_ALREADY_SUSPENDED")
  }
}
class UserAlreadyBannedException extends NexoraError {
  constructor(id: string) {
    super(`User is already banned: ${id}`, "USER_ALREADY_BANNED")
  }
}
class UserNotSuspendedException extends NexoraError {
  constructor(id: string) {
    super(`User is not suspended: ${id}`, "USER_NOT_SUSPENDED")
  }
}
class UserNotBannedException extends NexoraError {
  constructor(id: string) {
    super(`User is not banned: ${id}`, "USER_NOT_BANNED")
  }
}

type UserRow = {
  id: string
  email: string
  owner_name: string
  business_name: string
  role: string
  suspended: boolean
  banned: boolean
  deleted: boolean
  created_at: Date
}

export type AdminUserResponse = {
  id: string
  email: string
  ownerName: string
  businessName: string
  role: string
  suspended: boolean
  banned: boolean
  deleted: boolean
  createdAt: Date
}

function toResponse(u: UserRow): AdminUserResponse {
  return {
    id: u.id,
    email: u.email,
    ownerName: u.owner_name,
    businessName: u.business_name,
    role: u.role,
    suspended: u.suspended,
    banned: u.banned,
    deleted: u.deleted,
    createdAt: u.created_at,
  }
}

async function findUser(userId: string): Promise<UserRow> {
  const u = (await prisma.users.findUnique({ where: { id: userId } })) as unknown as UserRow | null
  if (!u) throw new ResourceNotFoundException("User", userId)
  return u
}

function protectAdminAccount(u: UserRow): void {
  if (u.role === "ADMIN") throw new ProtectedAdminAccountException()
}

export async function listUsers(): Promise<AdminUserResponse[]> {
  const rows = (await prisma.users.findMany()) as unknown as UserRow[]
  return rows.map(toResponse)
}

export async function getUser(userId: string): Promise<AdminUserResponse> {
  return toResponse(await findUser(userId))
}

export async function suspendUser(userId: string): Promise<AdminUserResponse> {
  const user = await findUser(userId)
  protectAdminAccount(user)
  if (user.suspended) throw new UserAlreadySuspendedException(userId)
  return toResponse((await prisma.users.update({ where: { id: userId }, data: { suspended: true, updated_at: new Date() } })) as unknown as UserRow)
}

export async function reactivateUser(userId: string): Promise<AdminUserResponse> {
  const user = await findUser(userId)
  if (!user.suspended) throw new UserNotSuspendedException(userId)
  return toResponse((await prisma.users.update({ where: { id: userId }, data: { suspended: false, updated_at: new Date() } })) as unknown as UserRow)
}

export async function banUser(userId: string): Promise<AdminUserResponse> {
  const user = await findUser(userId)
  protectAdminAccount(user)
  if (user.banned) throw new UserAlreadyBannedException(userId)
  return toResponse((await prisma.users.update({ where: { id: userId }, data: { banned: true, updated_at: new Date() } })) as unknown as UserRow)
}

export async function unbanUser(userId: string): Promise<AdminUserResponse> {
  const user = await findUser(userId)
  if (!user.banned) throw new UserNotBannedException(userId)
  return toResponse((await prisma.users.update({ where: { id: userId }, data: { banned: false, updated_at: new Date() } })) as unknown as UserRow)
}

export async function softDeleteUser(userId: string): Promise<AdminUserResponse> {
  const user = await findUser(userId)
  protectAdminAccount(user)
  return toResponse((await prisma.users.update({ where: { id: userId }, data: { deleted: true, updated_at: new Date() } })) as unknown as UserRow)
}

// ── Moderation ───────────────────────────────────────────────────────────────
export type Severity = "LOW" | "MEDIUM" | "HIGH"
export type SuspicionResult = { flagged: boolean; severity: Severity | null; reason: string | null }
export type SuspiciousActivityLogResponse = {
  id: string
  userId: string
  reason: string
  severity: string
  createdAt: Date
}

const SPAM_PER_MINUTE = 100
const REVENUE_SPIKE_MULTIPLIER = new Decimal(10)

type SaleForScan = { created_at: Date; date: Date; quantity: number; revenue: Decimal; product_id: string; product_quantity: number }

async function loadSalesForScan(userId: string): Promise<SaleForScan[]> {
  const rows = await prisma.transactions.findMany({
    where: { user_id: userId },
    include: { products: { select: { quantity: true } } },
  })
  return rows.map((r) => ({
    created_at: r.created_at,
    date: r.date,
    quantity: r.quantity,
    revenue: D(r.revenue),
    product_id: r.product_id,
    product_quantity: (r as any).products.quantity as number,
  }))
}

function detectSpam(sales: SaleForScan[]): SuspicionResult {
  const perMinute = new Map<number, number>()
  for (const s of sales) {
    if (!s.created_at) continue
    const minute = Math.floor(s.created_at.getTime() / 60000)
    const count = (perMinute.get(minute) ?? 0) + 1
    perMinute.set(minute, count)
    if (count > SPAM_PER_MINUTE) {
      return { flagged: true, severity: "HIGH", reason: `More than ${SPAM_PER_MINUTE} transactions in one minute` }
    }
  }
  return { flagged: false, severity: null, reason: null }
}

function detectInventoryAnomalies(sales: SaleForScan[]): SuspicionResult {
  for (const s of sales) {
    if (s.quantity <= 0 || s.product_quantity < 0) {
      return { flagged: true, severity: "MEDIUM", reason: "Inventory inconsistency: non-positive sale quantity or negative stock" }
    }
  }
  return { flagged: false, severity: null, reason: null }
}

function detectAbnormalRevenue(sales: SaleForScan[]): SuspicionResult {
  const daily = new Map<string, Decimal>()
  for (const s of sales) {
    const key = ymd(s.date)
    daily.set(key, (daily.get(key) ?? new Decimal(0)).plus(s.revenue))
  }
  let previous: Decimal | null = null
  for (const key of [...daily.keys()].sort()) {
    const revenue = daily.get(key)!
    if (previous && previous.greaterThan(0) && revenue.greaterThan(previous.times(REVENUE_SPIKE_MULTIPLIER))) {
      return { flagged: true, severity: "HIGH", reason: "Daily revenue spike above 1000%" }
    }
    previous = revenue
  }
  return { flagged: false, severity: null, reason: null }
}

function detectDuplicateTransactions(sales: SaleForScan[]): SuspicionResult {
  const fingerprints = new Map<string, number>()
  for (const s of sales) {
    const fp = `${s.product_id}|${s.revenue.toString()}|${ymd(s.date)}`
    const count = (fingerprints.get(fp) ?? 0) + 1
    fingerprints.set(fp, count)
    if (count > 1) {
      return { flagged: true, severity: "MEDIUM", reason: "Duplicate transaction pattern detected" }
    }
  }
  return { flagged: false, severity: null, reason: null }
}

export async function scanUser(userId: string): Promise<SuspicionResult[]> {
  const exists = await prisma.users.findUnique({ where: { id: userId } })
  if (!exists) throw new ResourceNotFoundException("User", userId)

  const sales = await loadSalesForScan(userId)
  const results = [
    detectSpam(sales),
    detectInventoryAnomalies(sales),
    detectAbnormalRevenue(sales),
    detectDuplicateTransactions(sales),
  ]
  const flags: SuspicionResult[] = []
  for (const r of results) {
    if (r.flagged) {
      flags.push(r)
      await prisma.suspicious_activity_logs.create({
        data: { id: randomUUID(), created_at: new Date(), user_id: userId, reason: r.reason!, severity: r.severity! },
      })
    }
  }
  return flags
}

export async function getActivityLogs(userId: string): Promise<SuspiciousActivityLogResponse[]> {
  const exists = await prisma.users.findUnique({ where: { id: userId } })
  if (!exists) throw new ResourceNotFoundException("User", userId)

  const rows = await prisma.suspicious_activity_logs.findMany({
    where: { user_id: userId },
    orderBy: { created_at: "desc" },
  })
  return rows.map((l) => ({
    id: l.id,
    userId: l.user_id,
    reason: l.reason,
    severity: l.severity,
    createdAt: l.created_at,
  }))
}
