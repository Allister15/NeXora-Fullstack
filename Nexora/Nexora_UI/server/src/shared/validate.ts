import { z, ZodError, type ZodTypeAny } from "zod"
import { ValidationException, type FieldErrorDetail } from "./errors.js"

// Validates a request body against a zod schema. On failure it throws a
// ValidationException carrying field-level errors in the same shape Spring's
// MethodArgumentNotValidException produced: { field, message } with errorCode
// VALIDATION_ERROR and message "Validation failed".
export function validateBody<S extends ZodTypeAny>(schema: S, body: unknown): z.infer<S> {
  try {
    return schema.parse(body)
  } catch (err) {
    if (err instanceof ZodError) {
      const fieldErrors: FieldErrorDetail[] = err.errors.map((e) => ({
        field: String(e.path[0] ?? ""),
        message: e.message,
      }))
      throw new ValidationException(fieldErrors)
    }
    throw err
  }
}
