import { useEffect, useState } from "react"

import MainLayout from "../layouts/MainLayout"
import TrendChart from "../components/TrendChart"
import TaxBreakdownCharts from "../components/TaxBreakdownCharts"
import PageWrapper from "../components/PageWrapper"
import MultiSeriesLineChart, {
  type MetricSeries,
} from "../components/MultiSeriesLineChart"
import CategoryPieChart, {
  type PieSlice,
} from "../components/CategoryPieChart"

import {
  DollarSign,
  Wallet,
  TrendingUp,
  Package,
  ArrowRightLeft,
  Loader2,
  PieChart as PieChartIcon,
  Boxes,
  LineChart as LineChartIcon,
} from "lucide-react"

import { toast } from "sonner"

import {
  getDashboard,
  getPeriodSummary,
  compareMonths,
  getYearlyPeriod,
  getExpenseBreakdown,
  getProductBreakdown,
  getRevenueProfitOverview,
} from "../services/dashboardService"

type PeriodCard = {
  label: string
  revenue: number
  netProfit: number
}

type ProductSlice = {
  productName: string
  units: number
  revenue: number
  aggregate: boolean
}

type ProductBreakdown = {
  slices: ProductSlice[]
  totalUnits: number
  totalRevenue: number
  distinctProducts: number
}

type CategorySlice = {
  category: string
  amount: number
}

type RevenueProfitOverview = {
  categories: string[]
  series: MetricSeries[]
}

export default function Dashboard() {

  const [dashboard, setDashboard] =
    useState<any>(null)

  const [periods, setPeriods] =
    useState<any>(null)

  const [monthA, setMonthA] =
    useState("")

  const [monthB, setMonthB] =
    useState("")

  const [comparison, setComparison] =
    useState<any>(null)

  const [comparing, setComparing] =
    useState(false)

  // Additive feature state — independent of the existing dashboard/period state.
  const [yearPeriod, setYearPeriod] =
    useState<PeriodCard | null>(null)

  const [expenseBreakdown, setExpenseBreakdown] =
    useState<CategorySlice[]>([])

  const [productBreakdown, setProductBreakdown] =
    useState<ProductBreakdown | null>(null)

  const [revenueProfit, setRevenueProfit] =
    useState<RevenueProfitOverview | null>(null)

  async function fetchDashboard() {

    try {

      const result =
        await getDashboard()

      console.log(result.data)

      setDashboard(result.data)

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to fetch dashboard"
      )
    }
  }

  async function fetchPeriods() {

    try {

      const result =
        await getPeriodSummary()

      setPeriods(result.data)

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to fetch period summary"
      )
    }
  }

  async function handleCompare() {

    if (!monthA || !monthB) {

      toast.error(
        "Please select both months"
      )

      return
    }

    setComparing(true)

    try {

      const result =
        await compareMonths(
          monthA,
          monthB
        )

      setComparison(result.data)

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to compare months"
      )
    }

    setComparing(false)
  }

  async function fetchAdditive() {
    try {
      const [year, expenses, products, overview] = await Promise.all([
        getYearlyPeriod(),
        getExpenseBreakdown(),
        getProductBreakdown(6),
        getRevenueProfitOverview(12),
      ])
      setYearPeriod(year.data ?? null)
      setExpenseBreakdown(expenses.data ?? [])
      setProductBreakdown(products.data ?? null)
      setRevenueProfit(overview.data ?? null)
    } catch (err: any) {
      toast.error(err.message || "Failed to load dashboard extras")
    }
  }

  useEffect(() => {

    fetchDashboard()

    fetchPeriods()

    fetchAdditive()

  }, [])

  const summary =
    dashboard?.summary

  const periodCards: PeriodCard[] =
    periods
      ? [
          periods.today,
          periods.thisWeek,
          periods.thisMonth,
          ...(yearPeriod ? [yearPeriod] : []),
        ]
      : []

  const expensePieData: PieSlice[] =
    expenseBreakdown.map((slice) => ({
      label: slice.category,
      value: Number(slice.amount ?? 0),
    }))

  const productPieData: PieSlice[] =
    (productBreakdown?.slices ?? []).map((slice) => ({
      label: slice.productName,
      value: Number(slice.units ?? 0),
    }))

  return (

    <MainLayout>

      <PageWrapper>

        {/* Top Banner */}
        <div className="mb-5">

          <div className="bg-white dark:bg-[#081028]/70 backdrop-blur-xl border border-black/10 dark:border-cyan-500/10 rounded-2xl p-5 shadow-[0_0_30px_rgba(6,182,212,0.05)]">

            <div className="flex justify-between items-center">

              <div>

                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                  Dashboard
                </h1>

                <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
                  Welcome back to Nexora
                </p>

              </div>

              <div className="w-12 h-12 rounded-full bg-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.6)]" />

            </div>

          </div>

        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">

          {/* Revenue */}
          <div className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 rounded-2xl p-4 backdrop-blur-xl hover:scale-[1.01] transition-all duration-300">

            <div className="flex items-center gap-3 mb-4">

              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center">

                <DollarSign className="text-cyan-600 dark:text-cyan-400" size={20} />

              </div>

              <p className="text-slate-600 dark:text-slate-300 text-sm">
                Revenue
              </p>

            </div>

            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">

              ₱
              {summary?.totalRevenue?.toLocaleString() || 0}

            </h2>

            <p className="text-cyan-600 dark:text-cyan-400 mt-3 text-xs font-medium">
              Live backend revenue
            </p>

          </div>

          {/* Expenses */}
          <div className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-purple-500/10 rounded-2xl p-4 backdrop-blur-xl hover:scale-[1.01] transition-all duration-300">

            <div className="flex items-center gap-3 mb-4">

              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-400/20 flex items-center justify-center">

                <Wallet className="text-purple-600 dark:text-purple-400" size={20} />

              </div>

              <p className="text-slate-600 dark:text-slate-300 text-sm">
                Expenses
              </p>

            </div>

            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">

              ₱
              {summary?.totalExpenses?.toLocaleString() || 0}

            </h2>

            <p className="text-pink-600 dark:text-pink-400 mt-3 text-xs font-medium">
              Live backend expenses
            </p>

          </div>

          {/* Profit */}
          <div className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-emerald-500/10 rounded-2xl p-4 backdrop-blur-xl hover:scale-[1.01] transition-all duration-300">

            <div className="flex items-center gap-3 mb-4">

              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center">

                <TrendingUp className="text-emerald-600 dark:text-emerald-400" size={20} />

              </div>

              <p className="text-slate-600 dark:text-slate-300 text-sm">
                Profit
              </p>

            </div>

            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">

              ₱
              {summary?.netIncome?.toLocaleString() || 0}

            </h2>

            <p className="text-emerald-600 dark:text-emerald-400 mt-3 text-xs font-medium">
              Live net income
            </p>

          </div>

          {/* Inventory */}
          <div className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-blue-500/10 rounded-2xl p-4 backdrop-blur-xl hover:scale-[1.01] transition-all duration-300">

            <div className="flex items-center gap-3 mb-4">

              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-400/20 flex items-center justify-center">

                <Package className="text-blue-600 dark:text-blue-400" size={20} />

              </div>

              <p className="text-slate-600 dark:text-slate-300 text-sm">
                Inventory Value
              </p>

            </div>

            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">

              ₱
              {summary?.inventoryValue?.toLocaleString() || 0}

            </h2>

            <p className="text-blue-600 dark:text-blue-400 mt-3 text-xs font-medium">
              Live inventory value
            </p>

          </div>

        </div>

        {/* Performance by Period */}
        <div className="mb-5">

          <div className="mb-3">

            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Performance by Period
            </h2>

            <p className="text-slate-500 dark:text-slate-400 mt-1 text-xs">
              Revenue and net profit for today, this week, this month, and this year
            </p>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

            {periodCards.map((period: PeriodCard) => (

              <div
                key={period.label}
                className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 rounded-2xl p-4 backdrop-blur-xl hover:scale-[1.01] transition-all duration-300"
              >

                <p className="text-slate-600 dark:text-slate-300 text-sm mb-4">
                  {period.label}
                </p>

                <div className="flex items-center justify-between mb-3">

                  <span className="text-slate-500 dark:text-slate-400 text-xs">
                    Revenue
                  </span>

                  <span className="text-cyan-600 dark:text-cyan-400 font-semibold">
                    ₱
                    {period.revenue?.toLocaleString() || 0}
                  </span>

                </div>

                <div className="flex items-center justify-between">

                  <span className="text-slate-500 dark:text-slate-400 text-xs">
                    Net Profit
                  </span>

                  <span
                    className={
                      Number(period.netProfit) < 0
                        ? "text-pink-600 dark:text-pink-400 font-semibold"
                        : "text-emerald-600 dark:text-emerald-400 font-semibold"
                    }
                  >
                    ₱
                    {period.netProfit?.toLocaleString() || 0}
                  </span>

                </div>

              </div>

            ))}

          </div>

        </div>

        {/* Revenue & Profit Overview — extensible multi-metric chart */}
        <div className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 rounded-2xl p-5 backdrop-blur-xl">

          <div className="mb-4 flex items-center gap-3">

            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center">
              <LineChartIcon size={20} className="text-cyan-600 dark:text-cyan-400" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Revenue & Profit Overview
              </h2>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5 text-xs">
                Monthly revenue and net profit for the past year
              </p>
            </div>

          </div>

          <MultiSeriesLineChart
            categories={revenueProfit?.categories ?? []}
            series={revenueProfit?.series ?? []}
          />

        </div>

        {/* Breakdown pie charts — expenses by category + product transaction volume */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4">

          <div className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-purple-500/10 rounded-2xl p-5 backdrop-blur-xl">

            <div className="mb-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-400/20 flex items-center justify-center">
                <PieChartIcon size={20} className="text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Expenses Breakdown
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5 text-xs">
                  Which categories dominate your spending
                </p>
              </div>
            </div>

            <CategoryPieChart
              data={expensePieData}
              emptyMessage="No expenses recorded yet"
            />

          </div>

          <div className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-emerald-500/10 rounded-2xl p-5 backdrop-blur-xl">

            <div className="mb-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center">
                <Boxes size={20} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Product Transactions Breakdown
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5 text-xs">
                  Top products by units sold
                  {productBreakdown && productBreakdown.distinctProducts > 0 && (
                    <> · {productBreakdown.distinctProducts} distinct products</>
                  )}
                </p>
              </div>
            </div>

            <CategoryPieChart
              data={productPieData}
              emptyMessage="No product sales yet"
              valueFormatter={(v) => `${Number(v).toLocaleString()} units`}
              aggregateLabel="Other"
            />

          </div>

        </div>

        {/* Metric Trends (daily / weekly / monthly / yearly) */}
        <TrendChart />

        {/* Month Comparison */}
        <div className="mt-5 bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 rounded-2xl p-5 backdrop-blur-xl">

          <div className="mb-4">

            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Compare Months
            </h2>

            <p className="text-slate-500 dark:text-slate-400 mt-1 text-xs">
              Compare revenue, expenses and profit between two months
            </p>

          </div>

          <div className="flex flex-col md:flex-row gap-3 md:items-end">

            <div className="flex flex-col gap-1">

              <label className="text-slate-500 dark:text-slate-400 text-xs">
                Month A
              </label>

              <input
                type="month"
                value={monthA}
                onChange={(e) =>
                  setMonthA(e.target.value)
                }
                className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-slate-900 dark:text-white"
              />

            </div>

            <div className="flex flex-col gap-1">

              <label className="text-slate-500 dark:text-slate-400 text-xs">
                Month B
              </label>

              <input
                type="month"
                value={monthB}
                onChange={(e) =>
                  setMonthB(e.target.value)
                }
                className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-slate-900 dark:text-white"
              />

            </div>

            <button
              onClick={handleCompare}
              disabled={comparing}
              className="bg-cyan-500 hover:bg-cyan-400 transition-all rounded-2xl px-5 py-3 text-sm font-medium flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.5)] disabled:opacity-50"
            >

              {comparing ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <ArrowRightLeft size={18} />
              )}

              Compare

            </button>

          </div>

          {comparison && (

            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">

              {[
                {
                  title: comparison.monthA.period,
                  data: comparison.monthA,
                  accent: "border-black/10 dark:border-cyan-500/10",
                },
                {
                  title: comparison.monthB.period,
                  data: comparison.monthB,
                  accent: "border-black/10 dark:border-purple-500/10",
                },
              ].map((card: any) => (

                <div
                  key={card.title}
                  className={`bg-slate-100 dark:bg-[#020617]/40 border ${card.accent} rounded-2xl p-4`}
                >

                  <p className="text-slate-600 dark:text-slate-300 text-sm mb-4 font-medium">
                    {card.title}
                  </p>

                  <div className="flex justify-between mb-2">
                    <span className="text-slate-500 dark:text-slate-400 text-xs">Revenue</span>
                    <span className="text-cyan-600 dark:text-cyan-400 font-semibold">
                      ₱{card.data.revenue?.toLocaleString() || 0}
                    </span>
                  </div>

                  <div className="flex justify-between mb-2">
                    <span className="text-slate-500 dark:text-slate-400 text-xs">Expenses</span>
                    <span className="text-pink-600 dark:text-pink-400 font-semibold">
                      ₱{card.data.expenses?.toLocaleString() || 0}
                    </span>
                  </div>

                  <div className="flex justify-between mb-2">
                    <span className="text-slate-500 dark:text-slate-400 text-xs">Gross Profit</span>
                    <span className="text-slate-200 font-semibold">
                      ₱{card.data.grossProfit?.toLocaleString() || 0}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400 text-xs">Net Profit</span>
                    <span className={
                      Number(card.data.netProfit) < 0
                        ? "text-pink-600 dark:text-pink-400 font-semibold"
                        : "text-emerald-600 dark:text-emerald-400 font-semibold"
                    }>
                      ₱{card.data.netProfit?.toLocaleString() || 0}
                    </span>
                  </div>

                </div>
              ))}

              {/* Delta */}
              <div className="bg-slate-100 dark:bg-[#020617]/40 border border-black/10 dark:border-emerald-500/10 rounded-2xl p-4">

                <p className="text-slate-600 dark:text-slate-300 text-sm mb-4 font-medium">
                  Change (B − A)
                </p>

                {[
                  { label: "Revenue", value: comparison.delta.revenue },
                  { label: "Expenses", value: comparison.delta.expenses },
                  { label: "Gross Profit", value: comparison.delta.grossProfit },
                  { label: "Net Profit", value: comparison.delta.netProfit },
                ].map((row: any) => (

                  <div key={row.label} className="flex justify-between mb-2 last:mb-0">

                    <span className="text-slate-500 dark:text-slate-400 text-xs">{row.label}</span>

                    <span className={
                      Number(row.value) < 0
                        ? "text-pink-600 dark:text-pink-400 font-semibold"
                        : "text-emerald-600 dark:text-emerald-400 font-semibold"
                    }>
                      {Number(row.value) < 0 ? "−" : "+"}₱
                      {Math.abs(Number(row.value || 0)).toLocaleString()}
                    </span>

                  </div>
                ))}

              </div>

            </div>
          )}

        </div>

        {/* Tax breakdown — transaction tax vs. net revenue, income tax vs. take-home profit */}
        <div className="mt-6">
          <TaxBreakdownCharts />
        </div>

      </PageWrapper>

    </MainLayout>
  )
}