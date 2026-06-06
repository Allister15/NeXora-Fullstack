import {
  Medal,
  Pencil,
  Trash2,
  User as UserIcon,
} from "lucide-react"

import type { Award, Camper } from "../../services/campersService"

type Props = {
  camper: Camper
  onToggleAward: (camper: Camper, award: Award) => void
  onEdit: (camper: Camper) => void
  onDelete: (camper: Camper) => void
}

// MIP = bronze, MDP = silver, MVP = gold. Single source of truth so the medal
// row next to the camper's name and the toggle buttons render identical colors.
const AWARD_META: Record<
  Exclude<Award, "NONE">,
  { label: string; full: string; color: string; ring: string }
> = {
  MIP: {
    label: "MIP",
    full: "Most Improved (per level)",
    color: "text-amber-700 dark:text-amber-600",
    ring: "border-amber-700/40 bg-amber-700/10",
  },
  MDP: {
    label: "MDP",
    full: "Most Dedicated",
    color: "text-slate-400 dark:text-slate-300",
    ring: "border-slate-400/40 bg-slate-400/10",
  },
  MVP: {
    label: "MVP",
    full: "Most Valuable",
    color: "text-yellow-500 dark:text-yellow-400",
    ring: "border-yellow-400/40 bg-yellow-400/10",
  },
}

// Always render in this order so a camper holding {MVP, MIP} shows
// Bronze → Silver → Gold left-to-right, consistent across all rows.
const MEDAL_ORDER: Array<Exclude<Award, "NONE">> = ["MIP", "MDP", "MVP"]

export default function CamperRowCard({
  camper,
  onToggleAward,
  onEdit,
  onDelete,
}: Props) {

  const earnedMedals = MEDAL_ORDER.filter((a) =>
    camper.awards.includes(a)
  )

  return (
    <div
      className="
        bg-white dark:bg-[#081028]/70
        border border-black/10 dark:border-cyan-500/10
        rounded-2xl p-4 backdrop-blur-xl
        flex flex-col xl:flex-row xl:items-center gap-4
        hover:bg-black/5 dark:hover:bg-white/5
        transition-all
        w-full min-w-0 overflow-hidden
      "
    >

      {/* Left — picture + name + earned medals */}
      <div className="flex items-start gap-4 xl:w-72 shrink-0 min-w-0">

        <div className="w-14 h-14 min-w-[3.5rem] rounded-2xl overflow-hidden bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center shrink-0">
          {camper.pictureUrl ? (
            <img
              src={camper.pictureUrl}
              alt={camper.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <UserIcon size={22} className="text-cyan-600 dark:text-cyan-400" />
          )}
        </div>

        <div className="min-w-0 flex-1">

          <div className="flex items-center flex-wrap gap-1.5">

            <h3
              className="
                text-base sm:text-lg font-semibold
                text-slate-900 dark:text-white
                break-words [overflow-wrap:anywhere]
                min-w-0
              "
            >
              {camper.name}
            </h3>

            {/* Stacked medals — render each earned award as its own pill. */}
            {earnedMedals.length > 0 && (
              <span className="flex items-center gap-1 flex-wrap">
                {earnedMedals.map((award) => {
                  const meta = AWARD_META[award]
                  return (
                    <span
                      key={award}
                      title={meta.full}
                      className={`
                        inline-flex items-center justify-center
                        w-6 h-6 rounded-full border ${meta.ring}
                      `}
                    >
                      <Medal size={14} className={meta.color} />
                    </span>
                  )
                })}
              </span>
            )}

          </div>

          <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5 break-words">
            Age {camper.age} · {camper.skillLevel.toLowerCase()}
          </p>

        </div>

      </div>

      {/* Middle — details (wraps cleanly; never overflows) */}
      <div className="flex flex-wrap gap-x-6 gap-y-2 flex-1 text-sm min-w-0">
        <DetailCell label="Sando Size" value={camper.sandoSize} />
        <DetailCell label="Sando Color" value={camper.sandoColor} />
      </div>

      {/* Right — multi-select award toggles + edit/delete */}
      <div className="flex flex-wrap items-center gap-2 xl:justify-end min-w-0">

        {MEDAL_ORDER.map((award) => {

          const meta = AWARD_META[award]
          const active = camper.awards.includes(award)

          return (
            <button
              key={award}
              type="button"
              onClick={() => onToggleAward(camper, award)}
              title={`${meta.full} — click to ${active ? "remove" : "award"}`}
              aria-pressed={active}
              className={`
                flex items-center gap-1.5 min-h-11 px-3 py-2 rounded-xl
                text-xs font-semibold border transition-all
                ${active
                  ? `${meta.ring} ${meta.color} shadow-[0_0_15px_rgba(255,255,255,0.05)]`
                  : "border-black/10 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/5"
                }
              `}
            >
              <Medal size={14} className={active ? meta.color : ""} />
              {meta.label}
            </button>
          )
        })}

        <div className="flex items-center gap-1 sm:ml-2">

          <button
            type="button"
            onClick={() => onEdit(camper)}
            aria-label="Edit camper"
            className="w-11 h-11 rounded-xl border border-black/10 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-center transition-all"
          >
            <Pencil size={16} />
          </button>

          <button
            type="button"
            onClick={() => onDelete(camper)}
            aria-label="Delete camper"
            className="w-11 h-11 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-all"
          >
            <Trash2 size={16} />
          </button>

        </div>

      </div>

    </div>
  )
}

function DetailCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col min-w-0 max-w-full">
      <span className="text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wide">
        {label}
      </span>
      <span className="text-slate-900 dark:text-white font-medium break-words [overflow-wrap:anywhere]">
        {value}
      </span>
    </div>
  )
}
