// Formats a backend BigDecimal (number | string) into a localized Philippine Peso string.
// Backend money arrives as either a number or a numeric string depending on the JSON codec, so we
// normalize both. Used across the tax charts' tooltips, legends, and summary cards.
export function formatPeso(
  value: number | string | null | undefined,
  options: { decimals?: number } = {}
): string {
  const decimals = options.decimals ?? 2

  const amount =
    typeof value === "string"
      ? parseFloat(value)
      : value ?? 0

  const safe = Number.isFinite(amount) ? (amount as number) : 0

  return (
    "₱" +
    safe.toLocaleString("en-PH", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  )
}

// Compact form for axis labels / chips (e.g. ₱1.2M, ₱3.4k).
export function formatPesoCompact(
  value: number | string | null | undefined
): string {
  const amount =
    typeof value === "string"
      ? parseFloat(value)
      : value ?? 0

  const safe = Number.isFinite(amount) ? (amount as number) : 0
  const abs = Math.abs(safe)

  if (abs >= 1_000_000) return "₱" + (safe / 1_000_000).toFixed(1) + "M"
  if (abs >= 1_000) return "₱" + (safe / 1_000).toFixed(1) + "k"
  return "₱" + safe.toFixed(0)
}

// Percentage of part within total, clamped and rounded for display.
export function percentOf(
  part: number,
  total: number
): string {
  if (!total) return "0%"
  return ((part / total) * 100).toFixed(1) + "%"
}
