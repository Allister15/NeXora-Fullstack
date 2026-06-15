import { config } from "../config/env.js"
import { Decimal, D, scale, HALF_UP } from "../shared/money.js"
import { BusinessRuleException } from "../shared/errors.js"

// Pure tax math — a faithful port of the TaxStrategy hierarchy, TransactionTaxMath,
// and GraduatedIncomeTaxCalculator. All money is Decimal at scale 4 (HALF_UP),
// matching the Java BigDecimal computations exactly.

export type EntityType = "INDIVIDUAL" | "CORPORATION" | "BMBE"
export type TaxRegime = "VAT_12" | "PERCENTAGE_3" | "FLAT_8" | "GRADUATED_OSD" | "GRADUATED_ITEMIZED"

export type TaxProfile = {
  entityType: EntityType
  taxRegime: TaxRegime
  vatRegistered: boolean
  assetValue: Decimal
}

export type TransactionTaxResult = {
  grossAmount: Decimal
  netAmount: Decimal
  taxAmount: Decimal
  rateApplied: Decimal
}

export type IncomeTaxContext = {
  grossSales: Decimal
  grossIncome: Decimal
  netTaxableIncome: Decimal
  assetValue: Decimal
}

export type IncomeTaxResult = {
  taxableBase: Decimal
  taxDue: Decimal
  effectiveRate: Decimal
  basis: string
}

// ── Config (as Decimals) ─────────────────────────────────────────────────────
const T = {
  vatRate: D(config.tax.vatRate),
  percentageTaxRate: D(config.tax.percentageTaxRate),
  flat8Rate: D(config.tax.flat8Rate),
  flat8Exemption: D(config.tax.flat8Exemption),
  mcitRate: D(config.tax.mcitRate),
  rcitRegularRate: D(config.tax.rcitRegularRate),
  rcitHigherRate: D(config.tax.rcitHigherRate),
  rcitNetIncomeThreshold: D(config.tax.rcitNetIncomeThreshold),
  rcitAssetThreshold: D(config.tax.rcitAssetThreshold),
  osdRate: D(config.tax.osdRate),
}
const osdTaxableFactor = new Decimal(1).minus(T.osdRate)

// ── TransactionTaxMath ───────────────────────────────────────────────────────
function txInclusive(gross: Decimal, rate: Decimal): TransactionTaxResult {
  const net = gross.div(new Decimal(1).plus(rate)).toDecimalPlaces(4, HALF_UP)
  const tax = gross.minus(net).toDecimalPlaces(4, HALF_UP)
  return { grossAmount: scale(gross), netAmount: net, taxAmount: tax, rateApplied: rate }
}

function txPercentage(gross: Decimal, rate: Decimal): TransactionTaxResult {
  const tax = gross.times(rate).toDecimalPlaces(4, HALF_UP)
  const net = gross.minus(tax).toDecimalPlaces(4, HALF_UP)
  return { grossAmount: scale(gross), netAmount: net, taxAmount: tax, rateApplied: rate }
}

export function txNone(gross: Decimal): TransactionTaxResult {
  return { grossAmount: gross, netAmount: gross, taxAmount: new Decimal(0), rateApplied: new Decimal(0) }
}

// ── GraduatedIncomeTaxCalculator (TRAIN law) ─────────────────────────────────
const BRACKETS: Array<{ floor: Decimal; baseTax: Decimal; rate: Decimal }> = [
  { floor: D("8000000"), baseTax: D("2202500"), rate: D("0.35") },
  { floor: D("2000000"), baseTax: D("402500"), rate: D("0.30") },
  { floor: D("800000"), baseTax: D("102500"), rate: D("0.25") },
  { floor: D("400000"), baseTax: D("22500"), rate: D("0.20") },
  { floor: D("250000"), baseTax: D("0"), rate: D("0.15") },
  { floor: D("0"), baseTax: D("0"), rate: D("0") },
]

function graduatedCompute(taxableIncome: Decimal): Decimal {
  if (taxableIncome.lessThanOrEqualTo(0)) return new Decimal(0).toDecimalPlaces(4, HALF_UP)
  for (const b of BRACKETS) {
    if (taxableIncome.greaterThan(b.floor)) {
      const excess = taxableIncome.minus(b.floor)
      return b.baseTax.plus(excess.times(b.rate)).toDecimalPlaces(4, HALF_UP)
    }
  }
  return new Decimal(0).toDecimalPlaces(4, HALF_UP)
}

// ── IncomeTaxResult helpers ──────────────────────────────────────────────────
function incomeOf(taxableBase: Decimal, taxDue: Decimal, basis: string): IncomeTaxResult {
  const base = taxableBase ?? new Decimal(0)
  const tax = taxDue ?? new Decimal(0)
  const rate = base.isZero() ? new Decimal(0) : tax.div(base).toDecimalPlaces(6, HALF_UP)
  return { taxableBase: base, taxDue: tax, effectiveRate: rate, basis }
}

function incomeExempt(basis: string): IncomeTaxResult {
  return { taxableBase: new Decimal(0), taxDue: new Decimal(0), effectiveRate: new Decimal(0), basis }
}

function effectivelyVatRegistered(p: TaxProfile): boolean {
  return p.taxRegime === "VAT_12" || p.vatRegistered
}

function max0(v: Decimal): Decimal {
  return v.greaterThan(0) ? v : new Decimal(0)
}

// ── Strategy resolution (mirrors TaxStrategyFactory + supports()) ────────────
export function computeTransactionTax(profile: TaxProfile, grossAmount: Decimal): TransactionTaxResult {
  switch (profile.entityType) {
    case "BMBE":
      return txPercentage(grossAmount, T.percentageTaxRate)
    case "CORPORATION":
      return effectivelyVatRegistered(profile)
        ? txInclusive(grossAmount, T.vatRate)
        : txPercentage(grossAmount, T.percentageTaxRate)
    case "INDIVIDUAL":
      if (profile.taxRegime === "VAT_12") return txInclusive(grossAmount, T.vatRate)
      if (profile.taxRegime === "FLAT_8") return txNone(scale(grossAmount))
      // PERCENTAGE_3 / GRADUATED_OSD / GRADUATED_ITEMIZED
      return txPercentage(grossAmount, T.percentageTaxRate)
    default:
      throw new BusinessRuleException(
        `No tax strategy is configured for: ${profile.entityType} / ${profile.taxRegime}`,
        "TAX_STRATEGY_NOT_FOUND"
      )
  }
}

export function computeIncomeTax(profile: TaxProfile, ctx: IncomeTaxContext): IncomeTaxResult {
  switch (profile.entityType) {
    case "BMBE":
      return incomeExempt("BMBE 0% income tax")

    case "CORPORATION": {
      const netTaxable = max0(ctx.netTaxableIncome)
      const grossIncome = max0(ctx.grossIncome)
      const qualifiesLower =
        netTaxable.lessThanOrEqualTo(T.rcitNetIncomeThreshold) &&
        ctx.assetValue.lessThanOrEqualTo(T.rcitAssetThreshold)
      const rcitRate = qualifiesLower ? T.rcitRegularRate : T.rcitHigherRate
      const rcit = netTaxable.times(rcitRate).toDecimalPlaces(4, HALF_UP)
      const mcit = grossIncome.times(T.mcitRate).toDecimalPlaces(4, HALF_UP)
      if (mcit.greaterThan(rcit)) {
        return incomeOf(grossIncome, mcit, "MCIT 2% (floor)")
      }
      // decimal.js toString() carries no trailing zeros, matching Java's
      // stripTrailingZeros().toPlainString() for these rates (0.20 → "20").
      const basis = `RCIT ${rcitRate.times(100).toString()}%`
      return incomeOf(netTaxable, rcit, basis)
    }

    case "INDIVIDUAL": {
      if (profile.taxRegime === "FLAT_8") {
        const taxable = max0(ctx.grossSales.minus(T.flat8Exemption))
        const tax = taxable.times(T.flat8Rate).toDecimalPlaces(4, HALF_UP)
        return incomeOf(taxable, tax, "8% Flat (over ₱250,000)")
      }
      if (profile.taxRegime === "VAT_12") {
        const taxable = max0(ctx.netTaxableIncome)
        return incomeOf(taxable, graduatedCompute(taxable), "Graduated (Itemized), VAT-registered")
      }
      if (profile.taxRegime === "GRADUATED_OSD") {
        const taxable = max0(ctx.grossSales).times(osdTaxableFactor)
        return incomeOf(taxable, graduatedCompute(taxable), "Graduated (OSD 40%)")
      }
      // PERCENTAGE_3 / GRADUATED_ITEMIZED
      const taxable = max0(ctx.netTaxableIncome)
      return incomeOf(taxable, graduatedCompute(taxable), "Graduated (Itemized)")
    }

    default:
      throw new BusinessRuleException(
        `No tax strategy is configured for: ${profile.entityType} / ${profile.taxRegime}`,
        "TAX_STRATEGY_NOT_FOUND"
      )
  }
}
