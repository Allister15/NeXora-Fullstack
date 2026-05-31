import { apiFetch } from "./apiClient"

type ProductData = {
  name: string
  sku: string
  costPrice: number
  sellingPrice: number
  quantity: number
  minimumThreshold: number
  category: string
  description: string
}

export async function getProducts() {

  const response =
    await apiFetch(
      "/products",
      {
        method: "GET",
      }
    )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to fetch products"
    )
  }

  return result
}

export async function createProduct(
  data: ProductData
) {

  const response =
    await apiFetch(
      "/products",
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
      "Failed to create product"
    )
  }

  return result
}

export async function restockProduct(
  id: string,
  quantity: number
) {

  const response =
    await apiFetch(
      `/products/${id}/restock`,
      {
        method: "PATCH",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          quantity,
        }),
      }
    )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to restock product"
    )
  }

  return result
}

export async function deleteProduct(
  id: string
) {

  const response =
    await apiFetch(
      `/products/${id}`,
      {
        method: "DELETE",
      }
    )

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message ||
      "Failed to delete product"
    )
  }

  return result
}

export async function updateProduct(
  id: string,
  data: ProductData
) {

  const response =
    await apiFetch(
      `/products/${id}`,
      {
        method: "PUT",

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
      "Failed to update product"
    )
  }

  return result
}