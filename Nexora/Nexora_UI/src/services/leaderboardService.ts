import { apiFetch } from "./apiClient"

export type LeaderboardScope =
  | "daily"
  | "monthly"
  | "yearly"
  | "overall"

export async function getTopLeaderboard(
  limit = 10,
  scope?: LeaderboardScope
) {

  const query = new URLSearchParams({ limit: String(limit) })
  if (scope) query.set("scope", scope)

  const response =
    await apiFetch(
      `/leaderboard/top?${query.toString()}`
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

export async function getMyLeaderboardRank(
  scope?: LeaderboardScope
) {

  const query = new URLSearchParams()
  if (scope) query.set("scope", scope)

  const response =
    await apiFetch(
      `/leaderboard/me${query.toString() ? `?${query.toString()}` : ""}`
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
