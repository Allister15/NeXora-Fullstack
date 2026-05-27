const BASE_URL =
  "https://pools-equal-input-associate.trycloudflare.com/api/v1"

type CreateExpenseData = {
  title: string
  category: string
  amount: number
  date: string
  description: string
}

export async function createExpense(
  data: CreateExpenseData
) {

  const token =
    localStorage.getItem(
      "accessToken"
    )

  const response = await fetch(
    `${BASE_URL}/expenses`,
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
      "Failed to create expense"
    )
  }

  return result
}

export async function getExpenses() {

  const token =
    localStorage.getItem(
      "accessToken"
    )

  const response = await fetch(
    `${BASE_URL}/expenses`,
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
      "Failed to fetch expenses"
    )
  }

  return result
}