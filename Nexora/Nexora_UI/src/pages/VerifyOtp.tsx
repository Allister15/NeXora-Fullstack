import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom"

import { toast } from "sonner"

import AuthLayout from "../layouts/AuthLayout"

import Button from "../components/ui/Button"

import {
  resendOtp,
  verifyOtp,
} from "../services/authService"

const OTP_LENGTH = 6
const RESEND_COOLDOWN = 30 // seconds

type LocationState = {
  email?: string
  devOtp?: string | null
}

export default function VerifyOtp() {

  const navigate = useNavigate()
  const location = useLocation()

  const state =
    (location.state as LocationState) || {}

  const email = state.email || ""

  // One slot per digit; refs drive focus management.
  const [digits, setDigits] = useState<string[]>(
    Array(OTP_LENGTH).fill("")
  )

  const inputsRef = useRef<
    Array<HTMLInputElement | null>
  >([])

  const [loading, setLoading] =
    useState(false)

  const [cooldown, setCooldown] =
    useState(0)

  const code = useMemo(
    () => digits.join(""),
    [digits]
  )

  // No email in router state → the user landed here directly; send them back.
  useEffect(() => {
    if (!email) {
      toast.error(
        "Start by registering your account"
      )
      navigate("/register", { replace: true })
      return
    }

    // Focus the first box on mount.
    inputsRef.current[0]?.focus()
  }, [email, navigate])

  // In dev (log provider) the backend returns the OTP so testing needs no inbox.
  useEffect(() => {
    if (state.devOtp) {
      toast.message(
        `Dev code: ${state.devOtp}`,
        {
          description:
            "Shown only when no real email server is configured.",
        }
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Resend cooldown ticker.
  useEffect(() => {
    if (cooldown <= 0) return

    const timer = setInterval(() => {
      setCooldown((c) => c - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [cooldown])

  function setDigit(
    index: number,
    value: string
  ) {
    setDigits((prev) => {
      const next = [...prev]
      next[index] = value
      return next
    })
  }

  function handleChange(
    index: number,
    raw: string
  ) {
    // Keep only the last typed digit.
    const digit = raw.replace(/\D/g, "").slice(-1)

    setDigit(index, digit)

    // Auto-advance once a digit is entered.
    if (digit && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus()
    }
  }

  function handleKeyDown(
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (e.key === "Backspace") {
      if (digits[index]) {
        // Clear current box first.
        setDigit(index, "")
      } else if (index > 0) {
        // Already empty → step back and clear the previous box.
        inputsRef.current[index - 1]?.focus()
        setDigit(index - 1, "")
      }
      return
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus()
    }

    if (
      e.key === "ArrowRight" &&
      index < OTP_LENGTH - 1
    ) {
      inputsRef.current[index + 1]?.focus()
    }

    if (e.key === "Enter") {
      handleSubmit()
    }
  }

  // Paste the whole code into the boxes at once.
  function handlePaste(
    e: React.ClipboardEvent<HTMLInputElement>
  ) {
    e.preventDefault()

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH)

    if (!pasted) return

    const next = Array(OTP_LENGTH).fill("")
    pasted.split("").forEach((ch, i) => {
      next[i] = ch
    })
    setDigits(next)

    const focusIndex = Math.min(
      pasted.length,
      OTP_LENGTH - 1
    )
    inputsRef.current[focusIndex]?.focus()
  }

  async function handleSubmit() {
    if (code.length !== OTP_LENGTH) {
      toast.error(
        "Please enter all 6 digits"
      )
      return
    }

    setLoading(true)

    try {
      await verifyOtp(email, code)

      toast.success(
        "Email verified! Welcome to Nexora."
      )

      navigate("/dashboard")

    } catch (err: any) {
      toast.error(
        err.message ||
        "Verification failed"
      )

      // Clear and refocus for another try.
      setDigits(Array(OTP_LENGTH).fill(""))
      inputsRef.current[0]?.focus()

    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    if (cooldown > 0) return

    try {
      const result = await resendOtp(email)

      toast.success(
        "A new code has been sent"
      )

      if (result?.data?.devOtp) {
        toast.message(
          `Dev code: ${result.data.devOtp}`
        )
      }

      setCooldown(RESEND_COOLDOWN)

    } catch (err: any) {
      toast.error(
        err.message ||
        "Failed to resend code"
      )
    }
  }

  return (

    <AuthLayout>

      {/* Title */}
      <div className="text-center mb-8">

        <img
          src="/nexora-logo.png"
          alt="Nexora"
          className="w-16 h-16 sm:w-20 sm:h-20 object-contain mx-auto mb-4 drop-shadow-[0_0_20px_rgba(6,182,212,0.5)]"
        />

        <h1 className="text-3xl sm:text-4xl font-bold mb-2 text-white">
          Verify your email
        </h1>

        <p className="text-slate-300 text-sm sm:text-base">
          Enter the 6-digit code we sent to
          <br className="hidden sm:block" />{" "}
          <span className="font-semibold text-cyan-300 break-all">
            {email}
          </span>
        </p>

      </div>

      {/* OTP boxes */}
      <div
        className="grid grid-cols-6 gap-2 sm:gap-3"
        role="group"
        aria-label="6-digit verification code"
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputsRef.current[index] = el
            }}
            type="text"
            inputMode="numeric"
            autoComplete={
              index === 0
                ? "one-time-code"
                : "off"
            }
            maxLength={1}
            value={digit}
            onChange={(e) =>
              handleChange(index, e.target.value)
            }
            onKeyDown={(e) =>
              handleKeyDown(index, e)
            }
            onPaste={handlePaste}
            aria-label={`Digit ${index + 1}`}
            className="
              aspect-square
              w-full
              min-h-12
              rounded-2xl
              bg-white/5
              border border-white/10
              text-center
              text-2xl sm:text-3xl
              font-bold
              text-white
              caret-cyan-400
              outline-none
              focus:border-cyan-400
              focus:ring-2
              focus:ring-cyan-400/30
              transition-all
            "
          />
        ))}
      </div>

      {/* Submit */}
      <Button
        type="button"
        onClick={handleSubmit}
        className="w-full mt-7"
      >
        {loading
          ? "Verifying..."
          : "Verify & Continue"}
      </Button>

      {/* Resend */}
      <div className="mt-6 text-center text-sm text-slate-300">
        Didn't get the code?{" "}
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0}
          className="text-cyan-300 hover:text-cyan-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-all font-medium"
        >
          {cooldown > 0
            ? `Resend in ${cooldown}s`
            : "Resend code"}
        </button>
      </div>

      {/* Back */}
      <div className="mt-2 text-center text-sm text-slate-400">
        Wrong email?{" "}
        <Link
          to="/register"
          className="text-cyan-300 hover:text-cyan-200 transition-all"
        >
          Go back
        </Link>
      </div>

    </AuthLayout>
  )
}
