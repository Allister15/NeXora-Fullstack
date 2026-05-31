import { useEffect, useState } from "react"

import { toast } from "sonner"

import MainLayout from "../layouts/MainLayout"
import PageWrapper from "../components/PageWrapper"

import {
  User,
  Mail,
  Building2,
  CalendarDays,
  Loader2,
} from "lucide-react"

import { getProfile } from "../services/profileService"

export default function Profile() {

  const [profile, setProfile] =
    useState<any>(null)

  const [loading, setLoading] =
    useState(true)

  useEffect(() => {

    async function fetchProfile() {

      try {

        const result =
          await getProfile()

        setProfile(result.data)

        // keep the cached user in sync with the backend
        localStorage.setItem(
          "user",
          JSON.stringify(result.data)
        )

      } catch (err: any) {

        toast.error(
          err.message ||
          "Failed to fetch profile"
        )

      } finally {

        setLoading(false)
      }
    }

    fetchProfile()

  }, [])

  const fields = profile
    ? [
        {
          label: "Owner Name",
          value: profile.ownerName,
          icon: <User size={18} className="text-cyan-600 dark:text-cyan-400" />,
        },
        {
          label: "Email",
          value: profile.email,
          icon: <Mail size={18} className="text-purple-600 dark:text-purple-400" />,
        },
        {
          label: "Business Name",
          value: profile.businessName,
          icon: <Building2 size={18} className="text-emerald-600 dark:text-emerald-400" />,
        },
        {
          label: "Member Since",
          value: profile.createdAt
            ? new Date(profile.createdAt).toLocaleDateString()
            : "—",
          icon: <CalendarDays size={18} className="text-blue-600 dark:text-blue-400" />,
        },
      ]
    : []

  return (

    <MainLayout>

      <PageWrapper>

        {/* Header */}
        <div className="mb-5">

          <div className="bg-white dark:bg-[#081028]/70 backdrop-blur-xl border border-black/10 dark:border-cyan-500/10 rounded-2xl p-5 flex items-center justify-between">

            <div>

              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                Profile
              </h1>

              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                Your account details
              </p>

            </div>

            <div className="w-12 h-12 rounded-full bg-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.7)] flex items-center justify-center">

              <User size={22} className="text-slate-900 dark:text-white" />

            </div>

          </div>

        </div>

        {loading ? (

          <div className="flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 py-20">

            <Loader2 size={18} className="animate-spin" />
            Loading profile...

          </div>

        ) : (

          <div className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 rounded-2xl p-6 backdrop-blur-xl">

            {/* Avatar banner */}
            <div className="flex items-center gap-4 mb-6">

              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#1e3a8a] to-cyan-500 flex items-center justify-center shadow-lg">

                <User size={36} className="text-slate-900 dark:text-white" />

              </div>

              <div>

                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {profile?.ownerName || "User"}
                </h2>

                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  {profile?.businessName || "Nexora Business"}
                </p>

              </div>

            </div>

            {/* Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {fields.map((field) => (

                <div
                  key={field.label}
                  className="bg-slate-100 dark:bg-[#020617]/40 border border-black/10 dark:border-white/10 rounded-2xl p-4 flex items-center gap-4"
                >

                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center">
                    {field.icon}
                  </div>

                  <div>

                    <p className="text-slate-500 dark:text-slate-400 text-xs">
                      {field.label}
                    </p>

                    <p className="text-slate-900 dark:text-white font-medium">
                      {field.value || "—"}
                    </p>

                  </div>

                </div>
              ))}

            </div>

          </div>
        )}

      </PageWrapper>

    </MainLayout>
  )
}
