import { Link } from "react-router-dom"
import {
  LineChart,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

type Props = {
  children: React.ReactNode
}

// Highlights shown on the marketing side of the split panel (tablet/desktop only).
const HIGHLIGHTS = [
  {
    icon: <LineChart size={18} />,
    text: "Live revenue, profit & inventory insights",
  },
  {
    icon: <Sparkles size={18} />,
    text: "Nova AI co-pilot for your business data",
  },
  {
    icon: <ShieldCheck size={18} />,
    text: "Secure email-verified accounts",
  },
]

export default function AuthLayout({
  children,
}: Props) {

  return (

    <div className="min-h-screen bg-gradient-to-br from-[#0b1120] via-[#0f172a] to-[#1e3a8a] flex items-center justify-center p-4 sm:p-6 md:p-8 relative overflow-hidden">

      {/* Glow Background */}
      <div className="absolute top-[-200px] left-[-200px] w-[clamp(280px,60vw,500px)] h-[clamp(280px,60vw,500px)] bg-cyan-400/20 blur-[120px] rounded-full" />

      <div className="absolute bottom-[-200px] right-[-200px] w-[clamp(280px,60vw,500px)] h-[clamp(280px,60vw,500px)] bg-blue-400/20 blur-[120px] rounded-full" />

      {/* Responsive shell: single card on mobile/portrait-tablet, two-column
          split (brand + form) once there's room (lg+ — tablet landscape & up). */}
      <div className="relative z-10 w-full max-w-md lg:max-w-5xl">

        <div className="grid lg:grid-cols-2 rounded-3xl overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.35)] bg-[#081028]/70 backdrop-blur-xl">

          {/* Brand / marketing panel — only on lg+ so tablet-landscape uses the
              wider canvas instead of leaving it empty. */}
          <div className="hidden lg:flex flex-col justify-between p-10 xl:p-12 bg-gradient-to-br from-[#0e1b3d] via-[#102a5c] to-[#0b1120] relative">

            <div className="absolute -top-16 -left-16 w-56 h-56 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />

            <Link
              to="/"
              className="relative flex items-center gap-3 w-fit"
            >
              <img
                src="/nexora-logo.png"
                alt="Nexora"
                className="w-12 h-12 object-contain drop-shadow-[0_0_20px_rgba(6,182,212,0.5)]"
              />
              <span className="text-2xl font-bold text-white">
                Nexora
              </span>
            </Link>

            <div className="relative">

              <h2 className="text-3xl xl:text-4xl font-black text-white leading-tight tracking-tight">
                Run your business,
                <br />
                <span className="text-cyan-400">
                  intelligently.
                </span>
              </h2>

              <p className="mt-4 text-slate-300 text-base leading-relaxed max-w-sm">
                Track, calculate, and grow — with an AI co-pilot in your corner.
              </p>

              <ul className="mt-8 space-y-4">
                {HIGHLIGHTS.map((item) => (
                  <li
                    key={item.text}
                    className="flex items-center gap-3 text-slate-200"
                  >
                    <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/25 text-cyan-300">
                      {item.icon}
                    </span>
                    <span className="text-sm">
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>

            </div>

            <p className="relative text-xs text-slate-500">
              © {new Date().getFullYear()} Nexora. Built for Filipino MSMEs.
            </p>

          </div>

          {/* Form panel */}
          <div className="p-6 sm:p-8 md:p-10 flex flex-col justify-center">

            <div className="w-full max-w-md mx-auto">

              {children}

            </div>

          </div>

        </div>

      </div>

      {/* Footer — basic copyright, shown on every page using this layout */}
      <footer className="absolute bottom-4 inset-x-0 z-10 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Nexora. All rights reserved.
      </footer>

    </div>

  )
}
