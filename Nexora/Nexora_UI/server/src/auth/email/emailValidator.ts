import { config } from "../../config/env.js"
import { InvalidEmailDomainException } from "../../shared/errors.js"

// Port of Spring's DomainEmailValidator: rejects fake/disposable domains, accepts
// reputable providers + institutional (.edu/.ac) domains without a lookup, and
// (when mx-check is enabled) requires the domain to publish mail servers.
//
// NOTE: the Cloudflare Workers runtime has no raw DNS, so the MX lookup is a
// no-op here (treated as "passes"). Keep EMAIL_MX_CHECK disabled — its default.
// If MX validation is ever needed on Workers, implement it via DNS-over-HTTPS.

const EMAIL_SHAPE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const INSTITUTIONAL = /.*\.(edu|ac|edu\.[a-z]{2}|ac\.[a-z]{2})$/

const BLOCKED_DOMAINS = new Set(
  [
    "example.com", "example.org", "example.net", "test.com", "test.net",
    "mailinator.com", "yopmail.com", "guerrillamail.com", "10minutemail.com",
    "tempmail.com", "temp-mail.org", "trashmail.com", "throwawaymail.com",
    "sharklasers.com", "getnada.com", "maildrop.cc", "fakeinbox.com",
    "dispostable.com", "mailnesia.com", "spam4.me", "fake.com", "invalid.com",
  ].map((d) => d.toLowerCase())
)

const ALLOWED_PROVIDERS = new Set(
  [
    "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.uk", "ymail.com",
    "icloud.com", "me.com", "mac.com", "outlook.com", "hotmail.com", "live.com",
    "msn.com", "proton.me", "protonmail.com", "aol.com", "zoho.com", "gmx.com",
  ].map((d) => d.toLowerCase())
)

async function hasMailExchanger(_domain: string): Promise<boolean> {
  // No DNS on the Workers runtime — can't verify, so don't block.
  return true
}

export async function validateEmail(email: string): Promise<void> {
  if (!email || !email.trim()) {
    throw new InvalidEmailDomainException("Email is required")
  }

  const normalized = email.trim().toLowerCase()
  if (!EMAIL_SHAPE.test(normalized)) {
    throw new InvalidEmailDomainException("Please enter a valid email address")
  }

  const domain = normalized.substring(normalized.lastIndexOf("@") + 1)

  if (BLOCKED_DOMAINS.has(domain)) {
    throw new InvalidEmailDomainException(
      "Please use a real email address — disposable or placeholder domains are not allowed"
    )
  }

  if (ALLOWED_PROVIDERS.has(domain) || INSTITUTIONAL.test(domain)) {
    return
  }

  if (config.email.mxCheckEnabled && !(await hasMailExchanger(domain))) {
    throw new InvalidEmailDomainException(
      "That email domain does not appear to accept mail. Please use a valid email address"
    )
  }
}
