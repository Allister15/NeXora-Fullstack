import { useEffect, useRef, useState } from "react"

import {
  Calculator,
  X,
  Loader2,
  TrendingUp,
  Percent,
} from "lucide-react"

import { toast } from "sonner"

import {
  calculateMargin,
  simulateProfit,
} from "../services/toolsService"

type Tab = "profit" | "margin"

type MarginResult = {
  cost: number
  margin: number
  suggestedSellingPrice: number
}

type ProfitResult = {
  revenue: number
  totalCost: number
  netProfit: number
  marginPercent: number
}

export default function FloatingTools() {

  const [open, setOpen] =
    useState(false)

  const panelRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Close the panel when clicking/tapping anywhere outside it (but not on the
  // toggle button, which handles its own open/close).
  useEffect(() => {
    if (!open) return

    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node
      if (panelRef.current?.contains(target)) return
      if (buttonRef.current?.contains(target)) return
      setOpen(false)
    }

    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  // Only one floating panel may be open at a time. Opening this one broadcasts an
  // event; the AI panel listens for the same event and closes itself (and vice versa),
  // so the two windows can never overlap.
  useEffect(() => {
    function onOtherPanelOpen(e: Event) {
      if ((e as CustomEvent).detail !== "tools") {
        setOpen(false)
      }
    }
    window.addEventListener("nexora:floating-panel", onOtherPanelOpen)
    return () => window.removeEventListener("nexora:floating-panel", onOtherPanelOpen)
  }, [])

  function togglePanel() {
    setOpen((prev) => {
      const next = !prev
      if (next) {
        window.dispatchEvent(
          new CustomEvent("nexora:floating-panel", { detail: "tools" })
        )
      }
      return next
    })
  }

  const [tab, setTab] =
    useState<Tab>("profit")

  const [loading, setLoading] =
    useState(false)

  // Profit simulator inputs
  const [productCost, setProductCost] =
    useState("")

  const [sellingPrice, setSellingPrice] =
    useState("")

  const [unitsSold, setUnitsSold] =
    useState("")

  const [fixedExpenses, setFixedExpenses] =
    useState("")

  const [profitResult, setProfitResult] =
    useState<ProfitResult | null>(null)

  // Margin calculator inputs
  const [marginCost, setMarginCost] =
    useState("")

  const [marginPercent, setMarginPercent] =
    useState("")

  const [marginResult, setMarginResult] =
    useState<MarginResult | null>(null)

  async function handleSimulateProfit() {

    const cost = Number(productCost)
    const price = Number(sellingPrice)
    const units = Number(unitsSold)
    const expenses = Number(fixedExpenses)

    if (
      productCost === "" ||
      sellingPrice === "" ||
      unitsSold === "" ||
      fixedExpenses === ""
    ) {

      toast.error("Please fill in all fields")
      return
    }

    if (
      cost < 0 ||
      price < 0 ||
      units < 0 ||
      expenses < 0
    ) {

      toast.error("Values cannot be negative")
      return
    }

    if (!Number.isInteger(units)) {

      toast.error("Units sold must be a whole number")
      return
    }

    setLoading(true)

    try {

      const result =
        await simulateProfit({
          productCost: cost,
          sellingPrice: price,
          unitsSold: units,
          fixedExpenses: expenses,
        })

      setProfitResult(result.data)

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to simulate profit"
      )
    }

    setLoading(false)
  }

  async function handleCalculateMargin() {

    const cost = Number(marginCost)
    const percent = Number(marginPercent)

    if (
      marginCost === "" ||
      marginPercent === ""
    ) {

      toast.error("Please fill in all fields")
      return
    }

    if (cost <= 0) {

      toast.error("Cost must be greater than 0")
      return
    }

    if (percent < 0 || percent >= 100) {

      toast.error("Margin must be between 0 and 99.99%")
      return
    }

    setLoading(true)

    try {

      const result =
        await calculateMargin({
          cost,
          // backend expects margin as a fraction (0.0 - 0.9999)
          margin: percent / 100,
        })

      setMarginResult(result.data)

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to calculate margin"
      )
    }

    setLoading(false)
  }

  function peso(value: number | undefined) {

    if (value === undefined || value === null) {

      return "0"
    }

    return Number(value).toLocaleString()
  }

  return (

    <>

      {/* Tools Window */}
      {open && (

        <div
          ref={panelRef}
          className="fixed bottom-24 left-3 right-3 sm:left-auto sm:right-24 z-[9998] w-auto sm:w-[360px] max-h-[70vh] sm:max-h-[560px] rounded-3xl overflow-hidden border border-emerald-500/20 bg-white dark:bg-[#081028]/90 backdrop-blur-2xl shadow-[0_0_40px_rgba(16,185,129,0.25)] flex flex-col animate-in fade-in slide-in-from-bottom-5 duration-300"
        >

          {/* Header */}
          <div className="flex items-center gap-3 p-4 border-b border-black/10 dark:border-emerald-500/10">

            <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.7)]">

              <Calculator
                size={20}
                className="text-white"
              />

            </div>

            <div>

              <h2 className="font-semibold text-black dark:text-white">
                Business Tools
              </h2>

              <p className="text-xs text-slate-400">
                Profit & Price Calculator
              </p>

            </div>

          </div>

          {/* Tabs */}
          <div className="flex gap-2 p-3 border-b border-black/10 dark:border-emerald-500/10">

            <button
              onClick={() => setTab("profit")}
              className={`
                flex-1 flex items-center justify-center gap-2
                rounded-2xl py-2 text-sm font-medium transition-all
                ${tab === "profit"
                  ? "bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)]"
                  : "bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10"
                }
              `}
            >

              <TrendingUp size={16} />
              Profit

            </button>

            <button
              onClick={() => setTab("margin")}
              className={`
                flex-1 flex items-center justify-center gap-2
                rounded-2xl py-2 text-sm font-medium transition-all
                ${tab === "margin"
                  ? "bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)]"
                  : "bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10"
                }
              `}
            >

              <Percent size={16} />
              Selling Price

            </button>

          </div>

          {/* Body */}
          <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">

            {tab === "profit" ? (

              <>

                <input
                  type="number"
                  placeholder="Product Cost"
                  value={productCost}
                  onChange={(e) =>
                    setProductCost(e.target.value)
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-black dark:text-white placeholder:text-slate-500"
                />

                <input
                  type="number"
                  placeholder="Selling Price"
                  value={sellingPrice}
                  onChange={(e) =>
                    setSellingPrice(e.target.value)
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-black dark:text-white placeholder:text-slate-500"
                />

                <input
                  type="number"
                  placeholder="Units Sold"
                  value={unitsSold}
                  onChange={(e) =>
                    setUnitsSold(e.target.value)
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-black dark:text-white placeholder:text-slate-500"
                />

                <input
                  type="number"
                  placeholder="Fixed Expenses"
                  value={fixedExpenses}
                  onChange={(e) =>
                    setFixedExpenses(e.target.value)
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-black dark:text-white placeholder:text-slate-500"
                />

                <button
                  onClick={handleSimulateProfit}
                  disabled={loading}
                  className="bg-emerald-500 hover:bg-emerald-400 transition-all rounded-2xl py-3 text-sm font-medium text-white shadow-[0_0_20px_rgba(16,185,129,0.5)] disabled:opacity-50 flex items-center justify-center gap-2"
                >

                  {loading && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  Simulate Profit

                </button>

                {profitResult && (

                  <div className="mt-1 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex flex-col gap-2 text-sm">

                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Revenue</span>
                      <span className="font-semibold text-black dark:text-white">₱{peso(profitResult.revenue)}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Total Cost</span>
                      <span className="font-semibold text-black dark:text-white">₱{peso(profitResult.totalCost)}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Net Profit</span>
                      <span className={
                        Number(profitResult.netProfit) < 0
                          ? "font-semibold text-pink-400"
                          : "font-semibold text-emerald-400"
                      }>
                        ₱{peso(profitResult.netProfit)}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Margin</span>
                      <span className="font-semibold text-emerald-400">{peso(profitResult.marginPercent)}%</span>
                    </div>

                  </div>
                )}

              </>

            ) : (

              <>

                <input
                  type="number"
                  placeholder="Cost"
                  value={marginCost}
                  onChange={(e) =>
                    setMarginCost(e.target.value)
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-black dark:text-white placeholder:text-slate-500"
                />

                <input
                  type="number"
                  placeholder="Desired Margin (%)"
                  value={marginPercent}
                  onChange={(e) =>
                    setMarginPercent(e.target.value)
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-black dark:text-white placeholder:text-slate-500"
                />

                <button
                  onClick={handleCalculateMargin}
                  disabled={loading}
                  className="bg-emerald-500 hover:bg-emerald-400 transition-all rounded-2xl py-3 text-sm font-medium text-white shadow-[0_0_20px_rgba(16,185,129,0.5)] disabled:opacity-50 flex items-center justify-center gap-2"
                >

                  {loading && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  Calculate Price

                </button>

                {marginResult && (

                  <div className="mt-1 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex flex-col gap-2 text-sm">

                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Cost</span>
                      <span className="font-semibold text-black dark:text-white">₱{peso(marginResult.cost)}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Margin</span>
                      <span className="font-semibold text-emerald-400">{peso(Number(marginResult.margin) * 100)}%</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Selling Price</span>
                      <span className="font-semibold text-emerald-400">₱{peso(marginResult.suggestedSellingPrice)}</span>
                    </div>

                  </div>
                )}

              </>
            )}

          </div>

        </div>
      )}

      {/* Floating Button (left of the AI button) */}
      <button
        ref={buttonRef}
        onClick={togglePanel}
        className={`
          fixed bottom-6 right-24 z-[9999]
          w-14 h-14 rounded-full
          flex items-center justify-center
          transition-all duration-300

          ${open
            ? "bg-red-500 hover:bg-red-400 shadow-[0_0_35px_rgba(239,68,68,0.7)]"
            : "bg-emerald-500 hover:bg-emerald-400 shadow-[0_0_35px_rgba(16,185,129,0.8)] hover:scale-110"
          }
        `}
      >

        {open ? (
          <X size={22} className="text-white" />
        ) : (
          <Calculator size={22} className="text-white" />
        )}

      </button>

    </>
  )
}
