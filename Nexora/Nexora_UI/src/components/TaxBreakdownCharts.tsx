import { useEffect, useState } from "react"

import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts"

import { Link } from "react-router-dom"

import { Landmark, ArrowRight } from "lucide-react"

import {
  getTaxSummary,
  type TaxSummary,
} from "../services/taxService"

import {
  formatPeso,
  percentOf,
} from "../utils/currency"

type Slice = {
  label: string
  value: number
  color: string
}

const num = (v: number | string) =>
  typeof v === "string" ? parseFloat(v) || 0 : v || 0

function SliceTooltip({ active, payload, total }: any) {
  if (!active || !payload?.length) return null
  const slice = payload[0]
  return (
    <div className="rounded-xl border border-white/10 bg-[#0f172a] px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-white mb-1">{slice.name}</p>
      <p className="text-slate-300">{formatPeso(slice.value)}</p>
      <p className="text-cyan-400">{percentOf(slice.value, total)}</p>
    </div>
  )
}

function DonutCard({
  title,
  subtitle,
  slices,
  total,
  emptyMessage,
}: {
  title: string
  subtitle: string
  slices: Slice[]
  total: number
  emptyMessage: string
}) {
  const hasData = total > 0 && slices.some((s) => s.value > 0)

  return (
    <div className="flex-1 rounded-3xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/5 p-5 sm:p-6 shadow-sm">
      <div className="mb-4">
        <h3 className="text-base sm:text-lg font-bold text-[#1e3a8a] dark:text-white">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>
      </div>

      {!hasData ? (
        <div className="h-[240px] flex items-center justify-center text-center text-sm text-slate-500 border border-dashed border-black/10 dark:border-white/10 rounded-2xl px-4">
          {emptyMessage}
        </div>
      ) : (
        <>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<SliceTooltip total={total} />} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Pie
                  data={slices}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  outerRadius="78%"
                  innerRadius="52%"
                  paddingAngle={2}
                  stroke="none"
                >
                  {slices.map((s) => (
                    <Cell key={s.label} fill={s.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend with peso amounts + share */}
          <div className="mt-3 space-y-2">
            {slices.map((s) => (
              <div
                key={s.label}
                className="flex items-center justify-between text-sm"
              >
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  {s.label}
                </span>
                <span className="font-semibold text-[#1e3a8a] dark:text-white">
                  {formatPeso(s.value)}{" "}
                  <span className="text-xs text-slate-400">
                    ({percentOf(s.value, total)})
                  </span>
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default function TaxBreakdownCharts() {
  const [summary, setSummary] = useState<TaxSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let alive = true
    getTaxSummary()
      .then((data) => alive && setSummary(data))
      .catch((e) => alive && setError(e.message || "Failed to load tax data"))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  if (loading) {
    return (
      <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/5 p-6 h-[340px] animate-pulse" />
    )
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-6 text-sm text-red-400">
        {error}
      </div>
    )
  }

  if (!summary) return null

  const grossRevenue = num(summary.grossRevenue)
  const netRevenue = num(summary.netRevenue)
  const transactionTax = num(summary.transactionTaxCollected)
  const preTaxProfit = num(summary.preTaxNetProfit)
  const incomeTax = num(summary.estimatedIncomeTax)
  const afterTaxProfit = num(summary.afterTaxNetProfit)

  const revenueSlices: Slice[] = [
    { label: "Net Revenue", value: Math.max(netRevenue, 0), color: "#06b6d4" },
    { label: "Transaction Tax", value: Math.max(transactionTax, 0), color: "#f59e0b" },
  ]

  const profitSlices: Slice[] = [
    { label: "After-Tax Profit", value: Math.max(afterTaxProfit, 0), color: "#10b981" },
    { label: "Estimated Income Tax", value: Math.max(incomeTax, 0), color: "#ef4444" },
  ]

  return (
    <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-gradient-to-br from-white to-slate-50 dark:from-[#0f172a] dark:to-[#0b1120] p-5 sm:p-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(6,182,212,0.35)]">
            <Landmark size={22} />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#1e3a8a] dark:text-white">
              Tax Breakdown · {summary.taxYear}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {summary.configured
                ? `${summary.entityType} · ${summary.taxRegime.replaceAll("_", " ")} · ${summary.incomeTaxBasis}`
                : "No tax profile configured yet"}
            </p>
          </div>
        </div>

        <Link
          to="/tax-settings"
          className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 px-4 py-2 text-sm font-semibold text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/20 transition-all min-h-11"
        >
          {summary.configured ? "Edit tax profile" : "Set up taxes"}
          <ArrowRight size={16} />
        </Link>
      </div>

      {!summary.configured && (
        <div className="mb-5 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-600 dark:text-amber-300">
          Configure your BIR tax profile to start tracking VAT / percentage tax and
          estimated income tax on your sales.
        </div>
      )}

      {/* Two pies side by side (stack on mobile) */}
      <div className="flex flex-col md:flex-row gap-5">
        <DonutCard
          title="Revenue Tax Impact"
          subtitle={`Transaction tax vs. net revenue · Gross ${formatPeso(grossRevenue)}`}
          slices={revenueSlices}
          total={Math.max(netRevenue, 0) + Math.max(transactionTax, 0)}
          emptyMessage="No sales recorded for this tax year yet."
        />

        <DonutCard
          title="Profit Tax Impact"
          subtitle={`Income tax vs. take-home profit · Pre-tax ${formatPeso(preTaxProfit)}`}
          slices={profitSlices}
          total={Math.max(afterTaxProfit, 0) + Math.max(incomeTax, 0)}
          emptyMessage={
            preTaxProfit <= 0
              ? "No taxable profit for this year yet."
              : "No income tax estimated yet."
          }
        />
      </div>
    </div>
  )
}
