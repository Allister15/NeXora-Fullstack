import { BASE_URL } from "../config/api"

type LoginData = {
  email: string
  password: string
}

type RegisterData = {
  email: string
  password: string
  businessName: string
  ownerName: string
}

export async function loginUser(
  data: LoginData
) {

  const response = await fetch(
    `${BASE_URL}/auth/login`,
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
      "Login failed"
    )
  }

  return result
}

export async function registerUser(
  data: RegisterData
) {

  const response = await fetch(
    `${BASE_URL}/auth/register`,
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
      "Registration failed"
    )
  }

  return result
}

export async function logoutUser(
  refreshToken: string
) {

  const response = await fetch(
    `${BASE_URL}/auth/logout`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        refreshToken,
      }),
    }
  )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to logout"
    )
  }

  return result
}

export async function resetPassword(
  token: string,
  newPassword: string
) {

  const response = await fetch(
    `${BASE_URL}/auth/reset-password`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        token,
        newPassword,
      }),
    }
  )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to reset password"
    )
  }

  return result
}

export async function refreshAccessToken() {

  const refreshToken =
    localStorage.getItem(
      "refreshToken"
    )

  if (!refreshToken) {

    throw new Error(
      "No refresh token found"
    )
  }

  const response = await fetch(
    `${BASE_URL}/auth/refresh`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        refreshToken,
      }),
    }
  )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to refresh token"
    )
  }

  localStorage.setItem(
    "accessToken",
    result.data.accessToken
  )

  localStorage.setItem(
    "refreshToken",
    result.data.refreshToken
  )

  localStorage.setItem(
    "user",
    JSON.stringify(
      result.data.user
    )
  )

  return result.data.accessToken
}