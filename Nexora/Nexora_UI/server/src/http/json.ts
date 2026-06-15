import type { Context } from "hono"
import type { AppEnv } from "../auth/auth.middleware.js"
import { NexoraError } from "../shared/errors.js"

// Reads + parses a JSON request body, mapping malformed/empty bodies to the same
// MALFORMED_REQUEST (400) the Express backend produced.
export async function jsonBody(c: Context<AppEnv>): Promise<unknown> {
  try {
    return await c.req.json()
  } catch {
    throw new NexoraError("Malformed or missing request body", "MALFORMED_REQUEST")
  }
}
