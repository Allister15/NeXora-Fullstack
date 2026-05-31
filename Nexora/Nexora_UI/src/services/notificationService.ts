import { apiFetch } from "./apiClient"

export async function getNotifications() {

  const response =
    await apiFetch(
      "/notifications",
      {
        method: "GET",
      }
    )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to fetch notifications"
    )
  }

  return result
}

export async function markNotificationAsRead(
  id: string
) {

  const response =
    await apiFetch(
      `/notifications/${id}/read`,
      {
        method: "PATCH",
      }
    )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to update notification"
    )
  }

  return result
}