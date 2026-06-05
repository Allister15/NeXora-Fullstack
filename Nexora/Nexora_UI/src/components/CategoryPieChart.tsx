import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts"

// Generic slice shape. Used by both the expense pie and the product pie —
// dynamic-category data sources (e.g. infinite product names) feed in the
// same shape, so this component never needs to know what it's rendering.
export type PieSlice = {
  label: string
  value: number
}

type Props = {
  data: PieSlice[]
  height?: number
  emptyMessage?: string
  valueFormatter?: (v: number) => string
  /** Highlight a slice with a muted color (e.g. the "Other" aggregate bucket). */
  aggregateLabel?: string
}

const PALETTE = [
  "#06b6d4",
  "#10b981",
  "#a855f7",
  "#f59e0b",
  "#ef4444",
  "#3b82f6",
  "#ec4899",
  "#14b8a6",
  "#84cc16",
  "#f97316",
]

const AGGREGATE_COLOR = "#64748b"

function defaultFormat(v: number) {
  return "₱" + Number(v ?? 0).toLocaleString()
}

function CustomTooltip({ active, payload, formatter }: any) {
  if (!active || !payload?.length) return null
  const slice = payload[0]
  return (
    <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0f172a] px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-slate-900 dark:text-white mb-1">
        {slice.name}
      </p>
      <p className="text-slate-600 dark:text-slate-300">
        {formatter(slice.value)}
      </p>
    </div>
  )
}

export default function CategoryPieChart({
  data,
  height = 280,
  emptyMessage = "No data yet",
  valueFormatter = defaultFormat,
  aggregateLabel,
}: Props) {

  if (!data.length) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center text-slate-500 text-sm border border-dashed border-black/10 dark:border-white/10 rounded-2xl"
      >
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip content={<CustomTooltip formatter={valueFormatter} />} />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Pie
            data={data}
            dataKey="value"
            nameKey="label"
            cx="50%"
            cy="50%"
            outerRadius="75%"
            innerRadius="45%"
            paddingAngle={2}
            stroke="none"
          >
            {data.map((slice, i) => (
              <Cell
                key={slice.label}
                fill={
                  aggregateLabel && slice.label === aggregateLabel
                    ? AGGREGATE_COLOR
                    : PALETTE[i % PALETTE.length]
                }
              />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
