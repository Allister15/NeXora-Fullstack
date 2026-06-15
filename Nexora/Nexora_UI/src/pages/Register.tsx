import { useState } from "react"

import {
  Link,
  useNavigate,
} from "react-router-dom"

import { toast } from "sonner"

import AuthLayout from "../layouts/AuthLayout"

import Input from "../components/ui/Input"

import Button from "../components/ui/Button"

import {
  registerUser,
} from "../services/authService"

export default function Register() {

  const navigate = useNavigate()

  const [ownerName, setOwnerName] =
    useState("")

  const [businessName, setBusinessName] =
    useState("")

  const [email, setEmail] =
    useState("")

  const [password, setPassword] =
    useState("")

  const [confirmPassword, setConfirmPassword] =
    useState("")

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState("")

  async function handleRegister(
    e: React.FormEvent
  ) {

    e.preventDefault()

    try {

      setError("")

      // Passwords must match before we hit the API.
      if (password !== confirmPassword) {
        setError("Passwords do not match")
        return
      }

      setLoading(true)

      const result =
        await registerUser({
          ownerName,
          businessName,
          email,
          password,
        })

      toast.success(
        result.message ||
        "Verification code sent"
      )

      // No tokens yet — the account is created but inactive until the OTP is
      // verified. Hand the email (and dev OTP, if any) to the verification screen.
      navigate("/verify-otp", {
        state: {
          email: result.data.email,
          devOtp: result.data.devOtp,
        },
      })

    } catch (err: any) {

      setError(
        err.message ||
        "Registration failed"
      )

    } finally {

      setLoading(false)
    }
  }

  return (

    <AuthLayout>

      {/* Title */}
      <div className="text-center mb-8">

        <img
          src="/nexora-logo.png"
          alt="Nexora"
          className="w-16 h-16 sm:w-20 sm:h-20 object-contain mx-auto mb-4 drop-shadow-[0_0_20px_rgba(6,182,212,0.5)] lg:hidden"
        />

        <h1 className="text-3xl sm:text-4xl font-bold mb-2 text-white">
          Create Account
        </h1>

        <p className="text-slate-300 text-sm sm:text-base">
          Start managing your business with Nexora
        </p>

      </div>

      {/* Form */}
      <form
        onSubmit={handleRegister}
        className="space-y-4 sm:space-y-5"
      >

        {/* Owner + Business: side-by-side once there's room */}
        <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">

          <div>
            <label className="block mb-2 text-sm text-slate-300">
              Owner Name
            </label>
            <Input
              type="text"
              placeholder="Juan Dela Cruz"
              value={ownerName}
              onChange={(e) =>
                setOwnerName(e.target.value)
              }
            />
          </div>

          <div>
            <label className="block mb-2 text-sm text-slate-300">
              Business Name
            </label>
            <Input
              type="text"
              placeholder="Your business"
              value={businessName}
              onChange={(e) =>
                setBusinessName(e.target.value)
              }
            />
          </div>

        </div>

        <div>
          <label className="block mb-2 text-sm text-slate-300">
            Email
          </label>
          <Input
            type="email"
            placeholder="you@gmail.com"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />
        </div>

        <div>
          <label className="block mb-2 text-sm text-slate-300">
            Password
          </label>
          <Input
            type="password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />
          <p className="mt-2 text-xs text-slate-400">
            Must include uppercase, lowercase, and a number.
          </p>
        </div>

        <div>
          <label className="block mb-2 text-sm text-slate-300">
            Confirm Password
          </label>
          <Input
            type="password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
          />
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300 whitespace-pre-line">
            {error}
          </div>
        )}

        <Button
          type="submit"
          className="w-full"
        >
          {loading
            ? "Creating Account..."
            : "Create Account"}
        </Button>

      </form>

      {/* Login */}
      <div className="mt-6 text-center text-sm text-slate-300">
        Already have an account?{" "}
        <Link
          to="/login"
          className="text-cyan-300 hover:text-cyan-200 transition-all"
        >
          Login
        </Link>
      </div>

    </AuthLayout>
  )
}
