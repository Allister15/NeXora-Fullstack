import { apiFetch } from "./apiClient"

export async function getProfile() {

  const response =
    await apiFetch(
      "/auth/profile",
      {
        method: "GET",
      }
    )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to fetch profile"
    )
  }

  return result
}
