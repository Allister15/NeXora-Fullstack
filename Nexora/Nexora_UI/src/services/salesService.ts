import { apiFetch } from "./apiClient"

type CreateSaleData = {
  transactionDate: string
  productId: string
  quantity: number
  sellingPrice: number
}

export async function createSale(
  data: CreateSaleData
) {

  const response =
    await apiFetch(
      "/sales",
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
      "Failed to create sale"
    )
  }

  return result
}

export async function getSales() {

  const response =
    await apiFetch(
      "/sales",
      {
        method: "GET",
      }
    )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to fetch sales"
    )
  }

  return result
}