import { AsyncLocalStorage } from "node:async_hooks"
import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

// Prisma over the Neon WebSocket driver (required — Prisma wraps every write in
// an implicit transaction, which the Neon HTTP driver can't do). To avoid the
// Cloudflare Workers "hung request" caused by a WebSocket that stays open after
// the response, we use ONE Prisma client per request and disconnect it when the
// request ends (see the scoping middleware in app.ts + worker.ts).
//
// The client is exposed through AsyncLocalStorage, so the `prisma` export — and
// therefore every service — is unchanged.

export const prismaStore = new AsyncLocalStorage<PrismaClient>()

export function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured")
  }
  const adapter = new PrismaNeon({ connectionString })
  return new PrismaClient({ adapter })
}

// Fallback for code that runs outside a request scope (rare). Reused if present.
let fallback: PrismaClient | null = null

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = prismaStore.getStore() ?? (fallback ??= createPrismaClient())
    const value = Reflect.get(client as object, prop, receiver)
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(client) : value
  },
})
