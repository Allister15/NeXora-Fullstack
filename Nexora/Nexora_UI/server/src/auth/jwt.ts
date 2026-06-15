import { SignJWT, jwtVerify, type JWTPayload } from "jose"
import { config } from "../config/env.js"

// JWT via jose (Web Crypto) so it runs on the Cloudflare Workers runtime. Same
// HS256 algorithm, same secret, and the same claims the previous jsonwebtoken
// implementation produced: sub=userId, email, type, role (access only), jti
// (refresh only), iat, exp. Tokens remain byte-compatible in shape.

export type TokenType = "ACCESS" | "REFRESH"
export type Role = "USER" | "ADMIN"

export type NexoraClaims = JWTPayload & {
  email?: string
  type?: TokenType
  role?: Role
}

const secret = new TextEncoder().encode(config.jwt.secret)

function expSeconds(ms: number): number {
  return Math.floor(Date.now() / 1000) + Math.floor(ms / 1000)
}

export async function generateAccessToken(userId: string, email: string, role: Role): Promise<string> {
  return new SignJWT({ email, type: "ACCESS", role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(expSeconds(config.jwt.accessTokenExpirationMs))
    .sign(secret)
}

export async function generateRefreshToken(userId: string, email: string, tokenId: string): Promise<string> {
  return new SignJWT({ email, type: "REFRESH" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setJti(tokenId)
    .setIssuedAt()
    .setExpirationTime(expSeconds(config.jwt.refreshTokenExpirationMs))
    .sign(secret)
}

// Verifies signature + expiry (jose enforces exp) and that the token "type"
// matches. Returns the claims, or null when invalid/expired/wrong-type.
export async function verifyToken(token: string, expectedType: TokenType): Promise<NexoraClaims | null> {
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] })
    const claims = payload as NexoraClaims
    if (claims.type !== expectedType) return null
    return claims
  } catch {
    return null
  }
}
