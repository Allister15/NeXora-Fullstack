import { useState } from "react"

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom"

import { toast } from "sonner"

import AuthLayout from "../layouts/AuthLayout"

import Input from "../components/ui/Input"

import Button from "../components/ui/Button"

import { resetPassword } from "../services/authService"

// Mirrors the backend ResetPasswordRequest constraints:
// min 8 chars, with an uppercase, a lowercase, and a number.
const PASSWORD_RULE =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/

export default function ResetPassword() {

  const [searchParams] =
    useSearchParams()

  const navigate = useNavigate()

  const token =
    searchParams.get("token") || ""

  const [newPassword, setNewPassword] =
    useState("")

  const [confirmPassword, setConfirmPassword] =
    useState("")

  const [loading, setLoading] =
    useState(false)

  async function handleSubmit(
    e: React.FormEvent
  ) {

    e.preventDefault()

    if (!token) {

      toast.error(
        "Invalid or missing reset token"
      )

      return
    }

    if (
      !newPassword ||
      !confirmPassword
    ) {

      toast.error(
        "Please fill in both fields"
      )

      return
    }

    if (!PASSWORD_RULE.test(newPassword)) {

      toast.error(
        "Password must be at least 8 characters and include uppercase, lowercase, and a number"
      )

      return
    }

    if (newPassword !== confirmPassword) {

      toast.error(
        "Passwords do not match"
      )

      return
    }

    setLoading(true)

    try {

      await resetPassword(
        token,
        newPassword
      )

      toast.success(
        "Password reset successful! Please log in."
      )

      navigate("/login")

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to reset password"
      )
    }

    setLoading(false)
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

          Reset Password

        </h1>

        <p className="text-slate-300 text-sm sm:text-base">

          Enter your new password below

        </p>

      </div>

      {!token && (

        <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">

          This reset link is invalid or missing a token.
          Please request a new one.

        </div>
      )}

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        <div>

          <label className="block mb-2 text-sm text-slate-300">

            New Password

          </label>

          <Input
            type="password"
            placeholder="Enter your new password"
            value={newPassword}
            onChange={(e) =>
              setNewPassword(e.target.value)
            }
          />

        </div>

        <div>

          <label className="block mb-2 text-sm text-slate-300">

            Confirm Password

          </label>

          <Input
            type="password"
            placeholder="Re-enter your new password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
          />

        </div>

        <Button
          type="submit"
          className="w-full"
        >

          {loading
            ? "Resetting..."
            : "Reset Password"}

        </Button>

      </form>

      {/* Back */}
      <div className="mt-6 text-center text-sm text-slate-300">

        Remember your password?{" "}

        <Link
          to="/login"
          className="text-cyan-300 hover:text-cyan-200 transition-all"
        >

          Back to Login

        </Link>

      </div>

    </AuthLayout>
  )
}
