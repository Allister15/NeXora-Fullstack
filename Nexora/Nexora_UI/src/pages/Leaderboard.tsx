import { useEffect, useState } from "react"

import MainLayout from "../layouts/MainLayout"
import PageWrapper from "../components/PageWrapper"

import {
  Trophy,
  Crown,
  Medal,
} from "lucide-react"

import {
  getTopLeaderboard,
  getMyLeaderboardRank,
} from "../services/leaderboardService"

type LeaderboardUser = {
  id: string
  userId: string
  score: number
  rank: number
  displayName: string
}

export default function Leaderboard() {

  const [leaders, setLeaders] =
    useState<LeaderboardUser[]>([])

  const [myRank, setMyRank] =
    useState<LeaderboardUser | null>(null)

  const [loading, setLoading] =
    useState(true)

  useEffect(() => {

    async function loadData() {

      try {

        const topResult =
          await getTopLeaderboard(10)

        console.log(
          "Leaders:",
          topResult.data
        )

        const meResult =
          await getMyLeaderboardRank()

        console.log(
          "My Rank:",
          meResult.data
        )

        setLeaders(
          topResult.data || []
        )

        setMyRank(
          meResult.data || null
        )

      } catch (error) {

        console.error(error)

      } finally {

        setLoading(false)
      }
    }

    loadData()

  }, [])

  const topThree = leaders.slice(0, 3)

  const first = topThree.find(
    user => user.rank === 1
  )

  const second = topThree.find(
    user => user.rank === 2
  )

  const third = topThree.find(
    user => user.rank === 3
  )

  return (

    <MainLayout>

      <PageWrapper>

        {/* Header */}
        <div className="mb-5">

          <div className="bg-white dark:bg-[#081028]/70 backdrop-blur-xl border border-black/10 dark:border-cyan-500/10 rounded-2xl p-5 flex items-center justify-between">

            <div>

              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">

                Leaderboard

              </h1>

              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">

                Ranked by daily net profit

              </p>

            </div>

            <div className="w-12 h-12 rounded-full bg-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.7)] flex items-center justify-center">

              <Trophy
                size={22}
                className="text-black"
              />

            </div>

          </div>

        </div>

        {/* My Rank */}
        {myRank && (

          <div className="mb-5">

            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-5 backdrop-blur-xl">

              <div className="flex items-center justify-between">

                <div>

                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">

                    Your Ranking

                  </h2>

                  <p className="text-slate-500 dark:text-slate-400">

                    {myRank.displayName}

                  </p>

                </div>

                <div className="text-right">

                  <h2 className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">

                    #{myRank.rank}

                  </h2>

                  <p className="text-slate-500 dark:text-slate-400">

                    ₱{myRank.score.toLocaleString()} net profit today

                  </p>

                </div>

              </div>

            </div>

          </div>

        )}

        {/* Top 3 Podium */}
        {topThree.length >= 3 && (

          <div className="mb-8">

            <div className="grid grid-cols-3 gap-4 items-end">

              {/* 2nd */}
              <div className="bg-slate-700/20 border border-slate-500/20 rounded-2xl p-4 text-center h-44 flex flex-col justify-center">

                <div className="text-4xl mb-2">
                  🥈
                </div>

                <h3 className="font-bold text-slate-900 dark:text-white">
                  {second?.displayName}
                </h3>

                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  ₱{second?.score.toLocaleString()}
                </p>

              </div>

              {/* 1st */}
              <div className="bg-yellow-500/10 border border-yellow-400/30 rounded-2xl p-5 text-center h-56 flex flex-col justify-center shadow-[0_0_40px_rgba(250,204,21,0.25)]">

                <div className="text-5xl mb-2">
                  👑
                </div>

                <h3 className="font-bold text-xl text-slate-900 dark:text-white">
                  {first?.displayName}
                </h3>

                <p className="text-yellow-600 dark:text-yellow-400 font-semibold">
                  #{first?.rank}
                </p>

                <p className="text-slate-600 dark:text-slate-300 mt-1">
                  ₱{first?.score.toLocaleString()}
                </p>

              </div>

              {/* 3rd */}
              <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-4 text-center h-36 flex flex-col justify-center">

                <div className="text-4xl mb-2">
                  🥉
                </div>

                <h3 className="font-bold text-slate-900 dark:text-white">
                  {third?.displayName}
                </h3>

                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  ₱{third?.score.toLocaleString()}
                </p>

              </div>

            </div>

          </div>

        )}


        {/* Loading */}
        {loading && (

          <div className="text-center text-slate-500 dark:text-slate-400 py-10">

            Loading leaderboard...

          </div>

        )}

        {/* Empty State */}
        {!loading &&
          leaders.length === 0 && (

            <div className="text-center text-slate-500 dark:text-slate-400 py-10">

              No leaderboard data yet

            </div>

          )}

        {/* Leaderboard */}
        <div className="grid gap-4">

          {leaders
            .filter((user) => user.rank > 3)
            .map((user) => {

              const isMe =
                myRank?.userId ===
                user.userId

              return (

                <div
                  key={user.id}
                  className={`
                  rounded-2xl p-5 backdrop-blur-xl
                  transition-all flex items-center justify-between

                  ${isMe
                      ? "bg-cyan-500/10 border border-cyan-500/30 shadow-[0_0_25px_rgba(6,182,212,0.2)]"
                      : "bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 hover:bg-black/5 dark:hover:bg-white/5"
                    }
                `}
                >

                  <div className="flex items-center gap-4">

                    {/* Rank Icon */}
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">

                      {user.rank === 1 ? (

                        <Crown
                          className="text-yellow-600 dark:text-yellow-400"
                          size={22}
                        />

                      ) : (

                        <Medal
                          className="text-cyan-600 dark:text-cyan-400"
                          size={22}
                        />

                      )}

                    </div>

                    {/* User */}
                    <div>

                      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">

                        {user.displayName}

                        {isMe && " (You)"}

                      </h2>

                      <p className="text-slate-500 dark:text-slate-400 text-sm">

                        Rank #{user.rank}

                      </p>

                    </div>

                  </div>

                  {/* Score */}
                  <div className="text-right">

                    <h2 className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">

                      ₱{user.score.toLocaleString()}

                    </h2>

                    <p className="text-slate-500 dark:text-slate-400 text-sm">

                      net profit today

                    </p>

                  </div>

                </div>

              )
            })}

        </div>

      </PageWrapper>

    </MainLayout>

  )
}