import { Hono } from "hono"
import { cors } from "hono/cors"
import { config } from "./config/env.js"
import { ok } from "./shared/apiResponse.js"
import { NexoraError, resolveStatus, type FieldErrorDetail } from "./shared/errors.js"
import { authenticate, type AppEnv } from "./auth/auth.middleware.js"
import { prismaStore, createPrismaClient } from "./db/prisma.js"
import { authRouter } from "./auth/auth.controller.js"
import { productRouter } from "./inventory/product.controller.js"
import { expenseRouter } from "./expenses/expense.controller.js"
import { saleRouter } from "./sales/sale.controller.js"
import { notificationRouter } from "./notifications/notification.controller.js"
import { taxRouter } from "./tax/tax.controller.js"
import { dashboardRouter } from "./dashboard/dashboard.controller.js"
import { leaderboardRouter } from "./leaderboard/leaderboard.controller.js"
import { aiRouter } from "./ai/ai.controller.js"
import { adminRouter } from "./admin/admin.controller.js"
import { camperRouter } from "./campers/campers.controller.js"
import { marginRouter } from "./calculators/margin.controller.js"
import { profitSimulatorRouter } from "./calculators/profitSimulator.controller.js"
import { openapiSpec } from "./docs/openapi.js"

const REASON: Record<number, string> = {
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Unavailable",
}

// Error JSON shape — identical to Spring's ApiErrorResponse / the Express backend.
function errorBody(status: number, message: string, errorCode: string, path: string, fieldErrors: FieldErrorDetail[] | null) {
  return {
    timestamp: new Date().toISOString(),
    status,
    error: REASON[status] ?? "Error",
    message,
    errorCode,
    path,
    fieldErrors,
  }
}

// Minimal Swagger UI page (CDN-hosted assets) — swagger-ui-express can't run on
// Workers, so we serve the static page + the OpenAPI JSON at /docs.
const SWAGGER_HTML = `<!doctype html><html><head><meta charset="utf-8"/><title>Nexora API</title>
<link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"/></head>
<body><div id="swagger"></div>
<script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
<script>window.onload=()=>SwaggerUIBundle({url:'/api/v1/docs',dom_id:'#swagger'})</script>
</body></html>`

export function createApp(): Hono<AppEnv> {
  const api = new Hono<AppEnv>()

  // CORS (needed for local cross-origin dev; same-origin in production is a no-op).
  api.use(
    "*",
    cors({
      origin: config.corsOrigins,
      allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowHeaders: ["Authorization", "Content-Type"],
      credentials: true,
    }),
  )

  // One Prisma client per request (scoped via AsyncLocalStorage), disconnected
  // when the request settles so no Neon WebSocket lingers and "hangs" the Worker.
  api.use("*", async (c, next) => {
    const client = createPrismaClient()
    try {
      await prismaStore.run(client, () => next())
    } finally {
      const settle = client.$disconnect().catch(() => {})
      if (c.executionCtx) c.executionCtx.waitUntil(settle)
      else await settle
    }
  })

  // Resolve the JWT principal (if any) for every request.
  api.use("*", authenticate)

  // Health (public).
  api.get("/health", (c) => c.json(ok({ status: "UP", service: "nexora-backend" })))

  // API docs (public).
  api.get("/docs", (c) => c.json(openapiSpec))
  api.get("/swagger-ui.html", (c) => c.html(SWAGGER_HTML))

  // ── Module routers ─────────────────────────────────────────────────────────
  api.route("/auth", authRouter)
  api.route("/products", productRouter)
  api.route("/expenses", expenseRouter)
  api.route("/sales", saleRouter)
  api.route("/notifications", notificationRouter)
  api.route("/tax", taxRouter)
  api.route("/dashboard", dashboardRouter)
  api.route("/leaderboard", leaderboardRouter)
  api.route("/ai", aiRouter)
  api.route("/admin", adminRouter)
  api.route("/campers", camperRouter)
  api.route("/margin", marginRouter)
  api.route("/profit-simulator", profitSimulatorRouter)

  const app = new Hono<AppEnv>()
  app.route("/api/v1", api)

  // 404 for unknown routes.
  app.notFound((c) =>
    c.json(errorBody(404, `No handler for ${c.req.method} ${c.req.path}`, "RESOURCE_NOT_FOUND", c.req.path, null), 404),
  )

  // Central error handler — converts thrown errors into the consistent envelope.
  app.onError((err, c) => {
    const path = c.req.path
    if (err instanceof NexoraError) {
      const status = err.statusOverride ?? resolveStatus(err.errorCode)
      return c.json(errorBody(status, err.message, err.errorCode, path, err.fieldErrors ?? null), status as 400)
    }
    // eslint-disable-next-line no-console
    console.error(`Unhandled exception on ${c.req.method} ${path}`, err)
    return c.json(errorBody(500, "An unexpected error occurred", "INTERNAL_ERROR", path, null), 500)
  })

  return app
}
