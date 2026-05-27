import { useState } from "react"

import { Link } from "react-router-dom"

import { toast } from "sonner"

import AuthLayout from "../layouts/AuthLayout"

import Input from "../components/ui/Input"

import Button from "../components/ui/Button"

const BASE_URL =
  "https://pools-equal-input-associate.trycloudflare.com/api/v1"

export default function ForgotPassword() {

  const [email, setEmail] =
    useState("")

  const [loading, setLoading] =
    useState(false)

  async function handleSubmit(
    e: React.FormEvent
  ) {

    e.preventDefault()

    if (!email) {

      toast.error(
        "Please enter your email"
      )

      return
    }

    setLoading(true)

    try {

      const response =
        await fetch(
          `${BASE_URL}/auth/forgot-password`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              email,
            }),
          }
        )

      const result =
        await response.json()

      if (!response.ok) {

        throw new Error(
          result.message ||
          "Failed to send reset link"
        )
      }

      toast.success(
        "Reset email sent successfully!"
      )

      console.log(
        "Reset Link:",
        result.data.resetLink
      )

    } catch (err: any) {

      toast.error(
        err.message ||
        "Something went wrong"
      )
    }

    setLoading(false)
  }

  return (

    <AuthLayout>

      {/* Title */}
      <div className="text-center mb-8">

        <div className="w-20 h-20 rounded-full bg-cyan-500 mx-auto mb-4 flex items-center justify-center shadow-[0_0_35px_rgba(6,182,212,0.5)]">

          <span className="text-3xl font-bold">
            N
          </span>

        </div>

        <h1 className="text-4xl font-bold mb-2">

          Forgot Password

        </h1>

        <p className="text-slate-300">

          Enter your email to reset your password

        </p>

      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        <div>

          <label className="block mb-2 text-sm text-slate-300">

            Email

          </label>

          <Input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

        </div>

        <Button
          type="submit"
          className="w-full"
        >

          {loading
            ? "Sending..."
            : "Send Reset Link"}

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