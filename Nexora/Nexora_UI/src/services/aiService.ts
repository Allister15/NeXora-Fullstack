const BASE_URL =
  "https://pools-equal-input-associate.trycloudflare.com/api/v1"

type SendMessageData = {
  prompt: string
  sessionId: string | null
}

export async function sendAIMessage(
  data: SendMessageData
) {

  const token =
    localStorage.getItem(
      "accessToken"
    )

  const response = await fetch(
    `${BASE_URL}/ai/chat`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",

        Authorization:
          `Bearer ${token}`,
      },

      body: JSON.stringify(data),
    }
  )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to send AI message"
    )
  }

  return result
}

export async function getAIHistory(
  sessionId: string
) {

  const token =
    localStorage.getItem(
      "accessToken"
    )

  const response = await fetch(
    `${BASE_URL}/ai/history?sessionId=${sessionId}`,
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
      "Failed to fetch AI history"
    )
  }

  return result
}