import { BASE_URL } from "../config/api"
import { refreshAccessToken } from "./authService"

export async function apiFetch(
  endpoint: string,
  options: RequestInit = {}
) {

  let token =
    localStorage.getItem(
      "accessToken"
    )

  let response =
    await fetch(
      `${BASE_URL}${endpoint}`,
      {
        ...options,

        headers: {
          ...options.headers,

          Authorization:
            `Bearer ${token}`,
        },
      }
    )

  if (
    response.status === 401 ||
    response.status === 403
  ) {

    try {

      token =
        await refreshAccessToken()

      response =
        await fetch(
          `${BASE_URL}${endpoint}`,
          {
            ...options,

            headers: {
              ...options.headers,

              Authorization:
                `Bearer ${token}`,
            },
          }
        )

    } catch {

      localStorage.removeItem(
        "accessToken"
      )

      localStorage.removeItem(
        "refreshToken"
      )

      localStorage.removeItem(
        "user"
      )

      window.location.href =
        "/login"

      throw new Error(
        "Session expired"
      )
    }
  }

  return response
}