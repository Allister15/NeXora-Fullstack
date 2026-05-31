import { apiFetch } from "./apiClient"

type SendMessageData = {
  prompt: string
  sessionId: string | null
}

export async function sendAIMessage(
  data: SendMessageData
) {

  const response =
    await apiFetch(
      "/ai/chat",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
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

  const response =
    await apiFetch(
      `/ai/history?sessionId=${sessionId}`,
      {
        method: "GET",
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