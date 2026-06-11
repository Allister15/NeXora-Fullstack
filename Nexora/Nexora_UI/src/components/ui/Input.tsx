type Props = {
  type?: string
  placeholder?: string
  value?: string
  onChange?: (
    e: React.ChangeEvent<HTMLInputElement>
  ) => void
}

export default function Input({
  type = "text",
  placeholder,
  value,
  onChange,
}: Props) {

  return (

    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="
        w-full
        min-h-12
        bg-white/5
        border border-white/10
        rounded-2xl
        px-4 py-3
        text-base
        text-white
        placeholder:text-slate-400
        outline-none
        focus:border-cyan-400
        focus:ring-2
        focus:ring-cyan-400/20
        transition-all
      "
    />

  )
}