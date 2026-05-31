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