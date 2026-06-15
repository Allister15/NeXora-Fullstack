// Centralized config. On Cloudflare Workers, process.env is populated from the
// Wrangler [vars] + secrets (and .dev.vars locally) thanks to nodejs_compat — no
// dotenv. The Node-only scripts (seed, data migration) load dotenv themselves
// before importing this module.
// Every value falls back to the same default the Spring app used.

function num(value: string | undefined, fallback: number): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

function bool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback
  return value === "true"
}

export const config = {
  port: num(process.env.SERVER_PORT, 8080),

  businessTimezone: process.env.BUSINESS_TIMEZONE ?? "Asia/Manila",

  // Frontend origin — used for links in emails (e.g. the low-stock alert CTA).
  appUrl: process.env.APP_URL ?? "http://localhost:5173",

  databaseUrl: process.env.DATABASE_URL ?? "",

  jwt: {
    secret:
      process.env.JWT_SECRET ??
      "REPLACE_THIS_WITH_A_REAL_SECRET_FIND_THE_LOCAL_CONFIG_I_CHALLENGE_YOU!!",
    accessTokenExpirationMs: num(process.env.JWT_ACCESS_TOKEN_EXPIRATION_MS, 900_000),
    refreshTokenExpirationMs: num(process.env.JWT_REFRESH_TOKEN_EXPIRATION_MS, 604_800_000),
  },

  passwordReset: {
    tokenExpirationMs: num(process.env.PASSWORD_RESET_TOKEN_EXPIRATION_MS, 900_000),
    resetUrlBase: process.env.PASSWORD_RESET_URL_BASE ?? "http://localhost:5173/reset-password",
  },

  emailVerification: {
    otpExpirationMs: num(process.env.OTP_EXPIRATION_MS, 600_000),
    maxAttempts: num(process.env.OTP_MAX_ATTEMPTS, 5),
  },

  email: {
    // "log" → don't send, echo devOtp/resetLink in the API (dev). "resend" → send
    // via the Resend HTTP API (Workers-compatible; no SMTP).
    provider: (process.env.EMAIL_PROVIDER ?? "log") as "log" | "resend",
    // Must be a Resend-verified sender (e.g. "Nexora <no-reply@yourdomain.com>").
    // onboarding@resend.dev works for testing but only delivers to the account owner.
    from: process.env.MAIL_FROM ?? process.env.EMAIL_FROM ?? "Nexora <onboarding@resend.dev>",
    resendApiKey: process.env.RESEND_API_KEY ?? "",
    mxCheckEnabled: bool(process.env.EMAIL_MX_CHECK, true),
  },

  corsOrigins: (process.env.CORS_ORIGINS ?? "http://localhost:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),

  openrouter: {
    apiKey: process.env.OPENROUTER_API_KEY ?? "NEXORA",
    baseUrl: process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api",
    model: process.env.OPENROUTER_MODEL ?? "openai/gpt-oss-120b:free",
  },

  aiIdentity: {
    name: process.env.AI_IDENTITY_NAME ?? "Nova",
    role: process.env.AI_IDENTITY_ROLE ?? "Business Intelligence Companion",
  },

  leaderboard: {
    enabled: bool(process.env.LEADERBOARD_ENABLED, true),
    // Spring cron: "0 0 2 * * ?" (sec min hour ...). node-cron uses 5 or 6 fields.
    cron: process.env.LEADERBOARD_CRON ?? "0 0 2 * * *",
  },

  tax: {
    vatRate: num(process.env.TAX_VAT_RATE, 0.12),
    percentageTaxRate: num(process.env.TAX_PERCENTAGE_RATE, 0.03),
    flat8Rate: num(process.env.TAX_FLAT8_RATE, 0.08),
    flat8Exemption: num(process.env.TAX_FLAT8_EXEMPTION, 250_000),
    mcitRate: num(process.env.TAX_MCIT_RATE, 0.02),
    rcitRegularRate: num(process.env.TAX_RCIT_REGULAR_RATE, 0.2),
    rcitHigherRate: num(process.env.TAX_RCIT_HIGHER_RATE, 0.25),
    rcitNetIncomeThreshold: num(process.env.TAX_RCIT_NET_INCOME_THRESHOLD, 5_000_000),
    rcitAssetThreshold: num(process.env.TAX_RCIT_ASSET_THRESHOLD, 100_000_000),
    osdRate: num(process.env.TAX_OSD_RATE, 0.4),
    vatThreshold: num(process.env.TAX_VAT_THRESHOLD, 3_000_000),
    defaultEntityType: process.env.TAX_DEFAULT_ENTITY_TYPE ?? "INDIVIDUAL",
    defaultTaxRegime: process.env.TAX_DEFAULT_REGIME ?? "PERCENTAGE_3",
  },

  adminSeed: [
    { email: "NelsonAdmin@nexora.admin.com", ownerName: "Nelson", password: process.env.ADMIN_NELSON_PASSWORD ?? "N3lson@Nexora2026" },
    { email: "CharlesAdmin@nexora.admin.com", ownerName: "Charles", password: process.env.ADMIN_CHARLES_PASSWORD ?? "Ch4rles@Nexora2026" },
    { email: "ArjayAdmin@nexora.admin.com", ownerName: "Arjay", password: process.env.ADMIN_ARJAY_PASSWORD ?? "Arj4y@Nexora2026" },
    { email: "VincentAdmin@nexora.admin.com", ownerName: "Vincent", password: process.env.ADMIN_VINCENT_PASSWORD ?? "V1ncent@Nexora2026" },
  ],
}

export type AppConfig = typeof config
