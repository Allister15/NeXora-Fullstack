import { createHash, randomBytes } from "node:crypto"

// Lowercase hex SHA-256 — same digest the Spring services stored for OTP and
// password-reset tokens (so existing rows remain comparable).
export function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex")
}

// URL-safe Base64 without padding — matches Java's
// Base64.getUrlEncoder().withoutPadding() used for reset tokens.
export function urlSafeToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url")
}

// 6-digit numeric OTP in 100000..999999, matching the Spring range.
export function generateOtp(): string {
  return String(100_000 + Math.floor(Math.random() * 900_000))
}
