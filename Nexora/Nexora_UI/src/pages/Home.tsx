import {
  ArrowRight,
  Package,
  ReceiptText,
  Wallet,
  LineChart,
  Sparkles,
  Trophy,
  Star,
} from "lucide-react"
import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import LoginModal from "../components/LoginModal"
import RegisterModal from "../components/RegisterModal"
import PublicLayout from "../layouts/PublicLayout"

// Feature cards shown on the landing page — playful icons/tags, formal copy.
const FEATURES = [
  {
    icon: <Package size={26} />,
    title: "Smart Inventory",
    desc: "Track products and stock with automatic low-stock alerts and one-tap restock.",
    tag: "Auto alerts",
    gradient: "from-cyan-400 to-blue-600",
  },
  {
    icon: <ReceiptText size={26} />,
    title: "Sales Tracking",
    desc: "Record every sale — revenue and profit update across your dashboard instantly.",
    tag: "Real-time",
    gradient: "from-emerald-400 to-teal-600",
  },
  {
    icon: <Wallet size={26} />,
    title: "Expense Management",
    desc: "Log expenses by category and always know exactly where your money goes.",
    tag: "Organized",
    gradient: "from-purple-400 to-fuchsia-600",
  },
  {
    icon: <LineChart size={26} />,
    title: "Dashboard & Trends",
    desc: "Live revenue, profit, and inventory value with daily, weekly, and monthly trend graphs.",
    tag: "Insights",
    gradient: "from-blue-400 to-indigo-600",
  },
  {
    icon: <Sparkles size={26} />,
    title: "Nova AI Assistant",
    desc: "An AI co-pilot that knows your live business data and answers in plain language.",
    tag: "AI-powered",
    gradient: "from-cyan-400 to-sky-600",
  },
  {
    icon: <Trophy size={26} />,
    title: "Business Leaderboard",
    desc: "Rank by daily net profit and compete with other businesses to climb the board.",
    tag: "Compete",
    gradient: "from-amber-400 to-orange-600",
  },
]

const TEAM: {
  initials: string
  name: string
  role: string
  photo?: string
}[] = [
  { initials: "V", name: "Torrefranca", role: "Frontend Developer", photo: "/Torrefranca.jpg" },
  { initials: "A", name: "Cantela", role: "Fullstack Developer", photo: "/Cantela.jpg" },
  { initials: "M", name: "Balanon", role: "Content Manager", photo: "/Balanon.jpg" },
  { initials: "M", name: "Javier", role: "UI/UX Designer", photo: "/Charles.jpg" },
]

// Key build milestones (condensed from TEAM_CHANGELOG.md).
const TIMELINE = [
  {
    date: "May 22",
    title: "Project Kickoff",
    desc: "Nexora begins as an OOP term project.",
  },
  {
    date: "May 23",
    title: "Backend Foundation",
    desc: "Auth & JWT security, inventory, sales, expenses, dashboard, and the AI assistant.",
  },
  {
    date: "May 24",
    title: "Leaderboard & Admin",
    desc: "Leaderboard scoring, low-stock notifications, and admin moderation tools.",
  },
  {
    date: "May 25",
    title: "Restock, Reset & Nova",
    desc: "Product restock, email password reset, and the Nova AI persona with live business context.",
  },
  {
    date: "May 31",
    title: "Trends & Frontend",
    desc: "Daily/weekly/monthly trend graphs and the finished React frontend.",
  },
]

// Customer testimonials shown on the landing page.
const REVIEWS = [
  {
    initials: "M",
    name: "Mariel Santos",
    business: "Luna Crafts & Supplies",
    quote: "Nexora made tracking my craft inventory effortless. The low-stock alerts saved me from running out during peak season.",
  },
  {
    initials: "D",
    name: "Daniel Vergara",
    business: "GreenLeaf Organics",
    quote: "The dashboard shows my profit at a glance, and Nova explains the numbers in plain, simple terms. A real game changer.",
  },
  {
    initials: "P",
    name: "Patricia Dela Cruz",
    business: "SweetBite Bakery",
    quote: "I finally understand my margins. The selling-price calculator helped me price my cakes properly and stay profitable.",
  },
  {
    initials: "C",
    name: "Carlo Mendoza",
    business: "TechHub Solutions",
    quote: "Recording sales is instant and the trends graph showed me my best months. Highly recommend it to any MSME owner.",
  },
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

      // Snap from the hero down to the first content section (Features).
      const target = document.getElementById("features")
      if (!target) return

      const atTop = window.scrollY < target.offsetTop / 2

      if (e.deltaY > 0 && atTop) {
        e.preventDefault()
        locked = true
        target.scrollIntoView({ behavior: "smooth" })
        setTimeout(() => { locked = false }, 900)
      }
      // Scrolling up is left to normal browser behavior (no jump-to-top).
    }

    window.addEventListener("wheel", onWheel, { passive: false })
    return () => window.removeEventListener("wheel", onWheel)
  }, [])

  return (

    <PublicLayout>

      {/* Hero Section */}
      <section className="px-4 sm:px-6 md:px-12 pb-12 min-h-[calc(100vh-88px)] flex flex-col justify-center transition-all duration-300">

        {/* Hero Container */}
        <div className="relative overflow-hidden rounded-[1.75rem] sm:rounded-[3rem] min-h-[460px] md:h-[500px] bg-gradient-to-br from-[#cfe3ff] to-[#4da3ff] dark:from-[#0f172a] dark:to-[#1e3a8a] transition-all duration-300 shadow-[0_0_40px_rgba(0,0,0,0.08)]">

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

              <motion.h1
                className="text-[#1e3a8a] dark:text-white text-4xl md:text-7xl font-black leading-[0.95] tracking-tight"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              >

                THE NEXT
                <br />
                FINANCE APP
                <br />
                YOU NEED

              </motion.h1>

            </div>

            {/* Bottom Area */}
            <div className="mt-10 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">

              <motion.button
                onClick={() =>
                  setShowRegister(true)
                }
                className="
                  bg-white
                  dark:bg-cyan-500
                  hover:bg-slate-100
                  dark:hover:bg-cyan-400
                  transition-colors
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
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.25, ease: "easeOut" }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
              >
                Get Started
                <ArrowRight size={22} />
              </motion.button>

              {/* Description */}
              <motion.div
                className="max-w-[450px] text-right"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.45, ease: "easeOut" }}
              >

                <p className="text-xl md:text-2xl leading-tight font-medium text-black dark:text-white transition-all duration-300">

                  <span className="text-[#1e3a8a] dark:text-cyan-400 font-semibold">
                    Nexora
                  </span>{" "}

                  gives small business owners the tools
                  to track, calculate, and grow —
                  without the complexity of traditional
                  accounting software.

                </p>

              </motion.div>

            </div>

          </div>

        </div>

      </section>

      {/* Features Section */}
      <section
        id="features"
        className="min-h-screen px-6 md:px-12 py-20 flex flex-col items-center justify-center gap-14 transition-all duration-300"
      >

        {/* Heading */}
        <div className="text-center max-w-2xl">

          <motion.p
            className="text-cyan-500 font-semibold tracking-widest text-sm uppercase mb-3"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.5 }}
          >
            What's Inside Nexora
          </motion.p>

          <motion.h2
            className="text-4xl md:text-6xl font-black text-[#1e3a8a] dark:text-white tracking-tight"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            EVERYTHING TO RUN YOUR BUSINESS
          </motion.h2>

          <motion.p
            className="mt-4 text-slate-500 dark:text-slate-400 text-lg"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.5, delay: 0.25 }}
          >
            One platform to track, calculate, and grow — with an AI co-pilot in your corner.
          </motion.p>

        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl">

          {FEATURES.map((feature, index) => (

            <motion.div
              key={feature.title}
              className="group relative overflow-hidden rounded-3xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/5 p-6 shadow-sm hover:shadow-xl transition-shadow duration-300"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ amount: 0.25 }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              whileHover={{ y: -6 }}
            >

              {/* Soft glow accent (brightens on hover) */}
              <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-cyan-500/10 blur-2xl group-hover:bg-cyan-500/25 transition-all duration-300 pointer-events-none" />

              {/* Icon tile */}
              <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center text-white shadow-[0_0_20px_rgba(6,182,212,0.35)] mb-5 group-hover:scale-110 transition-transform duration-300`}>
                {feature.icon}
              </div>

              <h3 className="relative text-xl font-bold text-[#1e3a8a] dark:text-white mb-2">
                {feature.title}
              </h3>

              <p className="relative text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                {feature.desc}
              </p>

              {/* Gamified tag chip */}
              <span className="relative mt-4 inline-flex items-center gap-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                {feature.tag}
              </span>

            </motion.div>
          ))}

        </div>

      </section>

      {/* Timeline Section */}
      <section className="px-6 md:px-12 py-20 flex flex-col items-center gap-14 transition-all duration-300">

        {/* Heading */}
        <div className="text-center max-w-2xl">

          <motion.p
            className="text-cyan-500 font-semibold tracking-widest text-sm uppercase mb-3"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.5 }}
          >
            Our Journey
          </motion.p>

          <motion.h2
            className="text-4xl md:text-6xl font-black text-[#1e3a8a] dark:text-white tracking-tight"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            HOW IT WAS BUILT
          </motion.h2>

          <motion.p
            className="mt-4 text-slate-500 dark:text-slate-400 text-lg"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.5, delay: 0.25 }}
          >
            From an empty repo to a full business platform.
          </motion.p>

        </div>

        {/* Timeline rail */}
        <div className="relative w-full max-w-2xl">

          {/* vertical line */}
          <div className="absolute left-[18px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-cyan-500 via-cyan-500/40 to-transparent" />

          <div className="flex flex-col gap-8">

            {TIMELINE.map((item, index) => (

              <motion.div
                key={item.title}
                className="relative pl-12"
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ amount: 0.5 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >

                {/* glowing dot on the rail */}
                <span className="absolute left-[11px] top-1.5 w-4 h-4 rounded-full bg-cyan-500 ring-4 ring-cyan-500/20 shadow-[0_0_12px_rgba(6,182,212,0.7)]" />

                <span className="inline-block rounded-full bg-cyan-500/10 border border-cyan-500/20 px-3 py-0.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400 mb-1">
                  {item.date}
                </span>

                <h3 className="text-lg font-bold text-[#1e3a8a] dark:text-white">
                  {item.title}
                </h3>

                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 leading-relaxed">
                  {item.desc}
                </p>

              </motion.div>
            ))}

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

          <motion.p
            className="text-cyan-500 font-semibold tracking-widest text-sm uppercase mb-3"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.5 }}
          >
            The People Behind Nexora
          </motion.p>

          <motion.h2
            className="text-4xl md:text-6xl font-black text-[#1e3a8a] dark:text-white tracking-tight"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            MEET THE TEAM
          </motion.h2>

          <motion.p
            className="mt-4 text-slate-500 dark:text-slate-400 text-lg max-w-xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.5, delay: 0.25 }}
          >
            A group of passionate developers building smarter tools
            for Filipino small businesses.
          </motion.p>

        </div>

        {/* Team Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-4xl">

          {TEAM.map((member, index) => (

            <motion.div
              key={member.name}
              className="flex flex-col items-center gap-4 bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ amount: 0.3 }}
              transition={{ duration: 0.5, delay: index * 0.12 }}
              whileHover={{ y: -6 }}
            >

              <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white text-2xl font-black shadow-[0_0_20px_rgba(6,182,212,0.4)] overflow-hidden">

                {/* Initials sit underneath as a fallback */}
                {member.initials}

                {/* Photo overlays the initials; if it fails to load it hides, revealing the initials */}
                {member.photo && (
                  <img
                    src={member.photo}
                    alt={member.name}
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none"
                    }}
                  />
                )}

              </div>

              <div className="text-center">

                <p className="font-semibold text-black dark:text-white">
                  {member.name}
                </p>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {member.role}
                </p>

              </div>

            </motion.div>

          ))}

        </div>

        {/* About blurb */}
        <motion.div
          className="max-w-2xl text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ amount: 0.5 }}
          transition={{ duration: 0.6 }}
        >

          <p className="text-slate-600 dark:text-slate-300 text-lg leading-relaxed">
            Nexora was built as an OOP term project — an AI-powered business
            management platform designed to help Filipino MSMEs track, calculate,
            and grow their business intelligently.
          </p>

        </motion.div>

      </section>

      {/* Reviews Section */}
      <section className="px-6 md:px-12 py-20 flex flex-col items-center gap-14 transition-all duration-300">

        {/* Heading */}
        <div className="text-center max-w-2xl">

          <motion.p
            className="text-cyan-500 font-semibold tracking-widest text-sm uppercase mb-3"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.5 }}
          >
            Loved by Owners
          </motion.p>

          <motion.h2
            className="text-4xl md:text-6xl font-black text-[#1e3a8a] dark:text-white tracking-tight"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            WHAT BUSINESSES SAY
          </motion.h2>

          <motion.p
            className="mt-4 text-slate-500 dark:text-slate-400 text-lg"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.5, delay: 0.25 }}
          >
            Real feedback from Filipino MSME owners using Nexora every day.
          </motion.p>

        </div>

        {/* Reviews grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-5xl">

          {REVIEWS.map((review, index) => (

            <motion.div
              key={review.name}
              className="rounded-3xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/5 p-6 shadow-sm hover:shadow-xl transition-shadow duration-300"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ amount: 0.3 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -6 }}
            >

              {/* 5-star rating */}
              <div className="flex gap-1 mb-3 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={16} className="fill-amber-400" />
                ))}
              </div>

              <p className="text-slate-600 dark:text-slate-200 leading-relaxed">
                “{review.quote}”
              </p>

              <div className="mt-5 flex items-center gap-3">

                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold shadow-[0_0_15px_rgba(6,182,212,0.4)]">
                  {review.initials}
                </div>

                <div>
                  <p className="font-semibold text-[#1e3a8a] dark:text-white">
                    {review.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {review.business}
                  </p>
                </div>

              </div>

            </motion.div>
          ))}

        </div>

      </section>

      {/* Closing CTA */}
      <section className="px-6 md:px-12 pb-24 transition-all duration-300">

        <motion.div
          className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#1e3a8a] to-cyan-500 px-8 py-16 md:py-20 text-center shadow-[0_0_50px_rgba(6,182,212,0.3)]"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ amount: 0.4 }}
          transition={{ duration: 0.6 }}
        >

          {/* Glow accents */}
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-cyan-300/20 blur-3xl pointer-events-none" />

          <h2 className="relative text-3xl md:text-5xl font-black text-white tracking-tight">
            Ready to grow your business?
          </h2>

          <p className="relative mt-4 text-white/80 text-lg max-w-xl mx-auto">
            Join Filipino MSMEs using Nexora to track, calculate, and grow — free to get started.
          </p>

          <motion.button
            onClick={() => setShowRegister(true)}
            className="relative mt-8 inline-flex items-center gap-3 bg-white text-[#1e3a8a] px-8 py-4 rounded-2xl text-lg font-bold shadow-lg hover:bg-slate-100 transition-colors"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
          >
            Get Started Free
            <ArrowRight size={22} />
          </motion.button>

        </motion.div>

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
