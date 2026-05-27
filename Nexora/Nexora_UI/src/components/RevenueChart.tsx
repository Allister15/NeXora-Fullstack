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

export default function RevenueChart({
  data,
}: Props) {

  if (!data.length) {

    return (

      <div className="h-[320px] flex items-center justify-center text-slate-500 text-sm border border-dashed border-slate-700 rounded-2xl">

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

        <LineChart data={data}>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#1e293b"
          />

          <XAxis
            dataKey="period"
            stroke="#94a3b8"
          />

          <YAxis
            stroke="#94a3b8"
          />

          <Tooltip />

          <Line
            type="monotone"
            dataKey="value"
            stroke="#06b6d4"
            strokeWidth={3}
          />

        </LineChart>

      </ResponsiveContainer>

    </div>
  )
}