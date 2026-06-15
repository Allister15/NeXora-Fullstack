import { randomUUID } from "node:crypto"
import { prisma } from "../db/prisma.js"
import { config } from "../config/env.js"
import { sha256Hex, urlSafeToken, generateOtp } from "../shared/crypto.js"
import { hashPassword, verifyPassword } from "./password.js"
import {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
} from "./jwt.js"
import { sendVerificationOtpEmail, sendPasswordResetEmail, deliversToRecipient } from "./email/emailService.js"
import { validateEmail } from "./email/emailValidator.js"
import {
  ResourceNotFoundException,
  EmailAlreadyExistsException,
  EmailNotVerifiedException,
  AccountBannedException,
  AccountSuspendedException,
  InvalidOtpException,
  InvalidPasswordResetTokenException,
  InvalidRefreshTokenException,
  InvalidCredentialsException,
  UnauthorizedException,
} from "../shared/errors.js"
import type {
  RegisterInput,
  LoginInput,
  VerifyOtpInput,
  ResendOtpInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from "./auth.schemas.js"

type UserRow = {
  id: string
  email: string
  owner_name: string
  business_name: string
  password: string
  role: string
  email_verified: boolean
  suspended: boolean
  banned: boolean
  deleted: boolean
  created_at: Date
}

// ── Response shapes (match Spring DTOs exactly) ─────────────────────────────
export type UserResponse = {
  id: string
  email: string
  ownerName: string
  businessName: string
  createdAt: Date
}

export type AuthResponse = {
  accessToken: string
  refreshToken: string
  user: UserResponse
}

function toUserResponse(u: UserRow): UserResponse {
  return {
    id: u.id,
    email: u.email,
    ownerName: u.owner_name,
    businessName: u.business_name,
    createdAt: u.created_at,
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function isActive(u: UserRow): boolean {
  return !u.suspended && !u.banned && !u.deleted && u.email_verified
}

function ensureAccountUsable(u: UserRow): void {
  if (u.banned) throw new AccountBannedException()
  if (u.suspended || u.deleted) throw new AccountSuspendedException()
}

// ── Email-verification OTP (mirrors EmailVerificationService) ───────────────
async function issueOtp(userId: string): Promise<string> {
  await prisma.email_verification_tokens.updateMany({
    where: { user_id: userId, used: false },
    data: { used: true },
  })
  const rawOtp = generateOtp()
  const now = new Date()
  await prisma.email_verification_tokens.create({
    data: {
      id: randomUUID(),
      created_at: now,
      updated_at: now,
      otp_hash: sha256Hex(rawOtp),
      user_id: userId,
      expires_at: new Date(Date.now() + config.emailVerification.otpExpirationMs),
      used: false,
      attempt_count: 0,
    },
  })
  return rawOtp
}

async function verifyOtpToken(userId: string, rawOtp: string): Promise<void> {
  const token = await prisma.email_verification_tokens.findFirst({
    where: { user_id: userId, used: false },
    orderBy: { created_at: "desc" },
  })
  if (!token) throw new InvalidOtpException()

  const expired = new Date() > token.expires_at
  if (expired || token.attempt_count >= config.emailVerification.maxAttempts) {
    await prisma.email_verification_tokens.update({ where: { id: token.id }, data: { used: true } })
    throw new InvalidOtpException()
  }

  if (token.otp_hash !== sha256Hex(rawOtp)) {
    await prisma.email_verification_tokens.update({
      where: { id: token.id },
      data: { attempt_count: token.attempt_count + 1 },
    })
    throw new InvalidOtpException()
  }

  await prisma.email_verification_tokens.update({ where: { id: token.id }, data: { used: true } })
}

// ── Password-reset tokens (mirrors PasswordResetTokenService) ───────────────
async function issueResetToken(userId: string): Promise<string> {
  await prisma.password_reset_tokens.updateMany({
    where: { user_id: userId, used: false },
    data: { used: true },
  })
  const rawToken = urlSafeToken(32)
  await prisma.password_reset_tokens.create({
    data: {
      id: randomUUID(),
      token_hash: sha256Hex(rawToken),
      user_id: userId,
      expires_at: new Date(Date.now() + config.passwordReset.tokenExpirationMs),
      used: false,
    },
  })
  return rawToken
}

async function consumeResetToken(rawToken: string): Promise<UserRow> {
  const token = await prisma.password_reset_tokens.findFirst({
    where: { token_hash: sha256Hex(rawToken), used: false },
  })
  if (!token) throw new InvalidPasswordResetTokenException()
  if (new Date() > token.expires_at) throw new InvalidPasswordResetTokenException()

  await prisma.password_reset_tokens.update({ where: { id: token.id }, data: { used: true } })
  const user = await prisma.users.findUnique({ where: { id: token.user_id } })
  if (!user) throw new InvalidPasswordResetTokenException()
  return user as unknown as UserRow
}

// ── Refresh tokens (mirrors RefreshTokenService) ────────────────────────────
async function issueRefreshToken(userId: string, tokenId: string): Promise<void> {
  await prisma.refresh_tokens.create({
    data: {
      id: tokenId,
      user_id: userId,
      expires_at: new Date(Date.now() + config.jwt.refreshTokenExpirationMs),
      revoked: false,
    },
  })
}

async function validateActiveRefresh(tokenId: string) {
  const rt = await prisma.refresh_tokens.findFirst({ where: { id: tokenId, revoked: false } })
  if (!rt) throw new InvalidRefreshTokenException()
  if (new Date() > rt.expires_at) throw new InvalidRefreshTokenException()
  return rt
}

async function revokeRefresh(tokenId: string): Promise<void> {
  const rt = await prisma.refresh_tokens.findFirst({ where: { id: tokenId, revoked: false } })
  if (!rt) throw new InvalidRefreshTokenException()
  await prisma.refresh_tokens.update({ where: { id: tokenId }, data: { revoked: true } })
}

async function revokeAllForUser(userId: string): Promise<void> {
  await prisma.refresh_tokens.updateMany({ where: { user_id: userId, revoked: false }, data: { revoked: true } })
}

// ── Token-pair issuing ──────────────────────────────────────────────────────
async function buildAuthResponse(user: UserRow): Promise<AuthResponse> {
  const refreshTokenId = randomUUID()
  const accessToken = await generateAccessToken(user.id, user.email, user.role as "USER" | "ADMIN")
  const refreshToken = await generateRefreshToken(user.id, user.email, refreshTokenId)
  await issueRefreshToken(user.id, refreshTokenId)
  return { accessToken, refreshToken, user: toUserResponse(user) }
}

async function issueAndSendOtp(user: UserRow, message: string) {
  const otp = await issueOtp(user.id)
  await sendVerificationOtpEmail(user.email, otp)
  const devOtp = deliversToRecipient() ? null : otp
  return { email: user.email, message, devOtp }
}

// ── Public service operations ───────────────────────────────────────────────

export async function register(input: RegisterInput) {
  const email = normalizeEmail(input.email)
  await validateEmail(email)

  const encodedPassword = hashPassword(input.password)
  const ownerName = input.ownerName.trim()
  const businessName = input.businessName.trim()

  const existing = (await prisma.users.findUnique({ where: { email } })) as unknown as UserRow | null

  let user: UserRow
  if (existing) {
    if (existing.email_verified) {
      throw new EmailAlreadyExistsException(email)
    }
    // Never verified — refresh their sign-up details and re-issue.
    user = (await prisma.users.update({
      where: { id: existing.id },
      data: {
        password: encodedPassword,
        owner_name: ownerName,
        business_name: businessName,
        updated_at: new Date(),
      },
    })) as unknown as UserRow
  } else {
    const now = new Date()
    user = (await prisma.users.create({
      data: {
        id: randomUUID(),
        created_at: now,
        updated_at: now,
        email,
        password: encodedPassword,
        owner_name: ownerName,
        business_name: businessName,
        role: "USER",
        email_verified: false,
        suspended: false,
        banned: false,
        deleted: false,
      },
    })) as unknown as UserRow
  }

  return issueAndSendOtp(user, "We've sent a 6-digit verification code to your email")
}

export async function verifyOtp(input: VerifyOtpInput): Promise<AuthResponse> {
  const email = normalizeEmail(input.email)
  const user = (await prisma.users.findUnique({ where: { email } })) as unknown as UserRow | null
  if (!user) throw new ResourceNotFoundException("User", email)

  await verifyOtpToken(user.id, input.otp)
  const verified = (await prisma.users.update({
    where: { id: user.id },
    data: { email_verified: true, updated_at: new Date() },
  })) as unknown as UserRow

  return buildAuthResponse(verified)
}

export async function resendOtp(input: ResendOtpInput) {
  const email = normalizeEmail(input.email)
  const user = (await prisma.users.findUnique({ where: { email } })) as unknown as UserRow | null

  if (user && !user.email_verified) {
    return issueAndSendOtp(user, "A new verification code has been sent to your email")
  }
  return {
    email,
    message: "If an unverified account exists for that email, a new code has been sent",
    devOtp: null,
  }
}

export async function login(input: LoginInput): Promise<AuthResponse> {
  const email = normalizeEmail(input.email)
  const user = (await prisma.users.findUnique({ where: { email } })) as unknown as UserRow | null

  // Unknown email → BadCredentials (Spring hides user-not-found).
  if (!user) throw new InvalidCredentialsException()

  // Spring checks isEnabled() (account active) BEFORE the password.
  if (!isActive(user)) {
    if (!user.email_verified) throw new EmailNotVerifiedException()
    ensureAccountUsable(user) // throws banned/suspended
  }

  if (!verifyPassword(input.password, user.password)) {
    throw new InvalidCredentialsException()
  }

  ensureAccountUsable(user)
  return buildAuthResponse(user)
}

async function refreshTokenIdOrThrow(refreshTokenValue: string): Promise<string> {
  const claims = await verifyToken(refreshTokenValue, "REFRESH")
  if (!claims || !claims.jti) throw new UnauthorizedException("Invalid or expired token")
  return claims.jti
}

export async function refresh(refreshTokenValue: string): Promise<AuthResponse> {
  const tokenId = await refreshTokenIdOrThrow(refreshTokenValue)

  const rt = await validateActiveRefresh(tokenId)
  const user = (await prisma.users.findUnique({ where: { id: rt.user_id } })) as unknown as UserRow | null
  if (!user) throw new InvalidRefreshTokenException()

  ensureAccountUsable(user)
  await revokeRefresh(tokenId)
  return buildAuthResponse(user)
}

export async function logout(refreshTokenValue: string): Promise<void> {
  const tokenId = await refreshTokenIdOrThrow(refreshTokenValue)
  await revokeRefresh(tokenId)
}

export async function getProfile(userId: string): Promise<UserResponse> {
  const user = (await prisma.users.findUnique({ where: { id: userId } })) as unknown as UserRow | null
  if (!user) throw new ResourceNotFoundException("User", userId)
  return toUserResponse(user)
}

export async function forgotPassword(input: ForgotPasswordInput) {
  const email = normalizeEmail(input.email)
  const user = (await prisma.users.findUnique({ where: { email } })) as unknown as UserRow | null

  if (user && isActive(user)) {
    const rawToken = await issueResetToken(user.id)
    const resetLink = `${config.passwordReset.resetUrlBase}?token=${rawToken}`
    await sendPasswordResetEmail(user.email, resetLink)

    if (deliversToRecipient()) {
      return { message: "A reset link has been sent to your email", resetLink: null }
    }
    return { message: "Password reset link generated", resetLink }
  }
  return {
    message: "If an account exists for that email, a reset link has been sent",
    resetLink: null,
  }
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const user = await consumeResetToken(input.token)
  await prisma.users.update({
    where: { id: user.id },
    data: { password: hashPassword(input.newPassword), updated_at: new Date() },
  })
  await revokeAllForUser(user.id)
}
