import { Hono } from "hono"
import type { AppEnv } from "./auth.middleware.js"
import { ok } from "../shared/apiResponse.js"
import { validateBody } from "../shared/validate.js"
import { jsonBody } from "../http/json.js"
import { requireAuth, currentUserId } from "./auth.middleware.js"
import {
  registerSchema,
  loginSchema,
  verifyOtpSchema,
  resendOtpSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "./auth.schemas.js"
import * as authService from "./auth.service.js"

// HTTP entry point for authentication — mirrors AuthController routes/messages/status.
export const authRouter = new Hono<AppEnv>()

authRouter.post("/register", async (c) => {
  const input = validateBody(registerSchema, await jsonBody(c))
  const response = await authService.register(input)
  return c.json(ok(response.message, response), 201)
})

authRouter.post("/verify-otp", async (c) => {
  const input = validateBody(verifyOtpSchema, await jsonBody(c))
  return c.json(ok("Email verified successfully", await authService.verifyOtp(input)))
})

authRouter.post("/resend-otp", async (c) => {
  const input = validateBody(resendOtpSchema, await jsonBody(c))
  const response = await authService.resendOtp(input)
  return c.json(ok(response.message, response))
})

authRouter.post("/login", async (c) => {
  const input = validateBody(loginSchema, await jsonBody(c))
  return c.json(ok("Login successful", await authService.login(input)))
})

authRouter.post("/refresh", async (c) => {
  const input = validateBody(refreshTokenSchema, await jsonBody(c))
  return c.json(ok("Token refreshed", await authService.refresh(input.refreshToken)))
})

authRouter.post("/logout", async (c) => {
  const input = validateBody(refreshTokenSchema, await jsonBody(c))
  await authService.logout(input.refreshToken)
  return c.json(ok("Logout successful", null))
})

authRouter.get("/profile", requireAuth, async (c) => {
  return c.json(ok(await authService.getProfile(currentUserId(c))))
})

authRouter.post("/forgot-password", async (c) => {
  const input = validateBody(forgotPasswordSchema, await jsonBody(c))
  const response = await authService.forgotPassword(input)
  return c.json(ok(response.message, response))
})

authRouter.post("/reset-password", async (c) => {
  const input = validateBody(resetPasswordSchema, await jsonBody(c))
  await authService.resetPassword(input)
  return c.json(ok("Password reset successful", null))
})
