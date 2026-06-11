type Props = {
  children: React.ReactNode
  onClick?: () => void
  type?: "button" | "submit"
  variant?: "primary" | "secondary"
  className?: string
}

export default function Button({
  children,
  onClick,
  type = "button",
  variant = "primary",
  className = "",
}: Props) {

  const baseStyles =
    "min-h-12 px-5 py-3 rounded-2xl font-medium text-base transition-all duration-300"

  const variants = {
    primary:
      "bg-cyan-500 hover:bg-cyan-400 text-white shadow-[0_0_25px_rgba(6,182,212,0.4)]",

    secondary:
      "bg-white/5 hover:bg-white/10 border border-white/10 text-white",
  }

  return (

    <button
      type={type}
      onClick={onClick}
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${className}
      `}
    >

      {children}

    </button>

  )
}