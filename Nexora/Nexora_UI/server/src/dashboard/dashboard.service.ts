import { prisma } from "../db/prisma.js"
import { Decimal, D, toNum, HALF_UP } from "../shared/money.js"
import {
  businessToday,
  ymd,
  ym,
  yearOf,
  addDays,
  addWeeks,
  addMonths,
  mondayOf,
  firstOfMonth,
  endOfMonth,
  firstOfYear,
  lastOfYear,
  isAfter,
} from "../shared/businessDate.js"
import { findProfileRow, toEngineProfile } from "../tax/tax.service.js"
import { computeIncomeTax } from "../tax/tax.engine.js"

type Sale = { date: Date; revenue: Decimal; profit: Decimal; quantity: number; tax_amount: Decimal; product_id: string; productName: string }
type Expense = { date: Date; amount: Decimal; category: string }
type Product = { cost_price: Decimal; quantity: number }

async function loadSales(userId: string): Promise<Sale[]> {
  const rows = await prisma.transactions.findMany({
    where: { user_id: userId },
    include: { products: { select: { name: true } } },
  })
  return rows.map((r) => ({
    date: r.date,
    revenue: D(r.revenue),
    profit: D(r.profit),
    quantity: r.quantity,
    tax_amount: D(r.tax_amount),
    product_id: r.product_id,
    productName: (r as any).products.name as string,
  }))
}
async function loadExpenses(userId: string): Promise<Expense[]> {
  const rows = await prisma.expenses.findMany({ where: { user_id: userId } })
  return rows.map((r) => ({ date: r.date, amount: D(r.amount), category: r.category }))
}
async function loadProducts(userId: string): Promise<Product[]> {
  const rows = await prisma.products.findMany({ where: { user_id: userId } })
  return rows.map((r) => ({ cost_price: D(r.cost_price), quantity: r.quantity }))
}

function sum<T>(items: T[], val: (t: T) => Decimal): Decimal {
  return items.reduce((acc, it) => acc.plus(val(it)), new Decimal(0))
}

function bucketByDate<T>(items: T[], getDate: (t: T) => Date, getVal: (t: T) => Decimal): Map<string, Decimal> {
  const map = new Map<string, Decimal>()
  for (const it of items) {
    const key = ymd(getDate(it))
    map.set(key, (map.get(key) ?? new Decimal(0)).plus(getVal(it)))
  }
  return map
}

function sumRange(byDate: Map<string, Decimal>, start: Date, end: Date): Decimal {
  let total = new Decimal(0)
  for (let day = start; !isAfter(day, end); day = addDays(day, 1)) {
    total = total.plus(byDate.get(ymd(day)) ?? new Decimal(0))
  }
  return total
}

function bucketByMonth<T>(items: T[], getDate: (t: T) => Date, getVal: (t: T) => Decimal): Map<string, Decimal> {
  const map = new Map<string, Decimal>()
  for (const it of items) {
    const key = ym(getDate(it))
    map.set(key, (map.get(key) ?? new Decimal(0)).plus(getVal(it)))
  }
  return map
}

function earliestActivity(sales: Sale[], expenses: Expense[], fallback: Date): Date {
  let min: Date | null = null
  for (const s of sales) if (!min || s.date.getTime() < min.getTime()) min = s.date
  for (const e of expenses) if (!min || e.date.getTime() < min.getTime()) min = e.date
  return min ?? fallback
}

// ── GET /dashboard ───────────────────────────────────────────────────────────
export async function getDashboard(userId: string) {
  const [sales, expenses, products] = [await loadSales(userId), await loadExpenses(userId), await loadProducts(userId)]

  const totalRevenue = sum(sales, (s) => s.revenue)
  const totalExpenses = sum(expenses, (e) => e.amount)
  const totalProfit = sum(sales, (s) => s.profit)
  const inventoryValue = sum(products, (p) => p.cost_price.times(p.quantity))

  const revByMonth = bucketByMonth(sales, (s) => s.date, (s) => s.revenue)
  const monthlyRevenue = [...revByMonth.keys()]
    .sort()
    .map((period) => ({ period, value: toNum(revByMonth.get(period)!) }))

  const expByCat = new Map<string, Decimal>()
  for (const e of expenses) expByCat.set(e.category, (expByCat.get(e.category) ?? new Decimal(0)).plus(e.amount))
  const expenseDistribution = [...expByCat.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => a.category.localeCompare(b.category))
    .map((c) => ({ category: c.category, amount: toNum(c.amount) }))

  const profitByMonth = bucketByMonth(sales, (s) => s.date, (s) => s.profit)
  const expenseByMonth = bucketByMonth(expenses, (e) => e.date, (e) => e.amount)
  const months = [...new Set([...profitByMonth.keys(), ...expenseByMonth.keys()])].sort()
  const profitTrend = months.map((period) => ({
    period,
    value: toNum((profitByMonth.get(period) ?? new Decimal(0)).minus(expenseByMonth.get(period) ?? new Decimal(0))),
  }))

  return {
    summary: {
      totalRevenue: toNum(totalRevenue),
      totalExpenses: toNum(totalExpenses),
      netIncome: toNum(totalProfit.minus(totalExpenses)),
      inventoryValue: toNum(inventoryValue),
    },
    monthlyRevenue,
    expenseDistribution,
    profitTrend,
  }
}

// ── GET /dashboard/compare ───────────────────────────────────────────────────
export async function compareMonths(userId: string, monthA: string, monthB: string) {
  const sales = await loadSales(userId)
  const expenses = await loadExpenses(userId)

  function monthSummary(period: string) {
    const [y, m] = period.split("-").map(Number)
    const start = new Date(Date.UTC(y, m - 1, 1))
    const end = endOfMonth(start)
    const inRange = (d: Date) => !isAfter(start, d) && !isAfter(d, end)
    const revenue = sum(sales.filter((s) => inRange(s.date)), (s) => s.revenue)
    const grossProfit = sum(sales.filter((s) => inRange(s.date)), (s) => s.profit)
    const exp = sum(expenses.filter((e) => inRange(e.date)), (e) => e.amount)
    return { period, revenue, expenses: exp, grossProfit, netProfit: grossProfit.minus(exp) }
  }

  const a = monthSummary(monthA)
  const b = monthSummary(monthB)
  const out = (s: typeof a) => ({
    period: s.period,
    revenue: toNum(s.revenue),
    expenses: toNum(s.expenses),
    grossProfit: toNum(s.grossProfit),
    netProfit: toNum(s.netProfit),
  })
  return {
    monthA: out(a),
    monthB: out(b),
    delta: {
      revenue: toNum(b.revenue.minus(a.revenue)),
      expenses: toNum(b.expenses.minus(a.expenses)),
      grossProfit: toNum(b.grossProfit.minus(a.grossProfit)),
      netProfit: toNum(b.netProfit.minus(a.netProfit)),
    },
  }
}

// ── GET /dashboard/periods ───────────────────────────────────────────────────
export async function getPeriodSummary(userId: string) {
  const sales = await loadSales(userId)
  const expenses = await loadExpenses(userId)
  const revByDate = bucketByDate(sales, (s) => s.date, (s) => s.revenue)
  const profitByDate = bucketByDate(sales, (s) => s.date, (s) => s.profit)
  const expByDate = bucketByDate(expenses, (e) => e.date, (e) => e.amount)

  const today = businessToday()
  const weekStart = mondayOf(today)
  const monthStart = firstOfMonth(today)

  const metrics = (label: string, start: Date, end: Date) => {
    const revenue = sumRange(revByDate, start, end)
    const grossProfit = sumRange(profitByDate, start, end)
    const exp = sumRange(expByDate, start, end)
    return { label, revenue: toNum(revenue), netProfit: toNum(grossProfit.minus(exp)) }
  }

  return {
    today: metrics("Today", today, today),
    thisWeek: metrics("This Week", weekStart, addDays(weekStart, 6)),
    thisMonth: metrics("This Month", monthStart, endOfMonth(today)),
  }
}

// ── GET /dashboard/trends ────────────────────────────────────────────────────
export async function getTrends(userId: string) {
  const sales = await loadSales(userId)
  const expenses = await loadExpenses(userId)
  const revByDate = bucketByDate(sales, (s) => s.date, (s) => s.revenue)
  const profitByDate = bucketByDate(sales, (s) => s.date, (s) => s.profit)
  const expByDate = bucketByDate(expenses, (e) => e.date, (e) => e.amount)

  const today = businessToday()
  const weekStart = mondayOf(today)
  const month = firstOfMonth(today)
  const earliest = earliestActivity(sales, expenses, today)

  const point = (label: string, start: Date, end: Date) => {
    const revenue = sumRange(revByDate, start, end)
    const grossProfit = sumRange(profitByDate, start, end)
    const exp = sumRange(expByDate, start, end)
    return { label, revenue: toNum(revenue), netProfit: toNum(grossProfit.minus(exp)) }
  }

  const daily = []
  for (let day = earliest; !isAfter(day, today); day = addDays(day, 1)) daily.push(point(ymd(day), day, day))

  const weekly = []
  for (let w = mondayOf(earliest); !isAfter(w, weekStart); w = addWeeks(w, 1)) weekly.push(point(ymd(w), w, addDays(w, 6)))

  const monthly = []
  for (let m = firstOfMonth(earliest); !isAfter(m, month); m = addMonths(m, 1))
    monthly.push(point(ym(m), m, endOfMonth(m)))

  return { daily, weekly, monthly }
}

// ── GET /dashboard/periods/year ──────────────────────────────────────────────
export async function getYearlyPeriod(userId: string) {
  const sales = await loadSales(userId)
  const expenses = await loadExpenses(userId)
  const today = businessToday()
  const start = firstOfYear(yearOf(today))
  const end = lastOfYear(yearOf(today))
  const inRange = (d: Date) => !isAfter(start, d) && !isAfter(d, end)
  const revenue = sum(sales.filter((s) => inRange(s.date)), (s) => s.revenue)
  const grossProfit = sum(sales.filter((s) => inRange(s.date)), (s) => s.profit)
  const exp = sum(expenses.filter((e) => inRange(e.date)), (e) => e.amount)
  return { label: "This Year", revenue: toNum(revenue), netProfit: toNum(grossProfit.minus(exp)) }
}

// ── GET /dashboard/trends/yearly ─────────────────────────────────────────────
export async function getYearlyTrend(userId: string) {
  const sales = await loadSales(userId)
  const expenses = await loadExpenses(userId)
  const revByDate = bucketByDate(sales, (s) => s.date, (s) => s.revenue)
  const profitByDate = bucketByDate(sales, (s) => s.date, (s) => s.profit)
  const expByDate = bucketByDate(expenses, (e) => e.date, (e) => e.amount)

  const today = businessToday()
  const earliest = earliestActivity(sales, expenses, today)

  const out = []
  for (let year = yearOf(earliest); year <= yearOf(today); year++) {
    const start = firstOfYear(year)
    const end = lastOfYear(year)
    const revenue = sumRange(revByDate, start, end)
    const grossProfit = sumRange(profitByDate, start, end)
    const exp = sumRange(expByDate, start, end)
    out.push({ label: String(year), revenue: toNum(revenue), netProfit: toNum(grossProfit.minus(exp)) })
  }
  return out
}

// ── GET /dashboard/expenses/breakdown ────────────────────────────────────────
export async function getExpenseBreakdown(userId: string) {
  const expenses = await loadExpenses(userId)
  const byCat = new Map<string, Decimal>()
  for (const e of expenses) byCat.set(e.category, (byCat.get(e.category) ?? new Decimal(0)).plus(e.amount))
  return [...byCat.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount.comparedTo(a.amount))
    .map((c) => ({ category: c.category, amount: toNum(c.amount) }))
}

// ── GET /dashboard/products/breakdown ────────────────────────────────────────
export async function getProductBreakdown(userId: string, topN: number) {
  const safeTopN = Math.max(1, topN)
  const sales = await loadSales(userId)

  const byProduct = new Map<string, { name: string; units: number; revenue: Decimal }>()
  for (const s of sales) {
    const agg = byProduct.get(s.product_id) ?? { name: s.productName, units: 0, revenue: new Decimal(0) }
    agg.units += s.quantity
    agg.revenue = agg.revenue.plus(s.revenue)
    byProduct.set(s.product_id, agg)
  }

  const ranked = [...byProduct.values()].sort((a, b) => b.units - a.units)
  const slices: Array<{ productName: string; units: number; revenue: number; aggregate: boolean }> = []
  let totalUnits = 0
  let totalRevenue = new Decimal(0)

  for (let i = 0; i < ranked.length && i < safeTopN; i++) {
    slices.push({ productName: ranked[i].name, units: ranked[i].units, revenue: toNum(ranked[i].revenue), aggregate: false })
    totalUnits += ranked[i].units
    totalRevenue = totalRevenue.plus(ranked[i].revenue)
  }

  if (ranked.length > safeTopN) {
    let otherUnits = 0
    let otherRevenue = new Decimal(0)
    for (let i = safeTopN; i < ranked.length; i++) {
      otherUnits += ranked[i].units
      otherRevenue = otherRevenue.plus(ranked[i].revenue)
    }
    slices.push({ productName: "Other", units: otherUnits, revenue: toNum(otherRevenue), aggregate: true })
    totalUnits += otherUnits
    totalRevenue = totalRevenue.plus(otherRevenue)
  }

  return { slices, totalUnits, totalRevenue: toNum(totalRevenue), distinctProducts: ranked.length }
}

// ── GET /dashboard/revenue-profit-overview ───────────────────────────────────
export async function getRevenueProfitOverview(userId: string, months: number) {
  const safeMonths = Math.max(1, months)
  const sales = await loadSales(userId)
  const expenses = await loadExpenses(userId)

  const revByMonth = bucketByMonth(sales, (s) => s.date, (s) => s.revenue)
  const profitByMonth = bucketByMonth(sales, (s) => s.date, (s) => s.profit)
  const expenseByMonth = bucketByMonth(expenses, (e) => e.date, (e) => e.amount)

  const today = businessToday()
  const end = firstOfMonth(today)
  const start = addMonths(end, -(safeMonths - 1))

  const categories: string[] = []
  const revenueValues: number[] = []
  const netProfitValues: number[] = []
  for (let m = start; !isAfter(m, end); m = addMonths(m, 1)) {
    const key = ym(m)
    categories.push(key)
    revenueValues.push(toNum(revByMonth.get(key) ?? new Decimal(0)))
    const gross = profitByMonth.get(key) ?? new Decimal(0)
    const exp = expenseByMonth.get(key) ?? new Decimal(0)
    netProfitValues.push(toNum(gross.minus(exp)))
  }

  return {
    categories,
    series: [
      { key: "revenue", label: "Revenue", values: revenueValues },
      { key: "netProfit", label: "Net Profit", values: netProfitValues },
    ],
  }
}

// ── GET /dashboard/tax-summary ───────────────────────────────────────────────
function scale2(v: Decimal): number {
  return toNum(v.toDecimalPlaces(2, HALF_UP))
}

export async function getTaxSummary(userId: string) {
  const sales = await loadSales(userId)
  const expenses = await loadExpenses(userId)
  const today = businessToday()
  const year = yearOf(today)
  const start = firstOfYear(year)
  const end = lastOfYear(year)
  const inRange = (d: Date) => !isAfter(start, d) && !isAfter(d, end)

  const grossRevenue = sum(sales.filter((s) => inRange(s.date)), (s) => s.revenue)
  const transactionTax = sum(sales.filter((s) => inRange(s.date)), (s) => s.tax_amount)
  const netRevenue = grossRevenue.minus(transactionTax)
  const grossIncome = sum(sales.filter((s) => inRange(s.date)), (s) => s.profit)
  const totalExpenses = sum(expenses.filter((e) => inRange(e.date)), (e) => e.amount)
  const preTaxNetProfit = grossIncome.minus(totalExpenses)

  const profileRow = await findProfileRow(userId)
  let estimatedIncomeTax = new Decimal(0)
  let basis = "No tax profile configured"
  let entityType = "—"
  let regime = "—"
  let configured = false

  if (profileRow) {
    const profile = toEngineProfile(profileRow)
    configured = true
    entityType = profile.entityType
    regime = profile.taxRegime
    const result = computeIncomeTax(profile, {
      grossSales: netRevenue,
      grossIncome,
      netTaxableIncome: preTaxNetProfit,
      assetValue: profile.assetValue,
    })
    estimatedIncomeTax = result.taxDue
    basis = result.basis
  }

  const afterTaxNetProfit = preTaxNetProfit.minus(estimatedIncomeTax)

  // Aggregate per year-month for the history charts.
  const byMonth = new Map<string, { gross: Decimal; tax: Decimal; profit: Decimal }>()
  for (const s of sales) {
    const key = ym(s.date)
    const acc = byMonth.get(key) ?? { gross: new Decimal(0), tax: new Decimal(0), profit: new Decimal(0) }
    acc.gross = acc.gross.plus(s.revenue)
    acc.tax = acc.tax.plus(s.tax_amount)
    acc.profit = acc.profit.plus(s.profit)
    byMonth.set(key, acc)
  }
  const sortedKeys = [...byMonth.keys()].sort()

  const monthly = sortedKeys
    .filter((k) => Number(k.slice(0, 4)) === year)
    .map((k) => {
      const a = byMonth.get(k)!
      return { period: k, grossRevenue: scale2(a.gross), transactionTax: scale2(a.tax), profit: scale2(a.profit) }
    })

  const byYear = new Map<number, { gross: Decimal; tax: Decimal; profit: Decimal }>()
  for (const k of sortedKeys) {
    const y = Number(k.slice(0, 4))
    const a = byMonth.get(k)!
    const acc = byYear.get(y) ?? { gross: new Decimal(0), tax: new Decimal(0), profit: new Decimal(0) }
    acc.gross = acc.gross.plus(a.gross)
    acc.tax = acc.tax.plus(a.tax)
    acc.profit = acc.profit.plus(a.profit)
    byYear.set(y, acc)
  }
  const yearly = [...byYear.keys()]
    .sort((a, b) => a - b)
    .map((y) => {
      const a = byYear.get(y)!
      return { period: String(y), grossRevenue: scale2(a.gross), transactionTax: scale2(a.tax), profit: scale2(a.profit) }
    })

  return {
    taxYear: year,
    configured,
    entityType,
    taxRegime: regime,
    incomeTaxBasis: basis,
    grossRevenue: scale2(grossRevenue),
    netRevenue: scale2(netRevenue),
    transactionTaxCollected: scale2(transactionTax),
    preTaxNetProfit: scale2(preTaxNetProfit),
    estimatedIncomeTax: scale2(estimatedIncomeTax),
    afterTaxNetProfit: scale2(afterTaxNetProfit),
    monthly,
    yearly,
  }
}
