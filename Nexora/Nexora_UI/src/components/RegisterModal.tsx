import { useState } from "react"

import {
    useNavigate,
} from "react-router-dom"

import {
    Eye,
    EyeOff,
} from "lucide-react"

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

    const [showPassword, setShowPassword] =
        useState(false)

    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false)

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

            // No tokens yet — go verify the 6-digit code first.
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

        <div
            className="
                w-[min(92vw,500px)]
                max-h-[90vh]
                overflow-y-auto
                rounded-3xl
                p-6 sm:p-8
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

                <div className="relative flex justify-center mb-3">

                    <div
                        className="
                            absolute
                            w-16
                            h-16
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
                            w-16
                            h-16
                            object-contain
                            drop-shadow-[0_0_20px_rgba(59,130,246,0.4)]
                        "
                    />

                </div>

                <h1 className="text-3xl font-bold mb-2 text-black dark:text-white">

                    Create Account

                </h1>

                <p className="text-slate-500 dark:text-slate-400">

                    Start managing your business with Nexora

                </p>

            </div>

            <div className="max-w-lg mx-auto">

                <form
                    onSubmit={handleRegister}
                    className="space-y-4"
                >

                    {/* Owner Name */}
                    <div>

                        <label className="block mb-2 font-medium text-black dark:text-white">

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
                  px-4 py-2.5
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

                        <label className="block mb-2 font-medium text-black dark:text-white">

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
                  px-4 py-2.5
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
                  px-4 py-2.5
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
                  px-4 py-2.5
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
                                aria-label={showPassword ? "Hide password" : "Show password"}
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

                    {/* Confirm Password */}
                    <div>

                        <label className="block mb-2 font-medium text-black dark:text-white">

                            Confirm Password

                        </label>

                        <div className="relative">

                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(
                                        e.target.value
                                    )
                                }
                                required
                                className="
                  w-full
                  px-4 py-2.5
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
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                className="
                                    absolute
                                    right-4
                                    top-1/2
                                    -translate-y-1/2
                                    text-slate-500
                                "
                            >

                                {showConfirmPassword
                                    ? <EyeOff size={20} />
                                    : <Eye size={20} />
                                }

                            </button>

                        </div>

                    </div>

                    {/* Error */}
                    {error && (

                        <div className="text-red-500 text-sm whitespace-pre-line">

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

                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="text-cyan-500 hover:underline"
                    >
                        Login
                    </button>

                </div>

            </div>

        </div>

    )
}