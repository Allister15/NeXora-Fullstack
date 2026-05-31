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