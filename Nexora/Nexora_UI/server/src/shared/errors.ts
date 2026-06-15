// Domain error hierarchy mirroring the Spring NexoraException tree. Each error
// carries a stable errorCode; the global error handler maps it to an HTTP status
// exactly like Spring's GlobalExceptionHandler.resolveStatus().

export type FieldErrorDetail = { field: string; message: string }

export class NexoraError extends Error {
  errorCode: string
  fieldErrors?: FieldErrorDetail[]
  // Optional explicit status override (used for framework-level errors).
  statusOverride?: number

  constructor(message: string, errorCode: string, fieldErrors?: FieldErrorDetail[]) {
    super(message)
    this.errorCode = errorCode
    this.fieldErrors = fieldErrors
  }
}

// ── Shared/domain exceptions ────────────────────────────────────────────────
export class ResourceNotFoundException extends NexoraError {
  constructor(resource: string, identifier: string) {
    super(`${resource} not found: ${identifier}`, "RESOURCE_NOT_FOUND")
  }
}

export class BusinessRuleException extends NexoraError {
  constructor(message: string, errorCode = "BUSINESS_RULE_VIOLATION") {
    super(message, errorCode)
  }
}

export class UnauthorizedException extends NexoraError {
  constructor(message: string) {
    super(message, "UNAUTHORIZED")
  }
}

export class ValidationException extends NexoraError {
  constructor(fieldErrors: FieldErrorDetail[], message = "Validation failed") {
    super(message, "VALIDATION_ERROR", fieldErrors)
  }
}

// ── Auth exceptions ─────────────────────────────────────────────────────────
export class EmailAlreadyExistsException extends NexoraError {
  constructor(email: string) {
    super(`Email is already registered: ${email}`, "EMAIL_ALREADY_EXISTS")
  }
}

export class EmailNotVerifiedException extends NexoraError {
  constructor() {
    super("Please verify your email address before logging in", "EMAIL_NOT_VERIFIED")
  }
}

export class AccountBannedException extends NexoraError {
  constructor() {
    super("Account is banned", "FORBIDDEN")
  }
}

export class AccountSuspendedException extends NexoraError {
  constructor() {
    super("Account is suspended", "FORBIDDEN")
  }
}

export class InvalidOtpException extends NexoraError {
  constructor() {
    super("The verification code is invalid or has expired", "INVALID_OTP")
  }
}

export class InvalidPasswordResetTokenException extends NexoraError {
  constructor() {
    super("Password reset token is invalid or has expired", "INVALID_RESET_TOKEN")
  }
}

export class InvalidRefreshTokenException extends NexoraError {
  constructor() {
    super("Refresh token is invalid or has been revoked", "INVALID_REFRESH_TOKEN")
  }
}

export class InvalidCredentialsException extends NexoraError {
  constructor() {
    // Matches the Spring handler's friendly BadCredentials message.
    super("Invalid email or password", "INVALID_CREDENTIALS")
  }
}

export class InvalidEmailDomainException extends NexoraError {
  constructor(message: string) {
    super(message, "INVALID_EMAIL_DOMAIN")
  }
}

export class ForbiddenException extends NexoraError {
  constructor(message: string) {
    super(message, "FORBIDDEN")
  }
}

export class AiUnavailableException extends NexoraError {
  constructor(message: string) {
    super(message, "AI_UNAVAILABLE")
  }
}

// Email send failure (SMTP unreachable, bad credentials, etc.) — mirrors Spring's
// MailException handler: a clear 502 with the real cause logged server-side.
export class MailDeliveryException extends NexoraError {
  constructor() {
    // Exact message from Spring's GlobalExceptionHandler.handleMailException.
    super(
      "We couldn't send the verification email right now. Please try again shortly.",
      "EMAIL_DELIVERY_FAILED"
    )
  }
}

// Maps each domain error code to its HTTP status — identical to Spring's
// GlobalExceptionHandler.resolveStatus().
export function resolveStatus(errorCode: string): number {
  switch (errorCode) {
    case "RESOURCE_NOT_FOUND":
    case "PRODUCT_NOT_FOUND":
      return 404
    case "EMAIL_ALREADY_EXISTS":
    case "DUPLICATE_SKU":
    case "PRODUCT_IN_USE":
    case "USER_ALREADY_SUSPENDED":
    case "USER_ALREADY_BANNED":
      return 409
    case "UNAUTHORIZED":
    case "INVALID_CREDENTIALS":
    case "INVALID_TOKEN":
    case "INVALID_REFRESH_TOKEN":
      return 401
    case "AI_UNAVAILABLE":
      return 503
    case "EMAIL_DELIVERY_FAILED":
      return 502
    case "FORBIDDEN":
    case "EMAIL_NOT_VERIFIED":
      return 403
    case "VALIDATION_ERROR":
    case "BUSINESS_RULE_VIOLATION":
    case "INSUFFICIENT_STOCK":
    case "INVALID_RESET_TOKEN":
    case "INVALID_OTP":
    case "INVALID_EMAIL_DOMAIN":
      return 400
    default:
      return 400
  }
}
