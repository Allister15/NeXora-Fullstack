type Props = {
  title: string
}

export default function Navbar({ title }: Props) {
  return (
    <div className="bg-white rounded-2xl p-5 mb-6 flex justify-between items-center shadow-sm border border-gray-100">

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          {title}
        </h1>

        <p className="text-gray-500 text-sm">
          Welcome back to Nexora
        </p>
      </div>

      <div className="w-11 h-11 rounded-full bg-cyan-500" />

    </div>
  )
}