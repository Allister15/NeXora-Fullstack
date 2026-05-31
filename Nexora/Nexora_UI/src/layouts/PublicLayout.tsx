import { Link } from "react-router-dom"
import { useState } from "react"

import LoginModal from "../components/LoginModal"
import RegisterModal from "../components/RegisterModal"

import {
  Moon,
  Sun,
} from "lucide-react"

import {
  useTheme,
} from "../context/ThemeContext"

type Props = {
  children: React.ReactNode
}

export default function PublicLayout({
  children,
}: Props) {

  const {
    theme,
    toggleTheme,
  } = useTheme()

  const [showLogin, setShowLogin] =
    useState(false)

  const [showRegister, setShowRegister] =
    useState(false)

  return (

    <div className="min-h-screen bg-[#f4f6f8] dark:bg-[#0b1120] text-black dark:text-white relative overflow-hidden transition-all duration-300">

      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-40 pointer-events-none">

        <div className="absolute top-0 left-0 w-[500px] h-[500px] rotate-45 bg-gradient-to-br from-gray-200 dark:from-slate-800 to-transparent" />

        <div className="absolute top-[200px] left-[-100px] w-[400px] h-[400px] rotate-45 bg-gradient-to-br from-gray-100 dark:from-slate-900 to-transparent" />

      </div>

      {/* Navbar */}
      <header className="relative z-20 flex items-center justify-between px-8 py-6">

        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-3"
        >

          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1e3a8a] to-cyan-500 flex items-center justify-center shadow-lg">

            <span className="text-white text-2xl font-bold">
              N
            </span>

          </div>

          <h1 className="text-3xl font-bold">
            Nexora
          </h1>

        </Link>

        {/* Right Side */}
        <div className="flex items-center gap-5">

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-lg font-semibold">

            <Link
              to="/about"
              className="hover:text-[#1e3a8a] dark:hover:text-cyan-400 transition-all"
            >
              ABOUT US
            </Link>

            <button
              onClick={() => setShowRegister(true)}
              className="hover:text-[#1e3a8a] dark:hover:text-cyan-400 transition-all"
            >
              REGISTER
            </button>

          </nav>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="w-12 h-12 rounded-2xl bg-white/70 dark:bg-white/10 border border-black/5 dark:border-white/10 flex items-center justify-center hover:scale-105 transition-all"
          >

            {theme === "dark" ? (
              <Sun size={22} />
            ) : (
              <Moon size={22} />
            )}

          </button>

          {/* Login */}
          <button
            onClick={() => setShowLogin(true)}
            className="bg-[#c9daf8] dark:bg-cyan-500 hover:bg-[#b6cef7] dark:hover:bg-cyan-400 transition-all px-6 py-3 rounded-2xl text-lg font-bold tracking-wider text-black dark:text-white"
          >
            LOGIN
          </button>

        </div>

      </header>

      {/* Content */}
      <main className="relative z-10">

        {children}

      </main>

      {showLogin && (

        <div className="fixed inset-0 z-50 flex items-center justify-center">

          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
            onClick={() => setShowLogin(false)}
          />

          <div className="relative z-10">

            <LoginModal />

          </div>

        </div>

      )}

      {showRegister && (

        <div className="fixed inset-0 z-50 flex items-center justify-center">

          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
            onClick={() => setShowRegister(false)}
          />

          <div className="relative z-10">

            <RegisterModal />

          </div>

        </div>

      )}

    </div>
  )
}