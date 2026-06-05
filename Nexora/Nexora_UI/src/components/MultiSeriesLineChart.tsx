import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

// Extensible series shape — adding a third metric is a server change only;
// this component iterates over `series` and renders one <Line/> per entry,
// so it is closed for modification and open for extension (OCP).
export type MetricSeries = {
  key: string
  label: string
  values: number[]
}

type Props = {
  categories: string[]
  series: MetricSeries[]
  height?: number
  emptyMessage?: string
}

const PALETTE = [
  "#06b6d4", // cyan
  "#10b981", // emerald
  "#a855f7", // purple
  "#f59e0b", // amber
  "#ef4444", // red
  "#3b82f6", // blue
]

function peso(value: number) {
  return "₱" + Number(value ?? 0).toLocaleString()
}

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
          <span>{entry.name}</span>
          <span className="font-semibold">{peso(entry.value)}</span>
        </p>
      ))}
    </div>
  )
}

export default function MultiSeriesLineChart({
  categories,
  series,
  height = 320,
  emptyMessage = "No data yet",
}: Props) {

  if (!categories.length || !series.length) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center text-slate-500 text-sm border border-dashed border-black/10 dark:border-white/10 rounded-2xl"
      >
        {emptyMessage}
      </div>
    )
  }

  // Recharts expects an array of row-objects; pivot categories+series into rows.
  const data = categories.map((category, idx) => {
    const row: Record<string, string | number> = { category }
    series.forEach((s) => {
      row[s.key] = Number(s.values[idx] ?? 0)
    })
    return row
  })

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="category" stroke="#94a3b8" fontSize={12} tickMargin={8} />
          <YAxis stroke="#94a3b8" fontSize={12} width={70} tickFormatter={compact} />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="plainline"
            wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
          />
          {series.map((s, i) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={PALETTE[i % PALETTE.length]}
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
