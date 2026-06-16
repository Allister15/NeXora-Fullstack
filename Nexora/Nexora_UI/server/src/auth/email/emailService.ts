import { Resend } from "resend"
import { config } from "../../config/env.js"
import { MailDeliveryException } from "../../shared/errors.js"

// Email via the Resend HTTP API — runs on the Cloudflare Workers runtime (no
// SMTP/TCP). provider=log just logs (and the caller surfaces the OTP/link via
// devOtp/resetLink); provider=resend sends real mail with the exact same
// subjects + HTML/plain bodies as before.

const isSend = config.email.provider === "resend"

let client: Resend | null = null
function getClient(): Resend {
  if (!client) client = new Resend(config.email.resendApiKey)
  return client
}

// True when mail actually reaches the recipient → callers must NOT also echo the
// OTP/reset link. False for the log provider.
export function deliversToRecipient(): boolean {
  return isSend
}

// Startup/diagnostic check (non-blocking): logs how email is configured.
export async function verifyTransport(): Promise<void> {
  if (!isSend) {
    // eslint-disable-next-line no-console
    console.info("[EMAIL] provider=log — emails are logged, not sent (devOtp/resetLink returned in the API).")
    return
  }
  if (!config.email.resendApiKey) {
    // eslint-disable-next-line no-console
    console.error("[EMAIL] provider=resend but RESEND_API_KEY is empty — outgoing emails will fail.")
    return
  }
  // eslint-disable-next-line no-console
  console.info(`[EMAIL] Resend configured (from ${config.email.from}).`)
}

type Mail = { to: string; subject: string; text: string; html: string }

// Wraps a Resend send: logs the real underlying error and surfaces a clean 502,
// mirroring the previous behavior / Spring's MailException handler.
async function send(mail: Mail): Promise<void> {
  if (!config.email.resendApiKey) {
    // eslint-disable-next-line no-console
    console.error("[EMAIL] RESEND_API_KEY is not configured")
    throw new MailDeliveryException()
  }
  try {
    const { error } = await getClient().emails.send({
      from: config.email.from,
      to: mail.to,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    })
    if (error) {
      // eslint-disable-next-line no-console
      console.error("[EMAIL] Resend send failed:", error)
      throw new MailDeliveryException()
    }
  } catch (err) {
    if (err instanceof MailDeliveryException) throw err
    // eslint-disable-next-line no-console
    console.error("[EMAIL] Resend send threw:", err)
    throw new MailDeliveryException()
  }
}

export async function sendVerificationOtpEmail(toEmail: string, otp: string): Promise<void> {
  if (!isSend) {
    // eslint-disable-next-line no-console
    console.info(`[EMAIL] Registration OTP for ${toEmail} -> code: ${otp}`)
    return
  }
  await send({
    to: toEmail,
    subject: `Your Nexora verification code: ${otp}`,
    text: buildOtpPlainText(otp),
    html: buildOtpHtml(otp),
  })
}

export type LowStockItem = { name: string; sku: string; quantity: number; threshold: number }

// Low-stock alert email. Best-effort: never throws (a failed alert must not break
// the sale that triggered it) — logs and returns. provider=log just logs.
export async function sendLowStockEmail(toEmail: string, items: LowStockItem[]): Promise<void> {
  if (items.length === 0) return
  if (!isSend) {
    // eslint-disable-next-line no-console
    console.info(`[EMAIL] Low-stock alert for ${toEmail}: ${items.map((i) => `${i.name}(${i.quantity})`).join(", ")}`)
    return
  }
  if (!config.email.resendApiKey) {
    // eslint-disable-next-line no-console
    console.error("[EMAIL] RESEND_API_KEY not configured — skipping low-stock email")
    return
  }
  try {
    const { error } = await getClient().emails.send({
      from: config.email.from,
      to: toEmail,
      subject:
        items.length === 1
          ? `Low stock: ${items[0].name} (${items[0].quantity} left)`
          : `Low stock alert: ${items.length} products need restocking`,
      text: buildLowStockPlainText(items),
      html: buildLowStockHtml(items),
    })
    if (error) {
      // eslint-disable-next-line no-console
      console.error("[EMAIL] Low-stock email failed:", error)
    }
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[EMAIL] Low-stock email threw:", err)
  }
}

export async function sendPasswordResetEmail(toEmail: string, resetLink: string): Promise<void> {
  if (!isSend) {
    // eslint-disable-next-line no-console
    console.info(`[EMAIL] Password reset for ${toEmail} -> reset link: ${resetLink}`)
    return
  }
  await send({
    to: toEmail,
    subject: "Reset your Nexora password",
    text: buildResetPlainText(resetLink),
    html: buildResetHtml(resetLink),
  })
}

function buildOtpPlainText(otp: string): string {
  return (
    "Welcome to Nexora!\n\n" +
    `Your 6-digit verification code is: ${otp}\n\n` +
    "Enter it on the verification screen to activate your account. " +
    "The code expires shortly.\n\n" +
    "If you did not create a Nexora account, you can safely ignore this email."
  )
}

function buildOtpHtml(otp: string): string {
  return `
    <div style="margin:0;padding:32px;background:#0b1120;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
      <div style="max-width:480px;margin:0 auto;background:#0f172a;border:1px solid rgba(6,182,212,0.25);border-radius:20px;padding:36px 32px;color:#e2e8f0;">
        <h1 style="margin:0 0 8px;font-size:22px;color:#ffffff;">Verify your email</h1>
        <p style="margin:0 0 24px;font-size:14px;color:#94a3b8;line-height:1.6;">
          Welcome to <strong style="color:#22d3ee;">Nexora</strong>. Enter the code below to activate your account.
        </p>
        <div style="text-align:center;background:rgba(6,182,212,0.1);border:1px solid rgba(6,182,212,0.3);border-radius:16px;padding:20px;margin-bottom:24px;">
          <span style="font-size:38px;font-weight:800;letter-spacing:12px;color:#22d3ee;">${otp}</span>
        </div>
        <p style="margin:0;font-size:12px;color:#64748b;line-height:1.6;">
          This code expires shortly. If you did not create a Nexora account, you can safely ignore this email.
        </p>
      </div>
    </div>`
}

function buildResetPlainText(resetLink: string): string {
  return (
    "We received a request to reset your Nexora password.\n\n" +
    "Use the link below (valid for 15 minutes):\n\n" +
    resetLink +
    "\n\n" +
    "If you did not request this, you can safely ignore this email."
  )
}

function buildResetHtml(resetLink: string): string {
  return `
    <div style="margin:0;padding:32px;background:#0b1120;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
      <div style="max-width:480px;margin:0 auto;background:#0f172a;border:1px solid rgba(6,182,212,0.25);border-radius:20px;padding:36px 32px;color:#e2e8f0;">
        <div style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:24px;">
          <span style="color:#22d3ee;">Nexora</span>
        </div>
        <h1 style="margin:0 0 8px;font-size:22px;color:#ffffff;">Reset your password</h1>
        <p style="margin:0 0 24px;font-size:14px;color:#94a3b8;line-height:1.6;">
          We received a request to reset your <strong style="color:#22d3ee;">Nexora</strong> password.
          Click the button below to choose a new one. This link is valid for
          <strong style="color:#e2e8f0;">15 minutes</strong>.
        </p>
        <div style="text-align:center;margin-bottom:24px;">
          <a href="${resetLink}" style="display:inline-block;background:#06b6d4;color:#0b1120;font-size:15px;font-weight:700;text-decoration:none;padding:14px 32px;border-radius:14px;">
            Reset Password
          </a>
        </div>
        <p style="margin:0 0 8px;font-size:12px;color:#64748b;line-height:1.6;">
          Button not working? Copy and paste this link into your browser:
        </p>
        <p style="margin:0 0 24px;font-size:12px;line-height:1.6;word-break:break-all;">
          <a href="${resetLink}" style="color:#22d3ee;">${resetLink}</a>
        </p>
        <hr style="border:none;border-top:1px solid rgba(148,163,184,0.15);margin:0 0 16px;" />
        <p style="margin:0;font-size:12px;color:#64748b;line-height:1.6;">
          If you did not request a password reset, you can safely ignore this email — your password will stay the same.
        </p>
      </div>
    </div>`
}

function buildLowStockPlainText(items: LowStockItem[]): string {
  const lines = items.map((i) => `- ${i.name} (SKU ${i.sku}): ${i.quantity} left (threshold ${i.threshold})`)
  return (
    "Low stock alert from Nexora.\n\n" +
    `${items.length === 1 ? "This product is" : `These ${items.length} products are`} running low and may need restocking:\n\n` +
    lines.join("\n") +
    "\n\n" +
    `Manage your inventory: ${config.appUrl}/inventory`
  )
}

function buildLowStockHtml(items: LowStockItem[]): string {
  const rows = items
    .map(
      (i) => `
          <tr>
            <td style="padding:11px 8px;border-bottom:1px solid rgba(148,163,184,0.12);color:#e2e8f0;font-size:14px;word-break:break-word;">
              <div style="font-weight:600;">${escapeHtml(i.name)}</div>
              <div style="color:#64748b;font-size:11px;letter-spacing:0.5px;">SKU ${escapeHtml(i.sku)}</div>
            </td>
            <td style="padding:11px 6px;border-bottom:1px solid rgba(148,163,184,0.12);text-align:center;">
              <span style="display:inline-block;min-width:26px;padding:3px 8px;border-radius:9999px;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.35);color:#fca5a5;font-weight:700;font-size:13px;">${i.quantity}</span>
            </td>
            <td style="padding:11px 6px;border-bottom:1px solid rgba(148,163,184,0.12);text-align:center;color:#94a3b8;font-size:14px;">${i.threshold}</td>
          </tr>`,
    )
    .join("")

  return `
    <div style="margin:0;padding:16px;background:#0b1120;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
      <div style="max-width:520px;margin:0 auto;background:#0f172a;border:1px solid rgba(6,182,212,0.25);border-radius:20px;padding:28px 18px;color:#e2e8f0;">
        <div style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:20px;">
          <span style="color:#22d3ee;">Nexora</span>
        </div>
        <div style="display:inline-block;padding:4px 12px;border-radius:9999px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);color:#fca5a5;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-bottom:16px;">
          Low stock alert
        </div>
        <h1 style="margin:0 0 8px;font-size:22px;color:#ffffff;">
          ${items.length === 1 ? "A product is running low" : `${items.length} products are running low`}
        </h1>
        <p style="margin:0 0 24px;font-size:14px;color:#94a3b8;line-height:1.6;">
          The following ${items.length === 1 ? "item has" : "items have"} dropped below ${items.length === 1 ? "its" : "their"} minimum stock threshold. Restock soon to avoid running out.
        </p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background:rgba(2,6,23,0.4);border:1px solid rgba(148,163,184,0.12);border-radius:14px;overflow:hidden;margin-bottom:24px;">
          <thead>
            <tr style="background:rgba(6,182,212,0.08);">
              <th style="padding:9px 8px;text-align:left;color:#22d3ee;font-size:10px;letter-spacing:0.4px;text-transform:uppercase;">Product</th>
              <th style="padding:9px 6px;text-align:center;color:#22d3ee;font-size:10px;letter-spacing:0.4px;text-transform:uppercase;width:52px;">Left</th>
              <th style="padding:9px 6px;text-align:center;color:#22d3ee;font-size:10px;letter-spacing:0.4px;text-transform:uppercase;width:56px;">Min</th>
            </tr>
          </thead>
          <tbody>${rows}
          </tbody>
        </table>
        <div style="text-align:center;margin-bottom:24px;">
          <a href="${config.appUrl}/inventory" style="display:inline-block;background:#06b6d4;color:#0b1120;font-size:15px;font-weight:700;text-decoration:none;padding:13px 26px;border-radius:14px;">
            Manage Inventory
          </a>
        </div>
        <hr style="border:none;border-top:1px solid rgba(148,163,184,0.15);margin:0 0 16px;" />
        <p style="margin:0;font-size:12px;color:#64748b;line-height:1.6;">
          You're receiving this because stock dropped below the threshold you set for ${items.length === 1 ? "this product" : "these products"} in Nexora.
        </p>
      </div>
    </div>`
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}
