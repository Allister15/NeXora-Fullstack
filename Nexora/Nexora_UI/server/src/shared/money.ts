import { Prisma } from "@prisma/client"

// Money math using Prisma's Decimal (decimal.js) so we preserve the same scale
// and HALF_UP rounding the Java BigDecimal code used. JSON responses convert
// Decimals to plain numbers (toNum) to match Jackson's numeric serialization of
// BigDecimal (the Spring backend sent money as JSON numbers, not strings).

export const Decimal = Prisma.Decimal
export type Decimal = Prisma.Decimal
export const HALF_UP = Prisma.Decimal.ROUND_HALF_UP

export function D(v: Prisma.Decimal.Value): Prisma.Decimal {
  return new Prisma.Decimal(v)
}

export const ZERO = new Prisma.Decimal(0)

// setScale(scale, HALF_UP)
export function scale(v: Prisma.Decimal.Value, places = 4): Prisma.Decimal {
  return new Prisma.Decimal(v).toDecimalPlaces(places, HALF_UP)
}

// BigDecimal → JSON number (matches Jackson's numeric output).
export function toNum(v: Prisma.Decimal.Value | null | undefined): number {
  if (v === null || v === undefined) return 0
  return new Prisma.Decimal(v).toNumber()
}

// Format a DATE column / LocalDate as "yyyy-MM-dd" (Jackson's LocalDate shape).
export function toLocalDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

// Parse a "yyyy-MM-dd" request string into a UTC-midnight Date for a DATE column.
export function parseLocalDate(s: string): Date {
  return new Date(`${s}T00:00:00.000Z`)
}
