// Hand-written OpenAPI 3 document for the Node backend, served at /api/v1/docs
// and rendered by Swagger UI at /api/v1/swagger-ui.html — mirroring the springdoc
// endpoints the Spring backend exposed.

type Op = {
  tag: string
  summary: string
  secured?: boolean
  body?: boolean
  admin?: boolean
}

function op(method: string, { tag, summary, secured = true, body = false }: Op) {
  const o: any = {
    tags: [tag],
    summary,
    responses: {
      "200": { description: "OK" },
      "400": { description: "Validation / business error" },
    },
  }
  if (secured) o.security = [{ bearerAuth: [] }]
  if (body) o.requestBody = { required: true, content: { "application/json": { schema: { type: "object" } } } }
  return { [method]: o }
}

const paths: Record<string, any> = {
  "/health": { ...op("get", { tag: "Health", summary: "Service health", secured: false }) },

  // Auth
  "/auth/register": { ...op("post", { tag: "Auth", summary: "Register (sends OTP)", secured: false, body: true }) },
  "/auth/verify-otp": { ...op("post", { tag: "Auth", summary: "Verify registration OTP", secured: false, body: true }) },
  "/auth/resend-otp": { ...op("post", { tag: "Auth", summary: "Resend OTP", secured: false, body: true }) },
  "/auth/login": { ...op("post", { tag: "Auth", summary: "Login", secured: false, body: true }) },
  "/auth/refresh": { ...op("post", { tag: "Auth", summary: "Refresh tokens", secured: false, body: true }) },
  "/auth/logout": { ...op("post", { tag: "Auth", summary: "Logout / revoke refresh token", secured: false, body: true }) },
  "/auth/profile": { ...op("get", { tag: "Auth", summary: "Current user profile" }) },
  "/auth/forgot-password": { ...op("post", { tag: "Auth", summary: "Request password reset", secured: false, body: true }) },
  "/auth/reset-password": { ...op("post", { tag: "Auth", summary: "Reset password", secured: false, body: true }) },

  // Products
  "/products": {
    ...op("get", { tag: "Inventory", summary: "List products" }),
    ...op("post", { tag: "Inventory", summary: "Create product", body: true }),
  },
  "/products/{id}": {
    ...op("get", { tag: "Inventory", summary: "Get product" }),
    ...op("put", { tag: "Inventory", summary: "Update product", body: true }),
    ...op("delete", { tag: "Inventory", summary: "Delete product" }),
  },
  "/products/{id}/restock": { ...op("patch", { tag: "Inventory", summary: "Restock product", body: true }) },

  // Sales
  "/sales": {
    ...op("get", { tag: "Sales", summary: "List sales" }),
    ...op("post", { tag: "Sales", summary: "Record sale", body: true }),
  },

  // Expenses
  "/expenses": {
    ...op("get", { tag: "Expenses", summary: "List expenses" }),
    ...op("post", { tag: "Expenses", summary: "Create expense", body: true }),
  },

  // Notifications
  "/notifications": { ...op("get", { tag: "Notifications", summary: "List notifications" }) },
  "/notifications/{id}/read": { ...op("patch", { tag: "Notifications", summary: "Mark notification read" }) },

  // Tax
  "/tax/profile": {
    ...op("get", { tag: "Tax", summary: "Get tax profile" }),
    ...op("put", { tag: "Tax", summary: "Update tax profile", body: true }),
  },

  // Dashboard
  "/dashboard": { ...op("get", { tag: "Dashboard", summary: "Dashboard summary + charts" }) },
  "/dashboard/compare": { ...op("get", { tag: "Dashboard", summary: "Compare two months" }) },
  "/dashboard/periods": { ...op("get", { tag: "Dashboard", summary: "Today/week/month metrics" }) },
  "/dashboard/trends": { ...op("get", { tag: "Dashboard", summary: "Daily/weekly/monthly trends" }) },
  "/dashboard/periods/year": { ...op("get", { tag: "Dashboard", summary: "This-year metrics" }) },
  "/dashboard/trends/yearly": { ...op("get", { tag: "Dashboard", summary: "Yearly trend" }) },
  "/dashboard/expenses/breakdown": { ...op("get", { tag: "Dashboard", summary: "Expense breakdown" }) },
  "/dashboard/products/breakdown": { ...op("get", { tag: "Dashboard", summary: "Product breakdown" }) },
  "/dashboard/revenue-profit-overview": { ...op("get", { tag: "Dashboard", summary: "Revenue vs profit series" }) },
  "/dashboard/tax-summary": { ...op("get", { tag: "Dashboard", summary: "Tax analytics" }) },

  // Leaderboard
  "/leaderboard/top": { ...op("get", { tag: "Leaderboard", summary: "Top ranked businesses" }) },
  "/leaderboard/me": { ...op("get", { tag: "Leaderboard", summary: "Current user's rank" }) },

  // AI
  "/ai/chat": { ...op("post", { tag: "AI", summary: "Chat with Nova", body: true }) },
  "/ai/history": { ...op("get", { tag: "AI", summary: "Chat history" }) },

  // Calculators
  "/margin/calculate": { ...op("post", { tag: "Calculators", summary: "Margin → selling price", body: true }) },
  "/profit-simulator/calculate": { ...op("post", { tag: "Calculators", summary: "Profit simulation", body: true }) },

  // Campers
  "/campers/batches": {
    ...op("get", { tag: "Campers", summary: "List batches" }),
    ...op("post", { tag: "Campers", summary: "Create batch", body: true }),
  },
  "/campers/batches/{batchId}": { ...op("delete", { tag: "Campers", summary: "Delete batch" }) },
  "/campers/batches/{batchId}/campers": {
    ...op("get", { tag: "Campers", summary: "List campers" }),
    ...op("post", { tag: "Campers", summary: "Create camper", body: true }),
  },
  "/campers/batches/{batchId}/campers/{camperId}": {
    ...op("put", { tag: "Campers", summary: "Update camper", body: true }),
    ...op("delete", { tag: "Campers", summary: "Delete camper" }),
  },
  "/campers/batches/{batchId}/campers/{camperId}/award": {
    ...op("patch", { tag: "Campers", summary: "Toggle award", body: true }),
  },

  // Admin
  "/admin/users": { ...op("get", { tag: "Admin", summary: "List users" }) },
  "/admin/users/{id}": {
    ...op("get", { tag: "Admin", summary: "Get user" }),
    ...op("delete", { tag: "Admin", summary: "Soft-delete user" }),
  },
  "/admin/users/{id}/suspend": { ...op("patch", { tag: "Admin", summary: "Suspend user" }) },
  "/admin/users/{id}/reactivate": { ...op("patch", { tag: "Admin", summary: "Reactivate user" }) },
  "/admin/users/{id}/ban": { ...op("patch", { tag: "Admin", summary: "Ban user" }) },
  "/admin/users/{id}/unban": { ...op("patch", { tag: "Admin", summary: "Unban user" }) },
  "/admin/users/{id}/suspicious-activity/scan": { ...op("post", { tag: "Admin", summary: "Run moderation scan" }) },
  "/admin/users/{id}/suspicious-activity": { ...op("get", { tag: "Admin", summary: "Moderation logs" }) },
}

export const openapiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Nexora API",
    version: "1.0.0",
    description: "Node.js (Express + Prisma) backend for Nexora — migrated 1:1 from the Spring Boot backend.",
  },
  servers: [{ url: "/api/v1" }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
  },
  paths,
}
