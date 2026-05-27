const BASE_URL =
  "http://localhost:8080/api/v1"

export async function getNotifications() {

  const token =
    localStorage.getItem(
      "accessToken"
    )

  const response = await fetch(
    `${BASE_URL}/notifications`,
    {
      method: "GET",

      headers: {
        Authorization:
          `Bearer ${token}`,
      },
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

  const token =
    localStorage.getItem(
      "accessToken"
    )

  const response = await fetch(
    `${BASE_URL}/notifications/${id}/read`,
    {
      method: "PATCH",

      headers: {
        Authorization:
          `Bearer ${token}`,
      },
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