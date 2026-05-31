import { ArrowRight } from "lucide-react"
import { useState } from "react"
import LoginModal from "../components/LoginModal"
import RegisterModal from "../components/RegisterModal"

import PublicLayout from "../layouts/PublicLayout"

export default function Home() {

  const [showLogin, setShowLogin] =
    useState(false)

  const [showRegister, setShowRegister] =
    useState(false)

  return (

    <PublicLayout>

      <section className="px-6 md:px-12 pb-12 transition-all duration-300">

        {/* Hero Container */}
        <div className="relative overflow-hidden rounded-[3rem] h-[500px] bg-gradient-to-br from-[#cfe3ff] to-[#4da3ff] dark:from-[#0f172a] dark:to-[#1e3a8a] transition-all duration-300 shadow-[0_0_40px_rgba(0,0,0,0.08)]">

          {/* Background Image */}
          <img
            src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop"
            alt="Buildings"
            className="absolute inset-0 w-full h-full object-cover opacity-80 dark:opacity-30 transition-all duration-300"
          />

          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#d7e8ff]/80 to-[#0077ff]/30 dark:from-[#020617]/80 dark:to-[#0f172a]/60 transition-all duration-300" />

          {/* Content */}
          <div className="relative z-10 flex flex-col justify-between h-full p-6 md:p-10">

            {/* Hero Text */}
            <div className="max-w-[800px]">

              <h1 className="text-[#1e3a8a] dark:text-white text-4xl md:text-7xl font-black leading-[0.95] tracking-tight">

                THE NEXT
                <br />
                FINANCE APP
                <br />
                YOU NEED

              </h1>

            </div>

            {/* Bottom Area */}
            <div className="mt-10 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">

              <button
                onClick={() =>
                  setShowRegister(true)
                }
                className="
                  bg-white
                  dark:bg-cyan-500
                  hover:bg-slate-100
                  dark:hover:bg-cyan-400
                  transition-all
                  text-[#1e3a8a]
                  dark:text-white
                  px-8
                  py-4
                  rounded-2xl
                  text-lg
                  font-bold
                  flex
                  items-center
                  gap-3
                  shadow-lg
                  w-fit
                "
              >
                Get Started
                <ArrowRight size={22} />
              </button>

              {/* Description */}
              <div className="max-w-[450px] text-right">

                <p className="text-xl md:text-2xl leading-tight font-medium text-black dark:text-white transition-all duration-300">

                  <span className="text-[#1e3a8a] dark:text-cyan-400 font-semibold">
                    Nexora
                  </span>{" "}

                  gives small business owners the tools
                  to track, calculate, and grow —
                  without the complexity of traditional
                  accounting software.

                </p>

              </div>

            </div>

          </div>

        </div>

      </section>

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

    </PublicLayout>

  )
}