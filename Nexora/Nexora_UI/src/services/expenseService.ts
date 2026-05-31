import { apiFetch } from "./apiClient"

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

  const response =
    await apiFetch(
      "/expenses",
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
      "Failed to create expense"
    )
  }

  return result
}

export async function getExpenses() {

  const response =
    await apiFetch(
      "/expenses",
      {
        method: "GET",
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