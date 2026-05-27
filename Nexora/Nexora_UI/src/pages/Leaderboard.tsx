import MainLayout from "../layouts/MainLayout"
import PageWrapper from "../components/PageWrapper"

import {
  Trophy,
  Crown,
  Medal,
} from "lucide-react"

const users = [
  {
    id: 1,
    name: "Vincent",
    points: 12450,
  },
  {
    id: 2,
    name: "Alex",
    points: 10200,
  },
  {
    id: 3,
    name: "Sophia",
    points: 8950,
  },
]

export default function Leaderboard() {

  return (
    <MainLayout>

      <PageWrapper>

        {/* Header */}
        <div className="mb-5">

          <div className="bg-[#081028]/70 backdrop-blur-xl border border-cyan-500/10 rounded-2xl p-5 flex items-center justify-between">

            <div>

              <h1 className="text-3xl font-bold text-white">
                Leaderboard
              </h1>

              <p className="text-slate-400 text-sm mt-1">
                Top performing businesses
              </p>

            </div>

            <div className="w-12 h-12 rounded-full bg-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.7)] flex items-center justify-center">

              <Trophy size={22} className="text-black" />

            </div>

          </div>

        </div>

        {/* Leaderboard Cards */}
        <div className="grid gap-4">

          {users.map((user, index) => (

            <div
              key={user.id}
              className="bg-[#081028]/70 border border-cyan-500/10 rounded-2xl p-5 backdrop-blur-xl hover:bg-white/5 transition-all flex items-center justify-between"
            >

              <div className="flex items-center gap-4">

                {/* Rank */}
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">

                  {index === 0 ? (
                    <Crown className="text-yellow-400" size={22} />
                  ) : (
                    <Medal className="text-cyan-400" size={22} />
                  )}

                </div>

                {/* User */}
                <div>

                  <h2 className="text-lg font-semibold text-white">
                    {user.name}
                  </h2>

                  <p className="text-slate-400 text-sm">
                    Rank #{index + 1}
                  </p>

                </div>

              </div>

              {/* Points */}
              <div className="text-right">

                <h2 className="text-2xl font-bold text-cyan-400">
                  {user.points.toLocaleString()}
                </h2>

                <p className="text-slate-400 text-sm">
                  points
                </p>

              </div>

            </div>

          ))}

        </div>

      </PageWrapper>

    </MainLayout>
  )
}