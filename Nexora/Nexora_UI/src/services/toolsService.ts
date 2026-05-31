import { apiFetch } from "./apiClient"

type MarginData = {
  cost: number
  margin: number
}

type ProfitData = {
  productCost: number
  sellingPrice: number
  unitsSold: number
  fixedExpenses: number
}

export async function calculateMargin(
  data: MarginData
) {

  const response =
    await apiFetch(
      "/margin/calculate",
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
      "Failed to calculate margin"
    )
  }

  return result
}

export async function simulateProfit(
  data: ProfitData
) {

  const response =
    await apiFetch(
      "/profit-simulator/calculate",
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
      "Failed to simulate profit"
    )
  }

  return result
}
