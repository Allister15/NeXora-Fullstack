import { useEffect, useState } from "react"

import MainLayout from "../layouts/MainLayout"

import {
  getNotifications,
  markNotificationAsRead,
} from "../services/notificationService"

type Notification = {
  id: string
  type: string
  title: string
  message: string
  read: boolean
  createdAt: string
}

export default function Notifications() {

  const [notifications,
    setNotifications] =
    useState<Notification[]>([])

  const [loading,
    setLoading] =
    useState(true)

  useEffect(() => {

    async function loadNotifications() {

      try {

        const result =
          await getNotifications()

        setNotifications(
          result.data || []
        )

      } catch (error) {

        console.error(error)

      } finally {

        setLoading(false)
      }
    }

    loadNotifications()

  }, [])

  async function handleRead(
    id: string
  ) {

    try {

      await markNotificationAsRead(
        id
      )

      setNotifications(
        notifications.map(
          (notification) =>
            notification.id === id
              ? {
                  ...notification,
                  read: true,
                }
              : notification
        )
      )

    } catch (error) {

      console.error(error)
    }
  }

  return (

    <MainLayout>

      <div className="space-y-4">

        <h1 className="text-3xl font-bold">

          Notifications

        </h1>

        {loading && (

          <p className="text-slate-400">

            Loading notifications...

          </p>

        )}

        {!loading &&
          notifications.length === 0 && (

          <p className="text-slate-400">

            No notifications found

          </p>

        )}

        {notifications.map(
          (notification) => (

            <div
              key={notification.id}

              onClick={() => {

                if (!notification.read) {

                  handleRead(
                    notification.id
                  )
                }
              }}

              className={`
                p-4
                rounded-2xl
                border
                cursor-pointer
                transition-all

                ${
                  notification.read
                    ? "bg-white dark:bg-[#0f172a] border-black/10 dark:border-white/10"
                    : "bg-cyan-500/10 border-cyan-500/30 hover:bg-cyan-500/20"
                }
              `}
            >

              <h2 className="font-semibold text-lg">

                {notification.title}

              </h2>

              <p className="text-slate-400 mt-1">

                {notification.message}

              </p>

              <p className="text-xs text-slate-500 mt-2">

                {notification.read
                  ? "Read"
                  : "Unread"}

              </p>

            </div>

          )
        )}

      </div>

    </MainLayout>
  )
}