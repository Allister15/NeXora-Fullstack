import { apiFetch } from "./apiClient"

export type EntityType =
  | "INDIVIDUAL"
  | "CORPORATION"
  | "BMBE"

export type TaxRegime =
  | "VAT_12"
  | "PERCENTAGE_3"
  | "FLAT_8"
  | "GRADUATED_OSD"
  | "GRADUATED_ITEMIZED"

export type TaxProfile = {
  id: string | null
  entityType: EntityType
  taxRegime: TaxRegime
  vatRegistered: boolean
  assetValue: number | string
  configured: boolean
}

export type TaxPeriodPoint = {
  period: string
  grossRevenue: number | string
  transactionTax: number | string
  profit: number | string
}

export type TaxSummary = {
  taxYear: number
  configured: boolean
  entityType: string
  taxRegime: string
  incomeTaxBasis: string
  grossRevenue: number | string
  netRevenue: number | string
  transactionTaxCollected: number | string
  preTaxNetProfit: number | string
  estimatedIncomeTax: number | string
  afterTaxNetProfit: number | string
  monthly: TaxPeriodPoint[]
  yearly: TaxPeriodPoint[]
}

// Current tenant's tax profile (or system defaults if unconfigured).
export async function getTaxProfile(): Promise<TaxProfile> {
  const response = await apiFetch("/tax/profile")
  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || "Failed to load tax profile")
  }
  return result.data
}

// Create / update the tenant's tax profile.
export async function updateTaxProfile(payload: {
  entityType: EntityType
  taxRegime: TaxRegime
  vatRegistered: boolean
  assetValue: number
}): Promise<TaxProfile> {
  const response = await apiFetch("/tax/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || "Failed to update tax profile")
  }
  return result.data
}

// Tax analytics for the dashboard charts.
export async function getTaxSummary(): Promise<TaxSummary> {
  const response = await apiFetch("/dashboard/tax-summary")
  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || "Failed to load tax summary")
  }
  return result.data
}
