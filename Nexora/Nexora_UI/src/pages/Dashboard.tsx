import { useEffect, useState } from "react"

import MainLayout from "../layouts/MainLayout"
import RevenueChart from "../components/RevenueChart"
import PageWrapper from "../components/PageWrapper"

import {
  DollarSign,
  Wallet,
  TrendingUp,
  Package,
} from "lucide-react"

import { toast } from "sonner"

import {
  getDashboard,
  getPeriodSummary,
} from "../services/dashboardService"

export default function Dashboard() {

  const [dashboard, setDashboard] =
    useState<any>(null)

  const [periods, setPeriods] =
    useState<any>(null)

  async function fetchDashboard() {

    try {

      const result =
        await getDashboard()

      console.log(result.data)

      setDashboard(result.data)

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to fetch dashboard"
      )
    }
  }

  async function fetchPeriods() {

    try {

      const result =
        await getPeriodSummary()

      setPeriods(result.data)

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to fetch period summary"
      )
    }
  }

  useEffect(() => {

    fetchDashboard()

    fetchPeriods()

  }, [])

  const summary =
    dashboard?.summary

  const periodCards =
    periods
      ? [
          periods.today,
          periods.thisWeek,
          periods.thisMonth,
        ]
      : []

  return (

    <MainLayout>

      <PageWrapper>

        {/* Top Banner */}
        <div className="mb-5">

          <div className="bg-[#081028]/70 backdrop-blur-xl border border-cyan-500/10 rounded-2xl p-5 shadow-[0_0_30px_rgba(6,182,212,0.05)]">

            <div className="flex justify-between items-center">

              <div>

                <h1 className="text-3xl font-bold text-white">
                  Dashboard
                </h1>

                <p className="text-slate-400 mt-1 text-sm">
                  Welcome back to Nexora
                </p>

              </div>

              <div className="w-12 h-12 rounded-full bg-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.6)]" />

            </div>

          </div>

        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">

          {/* Revenue */}
          <div className="bg-[#081028]/70 border border-cyan-500/10 rounded-2xl p-4 backdrop-blur-xl hover:scale-[1.01] transition-all duration-300">

            <div className="flex items-center gap-3 mb-4">

              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center">

                <DollarSign className="text-cyan-400" size={20} />

              </div>

              <p className="text-slate-300 text-sm">
                Revenue
              </p>

            </div>

            <h2 className="text-3xl font-bold text-white">

              ₱
              {summary?.totalRevenue?.toLocaleString() || 0}

            </h2>

            <p className="text-cyan-400 mt-3 text-xs font-medium">
              Live backend revenue
            </p>

          </div>

          {/* Expenses */}
          <div className="bg-[#081028]/70 border border-purple-500/10 rounded-2xl p-4 backdrop-blur-xl hover:scale-[1.01] transition-all duration-300">

            <div className="flex items-center gap-3 mb-4">

              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-400/20 flex items-center justify-center">

                <Wallet className="text-purple-400" size={20} />

              </div>

              <p className="text-slate-300 text-sm">
                Expenses
              </p>

            </div>

            <h2 className="text-3xl font-bold text-white">

              ₱
              {summary?.totalExpenses?.toLocaleString() || 0}

            </h2>

            <p className="text-pink-400 mt-3 text-xs font-medium">
              Live backend expenses
            </p>

          </div>

          {/* Profit */}
          <div className="bg-[#081028]/70 border border-emerald-500/10 rounded-2xl p-4 backdrop-blur-xl hover:scale-[1.01] transition-all duration-300">

            <div className="flex items-center gap-3 mb-4">

              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center">

                <TrendingUp className="text-emerald-400" size={20} />

              </div>

              <p className="text-slate-300 text-sm">
                Profit
              </p>

            </div>

            <h2 className="text-3xl font-bold text-white">

              ₱
              {summary?.netIncome?.toLocaleString() || 0}

            </h2>

            <p className="text-emerald-400 mt-3 text-xs font-medium">
              Live net income
            </p>

          </div>

          {/* Inventory */}
          <div className="bg-[#081028]/70 border border-blue-500/10 rounded-2xl p-4 backdrop-blur-xl hover:scale-[1.01] transition-all duration-300">

            <div className="flex items-center gap-3 mb-4">

              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-400/20 flex items-center justify-center">

                <Package className="text-blue-400" size={20} />

              </div>

              <p className="text-slate-300 text-sm">
                Inventory Value
              </p>

            </div>

            <h2 className="text-3xl font-bold text-white">

              ₱
              {summary?.inventoryValue?.toLocaleString() || 0}

            </h2>

            <p className="text-blue-400 mt-3 text-xs font-medium">
              Live inventory value
            </p>

          </div>

        </div>

        {/* Performance by Period */}
        <div className="mb-5">

          <div className="mb-3">

            <h2 className="text-xl font-bold text-white">
              Performance by Period
            </h2>

            <p className="text-slate-400 mt-1 text-xs">
              Revenue and net profit for today, this week, and this month
            </p>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {periodCards.map((period: any) => (

              <div
                key={period.label}
                className="bg-[#081028]/70 border border-cyan-500/10 rounded-2xl p-4 backdrop-blur-xl hover:scale-[1.01] transition-all duration-300"
              >

                <p className="text-slate-300 text-sm mb-4">
                  {period.label}
                </p>

                <div className="flex items-center justify-between mb-3">

                  <span className="text-slate-400 text-xs">
                    Revenue
                  </span>

                  <span className="text-cyan-400 font-semibold">
                    ₱
                    {period.revenue?.toLocaleString() || 0}
                  </span>

                </div>

                <div className="flex items-center justify-between">

                  <span className="text-slate-400 text-xs">
                    Net Profit
                  </span>

                  <span
                    className={
                      Number(period.netProfit) < 0
                        ? "text-pink-400 font-semibold"
                        : "text-emerald-400 font-semibold"
                    }
                  >
                    ₱
                    {period.netProfit?.toLocaleString() || 0}
                  </span>

                </div>

              </div>

            ))}

          </div>

        </div>

        {/* Chart */}
        <div className="bg-[#081028]/70 border border-cyan-500/10 rounded-2xl p-5 backdrop-blur-xl">

          <div className="mb-4">

            <h2 className="text-xl font-bold text-white">
              Revenue Overview
            </h2>

            <p className="text-slate-400 mt-1 text-xs">
              Monthly revenue for the past months
            </p>

          </div>

          <RevenueChart
            data={
              dashboard?.monthlyRevenue || []
            }
          />

        </div>

      </PageWrapper>

    </MainLayout>
  )
}