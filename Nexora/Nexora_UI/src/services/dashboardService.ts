import { apiFetch } from "./apiClient"

export async function getDashboard() {

  const response =
    await apiFetch(
      "/dashboard",
      {
        method: "GET",
      }
    )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to fetch dashboard"
    )
  }

  return result
}

export async function compareMonths(
  monthA: string,
  monthB: string
) {

  const response =
    await apiFetch(
      `/dashboard/compare?monthA=${monthA}&monthB=${monthB}`,
      {
        method: "GET",
      }
    )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to compare months"
    )
  }

  return result
}

export async function getTrends() {

  const response =
    await apiFetch(
      "/dashboard/trends",
      {
        method: "GET",
      }
    )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to fetch trends"
    )
  }

  return result
}

export async function getPeriodSummary() {

  const response =
    await apiFetch(
      "/dashboard/periods",
      {
        method: "GET",
      }
    )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to fetch period summary"
    )
  }

  return result
}

// ---- Additive feature endpoints (OCP): each new chart/card uses its own
// dedicated fetcher, so existing callers are not affected.

export async function getYearlyPeriod() {
  const response = await apiFetch("/dashboard/periods/year")
  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch yearly period")
  }
  return result
}

export async function getYearlyTrend() {
  const response = await apiFetch("/dashboard/trends/yearly")
  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch yearly trend")
  }
  return result
}

export async function getExpenseBreakdown() {
  const response = await apiFetch("/dashboard/expenses/breakdown")
  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch expense breakdown")
  }
  return result
}

export async function getProductBreakdown(topN = 6) {
  const response = await apiFetch(`/dashboard/products/breakdown?topN=${topN}`)
  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch product breakdown")
  }
  return result
}

export async function getRevenueProfitOverview(months = 12) {
  const response = await apiFetch(`/dashboard/revenue-profit-overview?months=${months}`)
  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch revenue & profit overview")
  }
  return result
}