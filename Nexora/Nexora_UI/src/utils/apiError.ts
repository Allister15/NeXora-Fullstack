// Pulls the most useful, user-facing message out of the backend's
// ApiErrorResponse body.
//
// The backend returns:
//   { message, errorCode, fieldErrors: [{ field, message }, ...] }
//
// For validation failures `message` is just the generic "Validation failed",
// while the real reasons ("Email must be valid", "Password must include…")
// live in `fieldErrors`. Prefer those so the user sees exactly what's wrong.
export function extractApiError(
  result: any,
  fallback: string
): string {

  const fieldErrors = result?.fieldErrors

  if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {

    const joined = fieldErrors
      .map((f: { message?: string }) => f?.message)
      .filter(Boolean)
      .join("\n")

    if (joined) {
      return joined
    }
  }

  return result?.message || fallback
}
