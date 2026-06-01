import { ArrowRight } from "lucide-react"
import { useEffect, useState } from "react"
import LoginModal from "../components/LoginModal"
import RegisterModal from "../components/RegisterModal"
import PublicLayout from "../layouts/PublicLayout"

const TEAM = [
  { initials: "V", name: "Vincent", role: "Full Stack Developer" },
  { initials: "A", name: "Allister", role: "Backend Developer" },
  { initials: "M", name: "Member 3", role: "Frontend Developer" },
  { initials: "M", name: "Member 4", role: "UI/UX Designer" },
]

export default function Home() {

  const [showLogin, setShowLogin] =
    useState(false)

  const [showRegister, setShowRegister] =
    useState(false)

  useEffect(() => {
    let locked = false

    function onWheel(e: WheelEvent) {
      if (locked) { e.preventDefault(); return }

      const about = document.getElementById("about")
      if (!about) return

      const atTop = window.scrollY < about.offsetTop / 2

      if (e.deltaY > 0 && atTop) {
        e.preventDefault()
        locked = true
        about.scrollIntoView({ behavior: "smooth" })
        setTimeout(() => { locked = false }, 900)
      } else if (e.deltaY < 0 && !atTop) {
        e.preventDefault()
        locked = true
        window.scrollTo({ top: 0, behavior: "smooth" })
        setTimeout(() => { locked = false }, 900)
      }
    }

    window.addEventListener("wheel", onWheel, { passive: false })
    return () => window.removeEventListener("wheel", onWheel)
  }, [])

  return (

    <PublicLayout>

      {/* Hero Section */}
      <section className="px-6 md:px-12 pb-12 min-h-[calc(100vh-88px)] flex flex-col justify-center transition-all duration-300">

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

      {/* About / Meet the Team Section */}
      <section
        id="about"
        className="min-h-screen px-6 md:px-12 py-20 flex flex-col items-center justify-center gap-16 transition-all duration-300"
      >

        {/* Heading */}
        <div className="text-center">

          <p className="text-cyan-500 font-semibold tracking-widest text-sm uppercase mb-3">
            The People Behind Nexora
          </p>

          <h2 className="text-4xl md:text-6xl font-black text-[#1e3a8a] dark:text-white tracking-tight">
            MEET THE TEAM
          </h2>

          <p className="mt-4 text-slate-500 dark:text-slate-400 text-lg max-w-xl mx-auto">
            A group of passionate developers building smarter tools
            for Filipino small businesses.
          </p>

        </div>

        {/* Team Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-4xl">

          {TEAM.map((member) => (

            <div
              key={member.name}
              className="flex flex-col items-center gap-4 bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300"
            >

              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white text-2xl font-black shadow-[0_0_20px_rgba(6,182,212,0.4)]">
                {member.initials}
              </div>

              <div className="text-center">

                <p className="font-semibold text-black dark:text-white">
                  {member.name}
                </p>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {member.role}
                </p>

              </div>

            </div>

          ))}

        </div>

        {/* About blurb */}
        <div className="max-w-2xl text-center">

          <p className="text-slate-600 dark:text-slate-300 text-lg leading-relaxed">
            Nexora was built as an OOP term project — an AI-powered business
            management platform designed to help Filipino MSMEs track, calculate,
            and grow their business intelligently.
          </p>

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
