type Props = {
  title: string
  value: string
}

export default function StatCard({ title, value }: Props) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">

      <h3 className="text-gray-500 text-sm mb-2">
        {title}
      </h3>

      <h1 className="text-3xl font-bold text-slate-800">
        {value}
      </h1>

    </div>
  )
}