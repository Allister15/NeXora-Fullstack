import { useState } from "react"

import {
  Link,
  useNavigate,
} from "react-router-dom"

import PublicLayout from "../layouts/PublicLayout"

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

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState("")

  async function handleRegister(
    e: React.FormEvent
  ) {

    e.preventDefault()

    try {

      setLoading(true)

      setError("")

      const result =
        await registerUser({
          ownerName,
          businessName,
          email,
          password,
        })

      console.log(result)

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
        "Registration failed"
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

              Create Account

            </h1>

            <p className="text-slate-500 dark:text-slate-400">

              Start managing your business with Nexora

            </p>

          </div>

          <form
            onSubmit={handleRegister}
            className="space-y-5"
          >

            {/* Owner Name */}
            <div>

              <label className="block mb-2 font-medium">

                Owner Name

              </label>

              <input
                type="text"
                value={ownerName}
                onChange={(e) =>
                  setOwnerName(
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

            {/* Business Name */}
            <div>

              <label className="block mb-2 font-medium">

                Business Name

              </label>

              <input
                type="text"
                value={businessName}
                onChange={(e) =>
                  setBusinessName(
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

            {/* Error */}
            {error && (

              <div className="text-red-500 text-sm">

                {error}

              </div>
            )}

            {/* Register Button */}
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
                ? "Creating Account..."
                : "Register"}

            </button>

          </form>

          {/* Login */}
          <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">

            Already have an account?{" "}

            <Link
              to="/login"
              className="text-cyan-500 hover:underline"
            >

              Login

            </Link>

          </div>

        </div>

      </div>

    </PublicLayout>
  )
}