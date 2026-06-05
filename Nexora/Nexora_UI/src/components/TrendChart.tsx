import { useEffect, useState } from "react"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

import {
  Loader2,
  CalendarDays,
  CalendarRange,
  CalendarClock,
  CalendarCheck2,
  LineChart as LineChartIcon,
} from "lucide-react"

import { toast } from "sonner"

import {
  getTrends,
  getYearlyTrend,
} from "../services/dashboardService"

type TrendPoint = {
  label: string
  revenue: number
  netProfit: number
}

type Trends = {
  daily: TrendPoint[]
  weekly: TrendPoint[]
  monthly: TrendPoint[]
  yearly: TrendPoint[]
}

type Granularity = "daily" | "weekly" | "monthly" | "yearly"

const UNIT: Record<Granularity, string> = {
  daily: "days",
  weekly: "weeks",
  monthly: "months",
  yearly: "years",
}

function peso(value: number) {
  return "₱" + Number(value ?? 0).toLocaleString()
}

// Compact currency for the Y axis ticks (e.g. ₱1.2M, ₱350K).
function compact(value: number) {
  const n = Number(value ?? 0)
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return "₱" + (n / 1_000_000).toFixed(1) + "M"
  if (abs >= 1_000) return "₱" + (n / 1_000).toFixed(1) + "K"
  return "₱" + n
}

function CustomTooltip({ active, payload, label }: any) {

  if (!active || !payload?.length) return null

  return (

    <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0f172a] px-3 py-2 shadow-lg text-xs">

      <p className="font-semibold text-slate-900 dark:text-white mb-1">
        {label}
      </p>

      {payload.map((entry: any) => (

        <p
          key={entry.dataKey}
          className="flex items-center justify-between gap-4"
          style={{ color: entry.color }}
        >

          <span>
            {entry.dataKey === "netProfit" ? "Net Profit" : "Revenue"}
          </span>

          <span className="font-semibold">
            {peso(entry.value)}
          </span>

        </p>
      ))}

    </div>
  )
}

export default function TrendChart() {

  const [trends, setTrends] =
    useState<Trends | null>(null)

  const [loading, setLoading] =
    useState(true)

  const [granularity, setGranularity] =
    useState<Granularity>("daily")

  const [range, setRange] =
    useState(14)

  useEffect(() => {

    async function load() {

      try {

        // Fetch base (daily/weekly/monthly) + yearly in parallel.
        const [base, yearly] = await Promise.all([
          getTrends(),
          getYearlyTrend(),
        ])

        setTrends({
          ...base.data,
          yearly: yearly.data ?? [],
        })

      } catch (err: any) {

        toast.error(
          err.message ||
          "Failed to load trends"
        )

      } finally {

        setLoading(false)
      }
    }

    load()

  }, [])

  const series =
    trends ? trends[granularity] : []

  const safeRange =
    Math.max(1, Number(range) || 1)

  // Backend returns full history oldest-first; show the most recent N points.
  const data = series.slice(-safeRange)

  const tabs = [
    {
      key: "daily" as const,
      label: "Daily",
      icon: <CalendarDays size={16} />,
    },
    {
      key: "weekly" as const,
      label: "Weekly",
      icon: <CalendarRange size={16} />,
    },
    {
      key: "monthly" as const,
      label: "Monthly",
      icon: <CalendarClock size={16} />,
    },
    {
      key: "yearly" as const,
      label: "Yearly",
      icon: <CalendarCheck2 size={16} />,
    },
  ]

  return (

    <div className="mt-5 bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 rounded-2xl p-5 backdrop-blur-xl">

      {/* Header + controls */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">

        <div className="flex items-center gap-3">

          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center">

            <LineChartIcon
              size={20}
              className="text-cyan-600 dark:text-cyan-400"
            />

          </div>

          <div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Metric Trends
            </h2>

            <p className="text-slate-500 dark:text-slate-400 mt-0.5 text-xs">
              Revenue and net profit over time
            </p>

          </div>

        </div>

        <div className="flex flex-wrap items-center gap-3">

          {/* Granularity toggle */}
          <div className="flex gap-1 bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl p-1">

            {tabs.map((tab) => (

              <button
                key={tab.key}
                onClick={() => setGranularity(tab.key)}
                className={`
                  flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all
                  ${granularity === tab.key
                    ? "bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                    : "text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10"
                  }
                `}
              >

                {tab.icon}
                {tab.label}

              </button>
            ))}

          </div>

          {/* Range selector */}
          <div className="flex items-center gap-2 text-sm">

            <span className="text-slate-500 dark:text-slate-400">
              Last
            </span>

            <input
              type="number"
              min={1}
              value={range}
              onChange={(e) =>
                setRange(Number(e.target.value))
              }
              className="w-20 bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-3 py-2 text-center outline-none text-slate-900 dark:text-white"
            />

            <span className="text-slate-500 dark:text-slate-400 w-14">
              {UNIT[granularity]}
            </span>

          </div>

        </div>

      </div>

      {/* Chart */}
      {loading ? (

        <div className="h-[360px] flex items-center justify-center gap-2 text-slate-500">

          <Loader2 size={18} className="animate-spin" />
          Loading trends...

        </div>

      ) : data.length === 0 ? (

        <div className="h-[360px] flex items-center justify-center text-slate-500 text-sm border border-dashed border-black/10 dark:border-white/10 rounded-2xl">

          No trend data yet

        </div>

      ) : (

        <div className="w-full h-[360px]">

          <ResponsiveContainer width="100%" height="100%">

            <LineChart
              data={data}
              margin={{ top: 10, right: 20, bottom: 0, left: 0 }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1e293b"
              />

              <XAxis
                dataKey="label"
                stroke="#94a3b8"
                fontSize={12}
                tickMargin={8}
              />

              <YAxis
                stroke="#94a3b8"
                fontSize={12}
                width={70}
                tickFormatter={compact}
              />

              <Tooltip content={<CustomTooltip />} />

              <Legend
                iconType="plainline"
                wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
              />

              <Line
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#06b6d4"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 5 }}
              />

              <Line
                type="monotone"
                dataKey="netProfit"
                name="Net Profit"
                stroke="#10b981"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 5 }}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>
      )}

    </div>
  )
}
