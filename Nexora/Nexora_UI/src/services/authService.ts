const BASE_URL =
  "https://pools-equal-input-associate.trycloudflare.com/api/v1"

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