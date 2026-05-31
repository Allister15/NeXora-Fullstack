import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

type Props = {
  data: {
    period: string
    value: number
  }[]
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

          <span>Revenue</span>

          <span className="font-semibold">
            {peso(entry.value)}
          </span>

        </p>
      ))}

    </div>
  )
}

export default function RevenueChart({
  data,
}: Props) {

  if (!data.length) {

    return (

      <div className="h-[320px] flex items-center justify-center text-slate-500 text-sm border border-dashed border-black/10 dark:border-white/10 rounded-2xl">

        No revenue data yet

      </div>
    )
  }

  return (

    <div className="w-full h-[320px]">

      <ResponsiveContainer
        width="100%"
        height="100%"
      >

        <LineChart
          data={data}
          margin={{ top: 10, right: 20, bottom: 0, left: 0 }}
        >

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#1e293b"
          />

          <XAxis
            dataKey="period"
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

          <Line
            type="monotone"
            dataKey="value"
            name="Revenue"
            stroke="#06b6d4"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 5 }}
          />

        </LineChart>

      </ResponsiveContainer>

    </div>
  )
}
