import { randomUUID } from "node:crypto"
import { prisma } from "../db/prisma.js"
import { config } from "../config/env.js"
import { Decimal, D, toNum } from "../shared/money.js"
import { ResourceNotFoundException } from "../shared/errors.js"
import type { EntityType, TaxRegime, TaxProfile } from "./tax.engine.js"

export type TaxProfileRow = {
  id: string
  entity_type: string
  tax_regime: string
  vat_registered: boolean
  asset_value: Decimal
  user_id: string
}

export type TaxProfileResponse = {
  id: string | null
  entityType: string
  taxRegime: string
  vatRegistered: boolean
  assetValue: number
  configured: boolean
}

export type UpdateTaxProfileInput = {
  entityType: EntityType
  taxRegime: TaxRegime
  vatRegistered: boolean
  assetValue: number
}

// Maps a DB row to the engine's TaxProfile (Decimal asset value).
export function toEngineProfile(row: TaxProfileRow): TaxProfile {
  return {
    entityType: row.entity_type as EntityType,
    taxRegime: row.tax_regime as TaxRegime,
    vatRegistered: row.vat_registered,
    assetValue: D(row.asset_value),
  }
}

function toResponse(row: TaxProfileRow): TaxProfileResponse {
  return {
    id: row.id,
    entityType: row.entity_type,
    taxRegime: row.tax_regime,
    vatRegistered: row.vat_registered,
    assetValue: toNum(row.asset_value),
    configured: true,
  }
}

function defaultResponse(): TaxProfileResponse {
  return {
    id: null,
    entityType: config.tax.defaultEntityType,
    taxRegime: config.tax.defaultTaxRegime,
    vatRegistered: false,
    assetValue: 0,
    configured: false,
  }
}

export async function findProfileRow(userId: string): Promise<TaxProfileRow | null> {
  return (await prisma.merchant_tax_profiles.findUnique({
    where: { user_id: userId },
  })) as unknown as TaxProfileRow | null
}

export async function getProfile(userId: string): Promise<TaxProfileResponse> {
  const row = await findProfileRow(userId)
  return row ? toResponse(row) : defaultResponse()
}

export async function updateProfile(
  userId: string,
  input: UpdateTaxProfileInput
): Promise<TaxProfileResponse> {
  const existing = await findProfileRow(userId)
  const assetValue = new Decimal(input.assetValue ?? 0)

  if (existing) {
    const updated = (await prisma.merchant_tax_profiles.update({
      where: { id: existing.id },
      data: {
        entity_type: input.entityType,
        tax_regime: input.taxRegime,
        vat_registered: input.vatRegistered,
        asset_value: assetValue,
        updated_at: new Date(),
      },
    })) as unknown as TaxProfileRow
    return toResponse(updated)
  }

  const user = await prisma.users.findUnique({ where: { id: userId } })
  if (!user) throw new ResourceNotFoundException("User", userId)

  const now = new Date()
  const created = (await prisma.merchant_tax_profiles.create({
    data: {
      id: randomUUID(),
      created_at: now,
      updated_at: now,
      user_id: userId,
      entity_type: input.entityType,
      tax_regime: input.taxRegime,
      vat_registered: input.vatRegistered,
      asset_value: assetValue,
    },
  })) as unknown as TaxProfileRow
  return toResponse(created)
}
