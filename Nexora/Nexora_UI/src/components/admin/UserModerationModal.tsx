import { useEffect, useState } from "react"

import {
  X,
  ShieldAlert,
  ScanSearch,
  Loader2,
  CheckCircle2,
} from "lucide-react"

import { toast } from "sonner"

import {
  scanUser,
  getUserActivityLogs,
} from "../../services/adminService"

type AdminUser = {
  id: string
  businessName: string
  ownerName: string
  email: string
}

type SuspicionResult = {
  flagged: boolean
  severity: "LOW" | "MEDIUM" | "HIGH" | null
  reason: string | null
}

type ActivityLog = {
  id: string
  userId: string
  reason: string
  severity: "LOW" | "MEDIUM" | "HIGH"
  createdAt: string
}

type Props = {
  user: AdminUser | null
  onClose: () => void
}

function severityClasses(
  severity: string | null
) {

  switch (severity) {

    case "HIGH":
      return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20"

    case "MEDIUM":
      return "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20"

    case "LOW":
      return "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20"

    default:
      return "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20"
  }
}

export default function UserModerationModal({
  user,
  onClose,
}: Props) {

  const [logs, setLogs] =
    useState<ActivityLog[]>([])

  const [scanResults, setScanResults] =
    useState<SuspicionResult[] | null>(null)

  const [loadingLogs, setLoadingLogs] =
    useState(false)

  const [scanning, setScanning] =
    useState(false)

  useEffect(() => {

    if (!user) return

    setScanResults(null)

    async function loadLogs() {

      setLoadingLogs(true)

      try {

        const result =
          await getUserActivityLogs(user!.id)

        setLogs(result.data || [])

      } catch (err: any) {

        toast.error(
          err.message ||
          "Failed to load activity logs"
        )

      } finally {

        setLoadingLogs(false)
      }
    }

    loadLogs()

  }, [user])

  async function handleScan() {

    if (!user) return

    setScanning(true)

    try {

      const result =
        await scanUser(user.id)

      setScanResults(result.data || [])

      // A scan may persist new flags — refresh the log list.
      const refreshed =
        await getUserActivityLogs(user.id)

      setLogs(refreshed.data || [])

      toast.success("Scan complete")

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to scan user"
      )

    } finally {

      setScanning(false)
    }
  }

  if (!user) return null

  const flagged =
    scanResults?.filter((r) => r.flagged) || []

  return (

    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">

      <div className="w-full max-w-[560px] max-h-[85vh] overflow-y-auto bg-white dark:bg-[#081028]/95 border border-black/10 dark:border-cyan-500/10 rounded-3xl p-6 backdrop-blur-2xl shadow-[0_0_40px_rgba(6,182,212,0.15)]">

        {/* Header */}
        <div className="flex items-start justify-between mb-5">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center">

              <ShieldAlert
                size={20}
                className="text-cyan-600 dark:text-cyan-400"
              />

            </div>

            <div>

              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Moderation
              </h2>

              <p className="text-slate-500 dark:text-slate-400 text-xs">
                {user.businessName} · {user.email}
              </p>

            </div>

          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-all"
          >
            <X size={16} />
          </button>

        </div>

        {/* Scan action */}
        <button
          onClick={handleScan}
          disabled={scanning}
          className="w-full bg-cyan-500 hover:bg-cyan-400 transition-all rounded-2xl py-3 text-sm font-medium text-white shadow-[0_0_20px_rgba(6,182,212,0.4)] disabled:opacity-50 flex items-center justify-center gap-2 mb-5"
        >

          {scanning ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <ScanSearch size={16} />
          )}

          Run Suspicious-Activity Scan

        </button>

        {/* Scan results */}
        {scanResults && (

          <div className="mb-6">

            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
              Scan Result
            </h3>

            {flagged.length === 0 ? (

              <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">

                <CheckCircle2 size={16} />
                No suspicious patterns detected

              </div>

            ) : (

              <div className="flex flex-col gap-2">

                {flagged.map((result, index) => (

                  <div
                    key={index}
                    className="rounded-2xl border border-black/10 dark:border-white/10 bg-slate-100 dark:bg-white/5 px-4 py-3"
                  >

                    <div className="flex items-center justify-between mb-1">

                      <span className="text-sm font-medium text-slate-900 dark:text-white">
                        Flagged
                      </span>

                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${severityClasses(result.severity)}`}>
                        {result.severity}
                      </span>

                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {result.reason}
                    </p>

                  </div>
                ))}

              </div>
            )}

          </div>
        )}

        {/* Activity log history */}
        <div>

          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
            Activity History
          </h3>

          {loadingLogs ? (

            <div className="flex items-center gap-2 text-slate-500 text-sm py-6 justify-center">
              <Loader2 size={16} className="animate-spin" />
              Loading...
            </div>

          ) : logs.length === 0 ? (

            <p className="text-slate-500 dark:text-slate-400 text-sm py-4 text-center">
              No recorded activity
            </p>

          ) : (

            <div className="flex flex-col gap-2">

              {logs.map((log) => (

                <div
                  key={log.id}
                  className="rounded-2xl border border-black/10 dark:border-white/10 bg-slate-100 dark:bg-white/5 px-4 py-3"
                >

                  <div className="flex items-center justify-between mb-1">

                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${severityClasses(log.severity)}`}>
                      {log.severity}
                    </span>

                    <span className="text-xs text-slate-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>

                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-200">
                    {log.reason}
                  </p>

                </div>
              ))}

            </div>
          )}

        </div>

      </div>

    </div>
  )
}
