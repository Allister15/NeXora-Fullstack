import { useEffect, useState } from "react"

import { toast } from "sonner"

import MainLayout from "../layouts/MainLayout"
import PageWrapper from "../components/PageWrapper"

import {
  Bell,
  Check,
} from "lucide-react"

import {
  getNotifications,
  markNotificationAsRead,
} from "../services/notificationService"

export default function Notifications() {

  const [notifications, setNotifications] =
    useState<any[]>([])

  async function fetchNotifications() {

    try {

      const result =
        await getNotifications()

      setNotifications(result.data)

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to fetch notifications"
      )
    }
  }

  useEffect(() => {

    fetchNotifications()

  }, [])

  async function handleMarkAsRead(
    id: string
  ) {

    try {

      await markNotificationAsRead(id)

      const updated =
        notifications.map(
          (notification: any) =>

            notification.id === id
              ? {
                  ...notification,
                  read: true,
                }
              : notification
        )

      setNotifications(updated)

      toast.success(
        "Notification marked as read"
      )

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to update notification"
      )
    }
  }

  return (

    <MainLayout>

      <PageWrapper>

        {/* Header */}
        <div className="mb-5">

          <div className="bg-[#081028]/70 backdrop-blur-xl border border-cyan-500/10 rounded-2xl p-5 flex items-center justify-between">

            <div>

              <h1 className="text-3xl font-bold text-white">

                Notifications

              </h1>

              <p className="text-slate-400 text-sm mt-1">

                Stay updated with system activity

              </p>

            </div>

            <div className="w-12 h-12 rounded-full bg-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.7)] flex items-center justify-center">

              <Bell
                size={22}
                className="text-white"
              />

            </div>

          </div>

        </div>

        {/* Notification List */}
        <div className="flex flex-col gap-4">

          {notifications.length === 0 && (

            <div className="bg-[#081028]/70 border border-cyan-500/10 rounded-2xl p-6 text-center text-slate-400">

              No notifications yet

            </div>
          )}

          {notifications.map(
            (notification: any) => (

              <div
                key={notification.id}
                className={`
                  rounded-2xl
                  border
                  backdrop-blur-xl
                  p-5
                  transition-all

                  ${
                    notification.read
                      ? "bg-[#081028]/50 border-white/5"
                      : "bg-cyan-500/5 border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.08)]"
                  }
                `}
              >

                <div className="flex justify-between items-start gap-5">

                  <div>

                    <div className="flex items-center gap-3 mb-2">

                      <span
                        className={`
                          px-3 py-1 rounded-full text-xs font-medium

                          ${
                            notification.type === "LOW_STOCK"
                              ? "bg-red-500/10 text-red-400 border border-red-500/20"
                              : "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                          }
                        `}
                      >

                        {notification.type}

                      </span>

                      {!notification.read && (

                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />

                      )}

                    </div>

                    <h2 className="text-lg font-bold text-white">

                      {notification.title}

                    </h2>

                    <p className="text-slate-400 mt-1">

                      {notification.message}

                    </p>

                    <p className="text-xs text-slate-500 mt-3">

                      {new Date(
                        notification.createdAt
                      ).toLocaleString()}

                    </p>

                  </div>

                  {!notification.read && (

                    <button
                      onClick={() =>
                        handleMarkAsRead(
                          notification.id
                        )
                      }
                      className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 transition-all rounded-xl px-4 py-2 text-sm font-medium shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                    >

                      <Check size={16} />

                      Mark Read

                    </button>
                  )}

                </div>

              </div>
            )
          )}

        </div>

      </PageWrapper>

    </MainLayout>
  )
}