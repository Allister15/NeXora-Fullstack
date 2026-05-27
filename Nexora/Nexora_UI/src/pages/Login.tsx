import { useState } from "react"

import {
  Link,
  useNavigate,
} from "react-router-dom"

import PublicLayout from "../layouts/PublicLayout"

import {
  loginUser,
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

      localStorage.setItem(
        "accessToken",
        result.data.accessToken
      )

      localStorage.setItem(
        "refreshToken",
        result.data.refreshToken
      )

      localStorage.setItem(
        "user",
        JSON.stringify(
          result.data.user
        )
      )

      navigate("/dashboard")

    } catch (err: any) {

      setError(
        err.message ||
        "Login failed"
      )

    } finally {

      setLoading(false)
    }
  }

  return (

    <PublicLayout>

      <div className="min-h-[80vh] flex items-center justify-center px-6">

        <div className="w-full max-w-md bg-white dark:bg-[#0f172a] rounded-3xl p-8 shadow-2xl transition-all duration-300">

          <div className="mb-8 text-center">

            <h1 className="text-4xl font-bold mb-2">

              Welcome Back

            </h1>

            <p className="text-slate-500 dark:text-slate-400">

              Login to your Nexora account

            </p>

          </div>

          <form
            onSubmit={handleLogin}
            className="space-y-5"
          >

            {/* Email */}
            <div>

              <label className="block mb-2 font-medium">

                Email

              </label>

              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(
                    e.target.value
                  )
                }
                required
                className="
                  w-full
                  px-4 py-3
                  rounded-2xl
                  bg-[#f4f6f8]
                  dark:bg-[#1e293b]
                  border border-black/5 dark:border-white/10
                  outline-none
                  focus:ring-2 focus:ring-cyan-500
                  transition-all
                "
              />

            </div>

            {/* Password */}
            <div>

              <label className="block mb-2 font-medium">

                Password

              </label>

              <input
                type="password"
                value={password}
                onChange={(e) =>
                  setPassword(
                    e.target.value
                  )
                }
                required
                className="
                  w-full
                  px-4 py-3
                  rounded-2xl
                  bg-[#f4f6f8]
                  dark:bg-[#1e293b]
                  border border-black/5 dark:border-white/10
                  outline-none
                  focus:ring-2 focus:ring-cyan-500
                  transition-all
                "
              />

            </div>

            {/* Forgot Password */}
            <div className="flex justify-end">

              <Link
                to="/forgot-password"
                className="text-sm text-cyan-500 hover:underline"
              >

                Forgot Password?

              </Link>

            </div>

            {/* Error */}
            {error && (

              <div className="text-red-500 text-sm">

                {error}

              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="
                w-full
                py-3
                rounded-2xl
                bg-cyan-500
                hover:bg-cyan-400
                disabled:opacity-50
                transition-all
                text-white
                font-bold
                text-lg
              "
            >

              {loading
                ? "Logging in..."
                : "Login"}

            </button>

          </form>

          {/* Register */}
          <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">

            Don’t have an account?{" "}

            <Link
              to="/register"
              className="text-cyan-500 hover:underline"
            >

              Register

            </Link>

          </div>

        </div>

      </div>

    </PublicLayout>
  )
}