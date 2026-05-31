import { apiFetch } from "./apiClient"

export async function getTopLeaderboard(
  limit = 10
) {

  const response =
    await apiFetch(
      `/leaderboard/top?limit=${limit}`
    )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to fetch leaderboard"
    )
  }

  return result
}

export async function getMyLeaderboardRank() {

  const response =
    await apiFetch(
      "/leaderboard/me"
    )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to fetch ranking"
    )
  }

  return result
}