import { useState } from "react"

import {
    Link,
    useNavigate,
} from "react-router-dom"

import {
    Eye,
    EyeOff,
} from "lucide-react"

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

    const [showPassword, setShowPassword] =
        useState(false)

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

            // Unverified account → route to the OTP screen instead of erroring.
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

        <div
            className="
                w-[min(92vw,550px)]
                max-h-[90vh]
                overflow-y-auto
                rounded-3xl
                p-6 sm:p-10 md:p-12
                transition-all
                duration-300

                bg-white
                dark:bg-gradient-to-br
                dark:from-[#0f172a]
                dark:via-[#0b1738]
                dark:to-[#071024]

                border
                border-black/10
                dark:border-cyan-500/20

                shadow-xl
                dark:shadow-[0_0_40px_rgba(6,182,212,0.15)]
            "
        >

            <div className="mb-8 text-center">

                <div className="relative flex justify-center mb-4">

                    <div
                        className="
                            absolute
                            w-24
                            h-24
                            rounded-full
                            bg-cyan-500/20
                            blur-2xl
                        "
                    />

                    <img
                        src="/nexora-logo.png"
                        alt="Nexora"
                        className="
                            relative
                            w-16 h-16
                            sm:w-24 sm:h-24
                            object-contain
                            drop-shadow-[0_0_20px_rgba(59,130,246,0.4)]
                            "
                    />

                </div>

                <h1 className="text-4xl font-bold mb-2 text-black dark:text-white">
                    Welcome Back
                </h1>

                <p className="text-slate-500 dark:text-slate-400">
                    Login to your Nexora account
                </p>

            </div>

            <div className="max-w-lg mx-auto">

                <form
                    onSubmit={handleLogin}
                    className="space-y-5"
                >

                    {/* Email */}
                    <div>

                        <label className="block mb-2 font-medium text-black dark:text-white">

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

                        <label className="block mb-2 font-medium text-black dark:text-white">

                            Password

                        </label>

                        <div className="relative">

                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) =>
                                    setPassword(
                                        e.target.value
                                    )
                                }
                                required
                                className="
                                    w-full
                                    px-4
                                    py-3
                                    pr-12
                                    rounded-2xl
                                    bg-[#f4f6f8]
                                    dark:bg-[#1e293b]
                                    border border-black/5 dark:border-white/10
                                    outline-none
                                    focus:ring-2 focus:ring-cyan-500
                                    transition-all
                                "
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                                className="
                                    absolute
                                    right-4
                                    top-1/2
                                    -translate-y-1/2
                                    text-slate-500
                                "
                            >

                                {showPassword
                                    ? <EyeOff size={20} />
                                    : <Eye size={20} />
                                }

                            </button>

                        </div>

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

                        <div className="text-red-500 text-sm whitespace-pre-line">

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

            </div> {/* wrapper closing tag */}

        </div>
    )
}