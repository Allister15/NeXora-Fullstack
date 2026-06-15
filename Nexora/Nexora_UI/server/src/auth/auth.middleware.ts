import type { Context, Next } from "hono"
import { prisma } from "../db/prisma.js"
import { verifyToken, type Role } from "./jwt.js"
import { UnauthorizedException, ForbiddenException } from "../shared/errors.js"

// Authenticated principal attached to the request (mirrors NexoraUserDetails).
export type AuthPrincipal = { id: string; email: string; role: Role }

// Hono env: typed context variable for the current user.
export type AppEnv = { Variables: { user?: AuthPrincipal } }

// Port of JwtAuthenticationFilter: if a valid Bearer ACCESS token is present and
// matches an active account (same id + role), attach the principal; otherwise the
// request simply proceeds unauthenticated.
export async function authenticate(c: Context<AppEnv>, next: Next): Promise<void> {
  const header = c.req.header("authorization")
  if (header && header.startsWith("Bearer ")) {
    const token = header.substring(7)
    const claims = await verifyToken(token, "ACCESS")
    if (claims && claims.email && claims.sub) {
      const user = await prisma.users.findUnique({ where: { email: claims.email } })
      if (user) {
        const active = !user.suspended && !user.banned && !user.deleted && user.email_verified
        const matches = user.id === claims.sub && user.role === claims.role
        if (active && matches) {
          c.set("user", { id: user.id, email: user.email, role: user.role as Role })
        }
      }
    }
  }
  await next()
}

// Requires an authenticated principal (protected routes).
export async function requireAuth(c: Context<AppEnv>, next: Next): Promise<void> {
  if (!c.get("user")) throw new UnauthorizedException("Authentication required")
  await next()
}

// Requires ADMIN role (mirrors SecurityConfig /admin/** hasRole("ADMIN")).
export async function requireAdmin(c: Context<AppEnv>, next: Next): Promise<void> {
  const user = c.get("user")
  if (!user) throw new UnauthorizedException("Authentication required")
  if (user.role !== "ADMIN") throw new ForbiddenException("Access denied")
  await next()
}

// Convenience accessor (mirrors SecurityContextHelper.getCurrentUserId()).
export function currentUserId(c: Context<AppEnv>): string {
  const user = c.get("user")
  if (!user) throw new UnauthorizedException("Authentication required")
  return user.id
}
