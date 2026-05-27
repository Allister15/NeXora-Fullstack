const BASE_URL =
  "https://pools-equal-input-associate.trycloudflare.com/api/v1"

type CreateSaleData = {
  transactionDate: string
  productId: string
  quantity: number
  sellingPrice: number
}

export async function createSale(
  data: CreateSaleData
) {

  const token =
    localStorage.getItem(
      "accessToken"
    )

  const response = await fetch(
    `${BASE_URL}/sales`,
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
      "Failed to create sale"
    )
  }

  return result
}

export async function getSales() {

  const token =
    localStorage.getItem(
      "accessToken"
    )

  const response = await fetch(
    `${BASE_URL}/sales`,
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
      "Failed to fetch sales"
    )
  }

  return result
}