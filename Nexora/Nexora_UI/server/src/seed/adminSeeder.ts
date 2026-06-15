import { randomUUID } from "node:crypto"
import { prisma } from "../db/prisma.js"
import { config } from "../config/env.js"
import { hashPassword } from "../auth/password.js"

// Port of AdminSeeder (CommandLineRunner): on startup, create each configured
// admin if it doesn't already exist. Idempotent; business name defaults to "Nexora",
// accounts are created already email-verified with role ADMIN.
const DEFAULT_BUSINESS_NAME = "Nexora"

export async function seedAdmins(): Promise<void> {
  for (const account of config.adminSeed) {
    if (!account.email || !account.password) continue

    const email = account.email.trim().toLowerCase()
    const exists = await prisma.users.findUnique({ where: { email } })
    if (exists) continue

    const now = new Date()
    await prisma.users.create({
      data: {
        id: randomUUID(),
        created_at: now,
        updated_at: now,
        email,
        password: hashPassword(account.password),
        owner_name: account.ownerName ? account.ownerName.trim() : email,
        business_name: DEFAULT_BUSINESS_NAME,
        role: "ADMIN",
        email_verified: true,
        suspended: false,
        banned: false,
        deleted: false,
      },
    })
    // eslint-disable-next-line no-console
    console.info(`Seeded admin account: ${email}`)
  }
}
