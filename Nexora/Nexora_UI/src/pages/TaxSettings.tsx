import { useEffect, useState } from "react"

import { toast } from "sonner"

import { Landmark, Save } from "lucide-react"

import MainLayout from "../layouts/MainLayout"

import {
  getTaxProfile,
  updateTaxProfile,
  type EntityType,
  type TaxRegime,
} from "../services/taxService"

const ENTITY_TYPES: { value: EntityType; label: string; hint: string }[] = [
  { value: "INDIVIDUAL", label: "Individual / Sole Proprietor", hint: "8% flat or graduated income tax." },
  { value: "CORPORATION", label: "Corporation", hint: "RCIT 20% / 25% with the 2% MCIT floor." },
  { value: "BMBE", label: "BMBE", hint: "0% income tax, still 3% percentage tax." },
]

// Which regimes make sense per entity type.
const REGIMES_BY_ENTITY: Record<EntityType, { value: TaxRegime; label: string; hint: string }[]> = {
  INDIVIDUAL: [
    { value: "VAT_12", label: "VAT-registered (12%)", hint: "12% VAT recognized per invoice." },
    { value: "PERCENTAGE_3", label: "Non-VAT (3% percentage tax)", hint: "3% OPT on gross sales." },
    { value: "FLAT_8", label: "8% Flat tax", hint: "8% on gross sales over ₱250,000; no percentage tax." },
    { value: "GRADUATED_OSD", label: "Graduated (OSD 40%)", hint: "Taxable income = gross sales × 60%." },
    { value: "GRADUATED_ITEMIZED", label: "Graduated (Itemized)", hint: "Taxable income = revenue − expenses." },
  ],
  CORPORATION: [
    { value: "VAT_12", label: "VAT-registered (12%)", hint: "12% VAT recognized per invoice." },
    { value: "PERCENTAGE_3", label: "Non-VAT (3% percentage tax)", hint: "3% OPT on gross sales." },
  ],
  BMBE: [
    { value: "PERCENTAGE_3", label: "3% percentage tax", hint: "BMBE is exempt from income tax." },
  ],
}

export default function TaxSettings() {

  const [entityType, setEntityType] = useState<EntityType>("INDIVIDUAL")
  const [taxRegime, setTaxRegime] = useState<TaxRegime>("PERCENTAGE_3")
  const [vatRegistered, setVatRegistered] = useState(false)
  const [assetValue, setAssetValue] = useState("0")
  const [configured, setConfigured] = useState(false)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getTaxProfile()
      .then((p) => {
        setEntityType(p.entityType)
        setTaxRegime(p.taxRegime)
        setVatRegistered(p.vatRegistered)
        setAssetValue(String(p.assetValue ?? 0))
        setConfigured(p.configured)
      })
      .catch((e) => toast.error(e.message || "Failed to load tax profile"))
      .finally(() => setLoading(false))
  }, [])

  // Keep the regime valid whenever the entity type changes.
  function handleEntityChange(value: EntityType) {
    setEntityType(value)
    const allowed = REGIMES_BY_ENTITY[value]
    if (!allowed.some((r) => r.value === taxRegime)) {
      setTaxRegime(allowed[0].value)
    }
    if (value === "BMBE") setVatRegistered(false)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await updateTaxProfile({
        entityType,
        taxRegime,
        vatRegistered,
        assetValue: parseFloat(assetValue) || 0,
      })
      setConfigured(true)
      toast.success("Tax profile saved")
    } catch (err: any) {
      toast.error(err.message || "Failed to save tax profile")
    } finally {
      setSaving(false)
    }
  }

  const regimeOptions = REGIMES_BY_ENTITY[entityType]
  const activeRegimeHint = regimeOptions.find((r) => r.value === taxRegime)?.hint
  const showCorporateFields = entityType === "CORPORATION"

  // [color-scheme] makes the native dropdown popup follow the theme (dark popup + light
  // text in dark mode) so the options aren't rendered white-on-white.
  const fieldClass =
    "w-full min-h-12 px-4 py-3 rounded-2xl bg-[#f4f6f8] dark:bg-[#0f172a] text-slate-900 dark:text-white border border-black/10 dark:border-white/10 outline-none focus:ring-2 focus:ring-cyan-500 transition-all text-base [color-scheme:light] dark:[color-scheme:dark]"

  // Explicit option colors as a cross-browser fallback for the native popup.
  const optionClass = "bg-white text-slate-900 dark:bg-[#0f172a] dark:text-white"

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(6,182,212,0.35)]">
            <Landmark size={24} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1e3a8a] dark:text-white">
              Tax Profile
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Configure how Nexora computes BIR taxes on your sales.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/5 p-6 h-72 animate-pulse" />
        ) : (
          <form
            onSubmit={handleSave}
            className="rounded-3xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/5 backdrop-blur-xl p-6 sm:p-8 shadow-sm space-y-6"
          >
            {!configured && (
              <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-700 dark:text-cyan-300">
                You haven't set up taxes yet. These defaults are a starting point — adjust and save.
              </div>
            )}

            {/* Entity type */}
            <div>
              <label className="block mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                Business / Taxpayer Type
              </label>
              <div className="grid sm:grid-cols-3 gap-3">
                {ENTITY_TYPES.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleEntityChange(opt.value)}
                    className={`text-left rounded-2xl border px-4 py-3 transition-all min-h-11 ${
                      entityType === opt.value
                        ? "border-cyan-500 bg-cyan-500/10 ring-2 ring-cyan-500/30"
                        : "border-black/10 dark:border-white/10 hover:border-cyan-400/50"
                    }`}
                  >
                    <span className="block font-semibold text-sm text-[#1e3a8a] dark:text-white">
                      {opt.label}
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {opt.hint}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tax regime */}
            <div>
              <label className="block mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                Tax Regime
              </label>
              <select
                value={taxRegime}
                onChange={(e) => setTaxRegime(e.target.value as TaxRegime)}
                className={fieldClass}
              >
                {regimeOptions.map((r) => (
                  <option key={r.value} value={r.value} className={optionClass}>
                    {r.label}
                  </option>
                ))}
              </select>
              {activeRegimeHint && (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {activeRegimeHint}
                </p>
              )}
            </div>

            {/* Corporation-only fields */}
            {showCorporateFields && (
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                    Total Assets (₱)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={assetValue}
                    onChange={(e) => setAssetValue(e.target.value)}
                    className={fieldClass}
                  />
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Decides the 20% vs. 25% corporate rate (≤ ₱100M assets & ≤ ₱5M net income → 20%).
                  </p>
                </div>

                <div className="flex items-center">
                  <label className="flex items-center gap-3 cursor-pointer select-none mt-6">
                    <input
                      type="checkbox"
                      checked={vatRegistered}
                      onChange={(e) => setVatRegistered(e.target.checked)}
                      className="w-5 h-5 accent-cyan-500"
                    />
                    <span className="text-sm text-slate-700 dark:text-slate-200">
                      VAT-registered
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Save */}
            <button
              type="submit"
              disabled={saving}
              className="w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-2xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 transition-all text-white font-bold text-base shadow-[0_0_25px_rgba(6,182,212,0.4)]"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Tax Profile"}
            </button>
          </form>
        )}
      </div>
    </MainLayout>
  )
}
