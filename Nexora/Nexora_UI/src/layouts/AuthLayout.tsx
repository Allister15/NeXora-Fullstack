type Props = {
  children: React.ReactNode
}

export default function AuthLayout({
  children,
}: Props) {

  return (

    <div className="min-h-screen bg-gradient-to-br from-[#0b1120] via-[#0f172a] to-[#1e3a8a] flex items-center justify-center px-4 relative overflow-hidden">

      {/* Glow Background */}
      <div className="absolute top-[-200px] left-[-200px] w-[500px] h-[500px] bg-cyan-400/20 blur-[120px] rounded-full" />

      <div className="absolute bottom-[-200px] right-[-200px] w-[500px] h-[500px] bg-blue-400/20 blur-[120px] rounded-full" />

      {/* Auth Card */}
      <div className="relative z-10 w-full max-w-md bg-[#081028]/70 border border-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-[0_0_40px_rgba(0,0,0,0.25)]">

        {children}

      </div>

    </div>

  )
}