import { z } from "zod"

// Request schemas for the auth endpoints. Field-error messages are kept identical
// to the Jakarta Bean Validation messages on the Spring DTOs, and emitted one per
// field in the same priority order (required → format → size/pattern).

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/

// Coerces null/undefined to "" so a missing field reads as blank ("X is required")
// rather than zod's generic "Required".
const str = z.preprocess((v) => (v === undefined || v === null ? "" : v), z.string())

function pushEmail(ctx: z.RefinementCtx, value: string, field: string) {
  if (!value.trim()) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message: "Email is required" })
  } else if (!EMAIL_RE.test(value)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message: "Email must be valid" })
  }
}

function pushPassword(ctx: z.RefinementCtx, value: string, field: string, label = "Password") {
  if (!value) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message: `${label} is required` })
    return
  }
  if (value.length < 8) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message: "Password must be at least 8 characters" })
  }
  if (!PASSWORD_RE.test(value)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [field],
      message: "Password must include uppercase, lowercase, and a number",
    })
  }
}

export const registerSchema = z
  .object({ email: str, password: str, businessName: str, ownerName: str })
  .superRefine((val, ctx) => {
    pushEmail(ctx, val.email, "email")
    pushPassword(ctx, val.password, "password")
    if (!val.businessName.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["businessName"], message: "Business name is required" })
    } else if (val.businessName.length > 120) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["businessName"], message: "Business name must be at most 120 characters" })
    }
    if (!val.ownerName.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["ownerName"], message: "Owner name is required" })
    } else if (val.ownerName.length > 120) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["ownerName"], message: "Owner name must be at most 120 characters" })
    }
  })

export const loginSchema = z
  .object({ email: str, password: str })
  .superRefine((val, ctx) => {
    pushEmail(ctx, val.email, "email")
    if (!val.password) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["password"], message: "Password is required" })
    }
  })

export const verifyOtpSchema = z
  .object({ email: str, otp: str })
  .superRefine((val, ctx) => {
    pushEmail(ctx, val.email, "email")
    if (!val.otp.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["otp"], message: "Verification code is required" })
    } else if (!/^\d{6}$/.test(val.otp)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["otp"], message: "Verification code must be 6 digits" })
    }
  })

export const resendOtpSchema = z
  .object({ email: str })
  .superRefine((val, ctx) => pushEmail(ctx, val.email, "email"))

export const refreshTokenSchema = z
  .object({ refreshToken: str })
  .superRefine((val, ctx) => {
    if (!val.refreshToken.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["refreshToken"], message: "Refresh token is required" })
    }
  })

export const forgotPasswordSchema = z
  .object({ email: str })
  .superRefine((val, ctx) => pushEmail(ctx, val.email, "email"))

export const resetPasswordSchema = z
  .object({ token: str, newPassword: str })
  .superRefine((val, ctx) => {
    if (!val.token.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["token"], message: "Token is required" })
    }
    pushPassword(ctx, val.newPassword, "newPassword")
  })

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>
export type ResendOtpInput = z.infer<typeof resendOtpSchema>
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
