import { BASE_URL } from "../config/api"
import { extractApiError } from "../utils/apiError"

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
      extractApiError(
        result,
        "Invalid email or password"
      )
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
      extractApiError(
        result,
        "Registration failed"
      )
    )
  }

  return result
}

// Persist the access/refresh tokens + user returned by login or OTP verification.
export function persistSession(
  data: {
    accessToken: string
    refreshToken: string
    user: unknown
  }
) {
  localStorage.setItem(
    "accessToken",
    data.accessToken
  )

  localStorage.setItem(
    "refreshToken",
    data.refreshToken
  )

  localStorage.setItem(
    "user",
    JSON.stringify(data.user)
  )
}

// Confirm the 6-digit registration OTP. On success the account is activated and
// the backend returns the token pair, which we persist (the user is now logged in).
export async function verifyOtp(
  email: string,
  otp: string
) {

  const response = await fetch(
    `${BASE_URL}/auth/verify-otp`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        email,
        otp,
      }),
    }
  )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      extractApiError(
        result,
        "The verification code is invalid or has expired"
      )
    )
  }

  persistSession(result.data)

  return result
}

// Request a fresh OTP for an account still awaiting verification.
export async function resendOtp(
  email: string
) {

  const response = await fetch(
    `${BASE_URL}/auth/resend-otp`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        email,
      }),
    }
  )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      extractApiError(
        result,
        "Failed to resend code"
      )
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
      extractApiError(
        result,
        "Failed to reset password"
      )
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