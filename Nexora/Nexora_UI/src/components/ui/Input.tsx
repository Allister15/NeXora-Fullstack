import { useState } from "react"

import {
  Eye,
  EyeOff,
} from "lucide-react"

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

  const [showPassword, setShowPassword] =
    useState(false)

  const isPassword = type === "password"

  // When this is a password field, the visible <input> type flips with the
  // eye toggle while we still know it's "really" a password (for the icon).
  const inputType = isPassword
    ? (showPassword ? "text" : "password")
    : type

  const baseClasses = `
    w-full
    min-h-12
    bg-white/5
    border border-white/10
    rounded-2xl
    px-4 py-3
    ${isPassword ? "pr-12" : ""}
    text-base
    text-white
    placeholder:text-slate-400
    outline-none
    focus:border-cyan-400
    focus:ring-2
    focus:ring-cyan-400/20
    transition-all
  `

  if (!isPassword) {

    return (

      <input
        type={inputType}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={baseClasses}
      />
    )
  }

  return (

    <div className="relative">

      <input
        type={inputType}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={baseClasses}
      />

      <button
        type="button"
        onClick={() => setShowPassword((v) => !v)}
        aria-label={showPassword ? "Hide password" : "Show password"}
        className="
          absolute
          right-4
          top-1/2
          -translate-y-1/2
          text-slate-400
          hover:text-slate-200
          transition-all
        "
      >

        {showPassword
          ? <EyeOff size={20} />
          : <Eye size={20} />
        }

      </button>

    </div>
  )
}
