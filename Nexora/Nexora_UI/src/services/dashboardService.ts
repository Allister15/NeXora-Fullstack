const BASE_URL =
  "https://pools-equal-input-associate.trycloudflare.com/api/v1"

export async function getDashboard() {

  const token =
    localStorage.getItem(
      "accessToken"
    )

  const response = await fetch(
    `${BASE_URL}/dashboard`,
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
      "Failed to fetch dashboard"
    )
  }

  return result
}