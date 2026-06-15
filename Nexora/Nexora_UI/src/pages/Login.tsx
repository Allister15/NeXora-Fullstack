import { useState } from "react"

import {
  Link,
  useNavigate,
} from "react-router-dom"

import AuthLayout from "../layouts/AuthLayout"

import Input from "../components/ui/Input"

import Button from "../components/ui/Button"

import {
  loginUser,
  persistSession,
} from "../services/authService"

export default function Login() {

  const navigate = useNavigate()

  const [email, setEmail] =
    useState("")

  const [password, setPassword] =
    useState("")

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState("")

  async function handleLogin(
    e: React.FormEvent
  ) {

    e.preventDefault()

    try {

      setLoading(true)

      setError("")

      const result =
        await loginUser({
          email,
          password,
        })

      persistSession(result.data)

      navigate("/dashboard")

    } catch (err: any) {

      const message =
        err.message || "Login failed"

      // Account exists but the email was never verified → send them to the OTP screen.
      if (
        message
          .toLowerCase()
          .includes("verify")
      ) {
        navigate("/verify-otp", {
          state: { email },
        })
        return
      }

      setError(message)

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
          Welcome Back
        </h1>

        <p className="text-slate-300 text-sm sm:text-base">
          Login to your Nexora account
        </p>

      </div>

      {/* Form */}
      <form
        onSubmit={handleLogin}
        className="space-y-5"
      >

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
            placeholder="Your password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />
        </div>

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm text-cyan-300 hover:text-cyan-200 transition-all"
          >
            Forgot Password?
          </Link>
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
            ? "Logging in..."
            : "Login"}
        </Button>

      </form>

      {/* Register */}
      <div className="mt-6 text-center text-sm text-slate-300">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="text-cyan-300 hover:text-cyan-200 transition-all"
        >
          Register
        </Link>
      </div>

    </AuthLayout>
  )
}
