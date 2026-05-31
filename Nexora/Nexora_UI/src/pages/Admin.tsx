import { useEffect, useState } from "react"

import { toast } from "sonner"

import MainLayout from "../layouts/MainLayout"
import PageWrapper from "../components/PageWrapper"
import UserModerationModal from "../components/admin/UserModerationModal"

import {
  ShieldCheck,
  Search,
  PauseCircle,
  PlayCircle,
  Ban,
  Trash2,
  ShieldAlert,
} from "lucide-react"

import {
  getAdminUsers,
  suspendUser,
  reactivateUser,
  banUser,
  unbanUser,
  deleteUser,
} from "../services/adminService"

type AdminUser = {
  id: string
  email: string
  ownerName: string
  businessName: string
  role: "USER" | "ADMIN"
  suspended: boolean
  banned: boolean
  deleted: boolean
  createdAt: string
}

type ConfirmState = {
  title: string
  message: string
  confirmLabel: string
  action: () => void
} | null

export default function Admin() {

  const [users, setUsers] =
    useState<AdminUser[]>([])

  const [search, setSearch] =
    useState("")

  const [loading, setLoading] =
    useState(true)

  const [confirm, setConfirm] =
    useState<ConfirmState>(null)

  const [modUser, setModUser] =
    useState<AdminUser | null>(null)

  useEffect(() => {

    async function fetchUsers() {

      try {

        const result =
          await getAdminUsers()

        setUsers(result.data || [])

      } catch (err: any) {

        toast.error(
          err.message ||
          "Failed to load users"
        )

      } finally {

        setLoading(false)
      }
    }

    fetchUsers()

  }, [])

  async function runAction(
    id: string,
    fn: (id: string) => Promise<any>,
    successMessage: string
  ) {

    try {

      const result = await fn(id)

      setUsers((prev) =>
        prev.map((user) =>
          user.id === id
            ? result.data
            : user
        )
      )

      toast.success(successMessage)

    } catch (err: any) {

      toast.error(
        err.message ||
        "Action failed"
      )
    }
  }

  const filtered = users.filter((user) => {

    const term = search.toLowerCase()

    return (
      user.businessName?.toLowerCase().includes(term) ||
      user.ownerName?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term)
    )
  })

  return (

    <MainLayout>

      <PageWrapper>

        {/* Header */}
        <div className="mb-5">

          <div className="bg-white dark:bg-[#081028]/70 backdrop-blur-xl border border-black/10 dark:border-cyan-500/10 rounded-2xl p-5 flex items-center justify-between">

            <div>

              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                Admin
              </h1>

              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                Manage users and review suspicious activity
              </p>

            </div>

            <div className="w-12 h-12 rounded-full bg-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.7)] flex items-center justify-center">

              <ShieldCheck size={22} className="text-white" />

            </div>

          </div>

        </div>

        {/* Search */}
        <div className="relative mb-5">

          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="text"
            placeholder="Search by business, owner or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 rounded-2xl pl-11 pr-4 py-3 text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-500 w-full md:w-[340px]"
          />

        </div>

        {/* Table */}
        <div className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 rounded-2xl overflow-x-auto backdrop-blur-xl">

          <table className="w-full min-w-[760px]">

            <thead className="border-b border-black/10 dark:border-cyan-500/10">

              <tr className="text-slate-500 dark:text-slate-400 text-sm">

                <th className="text-left p-4">User</th>
                <th className="text-left p-4">Email</th>
                <th className="text-left p-4">Role</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Joined</th>
                <th className="text-left p-4">Actions</th>

              </tr>

            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    Loading users...
                  </td>
                </tr>

              ) : filtered.length === 0 ? (

                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No users found
                  </td>
                </tr>

              ) : (

                filtered.map((user) => {

                  const isAdminRow = user.role === "ADMIN"

                  return (

                    <tr
                      key={user.id}
                      className="border-b border-black/5 dark:border-white/5 hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                    >

                      {/* User */}
                      <td className="p-4">

                        <div className="font-medium text-slate-900 dark:text-white">
                          {user.businessName}
                        </div>

                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {user.ownerName}
                        </div>

                      </td>

                      {/* Email */}
                      <td className="p-4 text-slate-600 dark:text-slate-300 text-sm">
                        {user.email}
                      </td>

                      {/* Role */}
                      <td className="p-4">

                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                          isAdminRow
                            ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20"
                            : "bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20"
                        }`}>
                          {user.role}
                        </span>

                      </td>

                      {/* Status */}
                      <td className="p-4">

                        <div className="flex flex-wrap gap-1.5">

                          {user.banned && (
                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                              Banned
                            </span>
                          )}

                          {user.suspended && (
                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20">
                              Suspended
                            </span>
                          )}

                          {user.deleted && (
                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-500/10 text-slate-600 dark:text-slate-300 border border-slate-500/20">
                              Deleted
                            </span>
                          )}

                          {!user.banned && !user.suspended && !user.deleted && (
                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                              Active
                            </span>
                          )}

                        </div>

                      </td>

                      {/* Joined */}
                      <td className="p-4 text-slate-500 dark:text-slate-400 text-sm">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      {/* Actions */}
                      <td className="p-4">

                        <div className="flex items-center gap-2">

                          {/* Suspend / Reactivate */}
                          {user.suspended ? (
                            <button
                              title="Reactivate"
                              onClick={() =>
                                runAction(user.id, reactivateUser, "User reactivated")
                              }
                              className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center hover:bg-emerald-500/20 transition-all"
                            >
                              <PlayCircle size={16} className="text-emerald-500" />
                            </button>
                          ) : (
                            <button
                              title={isAdminRow ? "Protected admin account" : "Suspend"}
                              disabled={isAdminRow}
                              onClick={() =>
                                runAction(user.id, suspendUser, "User suspended")
                              }
                              className="w-9 h-9 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center hover:bg-orange-500/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              <PauseCircle size={16} className="text-orange-500" />
                            </button>
                          )}

                          {/* Ban / Unban */}
                          {user.banned ? (
                            <button
                              title="Unban"
                              onClick={() =>
                                runAction(user.id, unbanUser, "User unbanned")
                              }
                              className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center hover:bg-emerald-500/20 transition-all"
                            >
                              <ShieldCheck size={16} className="text-emerald-500" />
                            </button>
                          ) : (
                            <button
                              title={isAdminRow ? "Protected admin account" : "Ban"}
                              disabled={isAdminRow}
                              onClick={() =>
                                setConfirm({
                                  title: "Ban user",
                                  message: `Ban ${user.businessName} (${user.email})? They will be unable to sign in until unbanned.`,
                                  confirmLabel: "Ban",
                                  action: () =>
                                    runAction(user.id, banUser, "User banned"),
                                })
                              }
                              className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center hover:bg-red-500/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              <Ban size={16} className="text-red-500" />
                            </button>
                          )}

                          {/* Moderation */}
                          <button
                            title="Review activity"
                            onClick={() => setModUser(user)}
                            className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center hover:bg-cyan-500/20 transition-all"
                          >
                            <ShieldAlert size={16} className="text-cyan-500" />
                          </button>

                          {/* Delete (soft) */}
                          <button
                            title={
                              isAdminRow
                                ? "Protected admin account"
                                : user.deleted
                                ? "Already deleted"
                                : "Delete"
                            }
                            disabled={isAdminRow || user.deleted}
                            onClick={() =>
                              setConfirm({
                                title: "Delete user",
                                message: `Soft-delete ${user.businessName} (${user.email})? Their data is retained but the account is deactivated.`,
                                confirmLabel: "Delete",
                                action: () =>
                                  runAction(user.id, deleteUser, "User deleted"),
                              })
                            }
                            className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center hover:bg-red-500/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <Trash2 size={16} className="text-red-500" />
                          </button>

                        </div>

                      </td>

                    </tr>
                  )
                })

              )}

            </tbody>

          </table>

        </div>

      </PageWrapper>

      {/* Moderation modal */}
      <UserModerationModal
        user={modUser}
        onClose={() => setModUser(null)}
      />

      {/* Confirm modal */}
      {confirm && (

        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-[60] p-4">

          <div className="w-full max-w-[420px] bg-white dark:bg-[#081028]/95 border border-black/10 dark:border-red-500/20 rounded-3xl p-6 backdrop-blur-2xl shadow-[0_0_40px_rgba(239,68,68,0.15)]">

            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              {confirm.title}
            </h2>

            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
              {confirm.message}
            </p>

            <div className="flex gap-3">

              <button
                onClick={() => {
                  confirm.action()
                  setConfirm(null)
                }}
                className="flex-1 bg-red-500 hover:bg-red-400 transition-all rounded-2xl py-3 font-medium text-white"
              >
                {confirm.confirmLabel}
              </button>

              <button
                onClick={() => setConfirm(null)}
                className="flex-1 bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/10 transition-all rounded-2xl py-3 font-medium text-slate-900 dark:text-white"
              >
                Cancel
              </button>

            </div>

          </div>

        </div>
      )}

    </MainLayout>
  )
}
