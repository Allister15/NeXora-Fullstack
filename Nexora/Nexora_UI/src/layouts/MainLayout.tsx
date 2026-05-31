import {
  useState,
  useEffect,
} from "react"

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom"

import {
  LayoutDashboard,
  Package,
  ReceiptText,
  Trophy,
  User,
  Moon,
  Sun,
  LogOut,
  Wallet,
  Bell,
  ShieldCheck,
} from "lucide-react"

import FloatingAI from "../components/FloatingAI"
import FloatingTools from "../components/FloatingTools"

import { useTheme } from "../context/ThemeContext"

import {
  getNotifications,
} from "../services/notificationService"

import { logoutUser } from "../services/authService"

import { isAdmin } from "../utils/auth"

type Props = {
  children: React.ReactNode
}

export default function MainLayout({
  children,
}: Props) {

  const location = useLocation()

  const navigate = useNavigate()

  const [collapsed, setCollapsed] =
    useState(true)

  const [notificationsOpen,
    setNotificationsOpen] =
    useState(false)

  const {
    theme,
    toggleTheme,
  } = useTheme()

  async function handleLogout() {

    const refreshToken =
      localStorage.getItem(
        "refreshToken"
      )

    // Best-effort server-side revocation; never block logout on it.
    if (refreshToken) {

      try {

        await logoutUser(refreshToken)

      } catch (error) {

        console.error(error)
      }
    }

    localStorage.removeItem(
      "accessToken"
    )

    localStorage.removeItem(
      "refreshToken"
    )

    localStorage.removeItem(
      "user"
    )

    localStorage.removeItem(
      "aiSessionId"
    )

    navigate("/login")
  }

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  )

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
      }
    }

    loadNotifications()

  }, [])

  const [notifications,
    setNotifications] =
    useState<any[]>([])

  const links = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: <LayoutDashboard size={22} />,
    },

    {
      name: "Inventory",
      path: "/inventory",
      icon: <Package size={22} />,
    },

    {
      name: "Transactions",
      path: "/transactions",
      icon: <ReceiptText size={22} />,
    },

    {
      name: "Expenses",
      path: "/expenses",
      icon: <Wallet size={22} />,
    },

    {
      name: "Leaderboard",
      path: "/leaderboard",
      icon: <Trophy size={22} />,
    },

    ...(isAdmin()
      ? [{
          name: "Admin",
          path: "/admin",
          icon: <ShieldCheck size={22} />,
        }]
      : []),
  ]

  return (

    <div className="flex min-h-screen bg-[#f4f6f8] dark:bg-[#020617] text-black dark:text-white transition-all duration-300 relative overflow-hidden">

      {/* Glow Background */}
      <div className="absolute top-[-200px] right-[-200px] w-[500px] h-[500px] bg-cyan-500/20 blur-[120px] rounded-full pointer-events-none" />

      {/* Sidebar */}
      <aside
        onMouseEnter={() =>
          setCollapsed(false)
        }
        onMouseLeave={() =>
          setCollapsed(true)
        }
        className={`
          fixed top-0 left-0 h-screen z-50
          transition-all duration-300
          backdrop-blur-2xl
          border-r border-black/10 dark:border-white/10
          shadow-2xl

          ${collapsed
            ? "w-24"
            : "w-72"
          }

          bg-white dark:bg-[#0f172a]
        `}
      >

        <div className="flex flex-col h-full p-4 overflow-y-auto">

          {/* User Header */}
          <Link
            to="/profile"
            className={`
              flex items-center
              mb-10
              transition-all duration-300

              ${collapsed
                ? "justify-center"
                : "gap-4"
              }
            `}
          >

            {/* Profile Bubble */}
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1e3a8a] to-cyan-500 flex items-center justify-center shadow-lg flex-shrink-0">

              <User
                size={28}
                className="text-white"
              />

            </div>

            {/* User Info */}
            {!collapsed && (

              <div>

                <h1 className="text-2xl font-bold leading-none">

                  {user.ownerName || "User"}

                </h1>

                <p
                  className="
                    text-sm
                    text-slate-500 dark:text-slate-400
                    truncate
                    max-w-[160px]
                  "
                >

                  {user.email || "Nexora User"}

                </p>

              </div>
            )}

          </Link>

          {/* Navigation */}
          <nav className="flex flex-col gap-3">

            {links.map((link) => {

              const active =
                location.pathname === link.path

              return (

                <Link
                  key={link.path}
                  to={link.path}
                  className={`
                    flex items-center
                    rounded-2xl
                    transition-all duration-300

                    ${collapsed
                      ? "justify-center px-0 py-4"
                      : "gap-4 px-4 py-4"
                    }

                    ${active
                      ? "bg-cyan-500 text-slate-900 dark:text-white shadow-lg"
                      : "hover:bg-black/5 dark:hover:bg-white/5"
                    }
                  `}
                >

                  {link.icon}

                  {!collapsed && (
                    <span className="font-medium text-lg">
                      {link.name}
                    </span>
                  )}

                </Link>
              )
            })}

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`
                mt-3
                flex items-center
                rounded-2xl
                transition-all duration-300

                ${collapsed
                  ? "justify-center px-0 py-4"
                  : "gap-4 px-4 py-4"
                }

                hover:bg-black/5 dark:hover:bg-white/5
              `}
            >

              {theme === "dark" ? (
                <Sun size={22} />
              ) : (
                <Moon size={22} />
              )}

              {!collapsed && (
                <span className="font-medium text-lg">

                  {theme === "dark"
                    ? "Light Mode"
                    : "Dark Mode"}

                </span>
              )}

            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className={`
                mt-2
                flex items-center
                rounded-2xl
                transition-all duration-300
                text-red-500

                ${collapsed
                  ? "justify-center px-0 py-4"
                  : "gap-4 px-4 py-4"
                }

                hover:bg-red-500/10
              `}
            >

              <LogOut size={22} />

              {!collapsed && (
                <span className="font-medium text-lg">

                  Logout

                </span>
              )}

            </button>

          </nav>

        </div>

      </aside>

      {/* Main Content */}
      <main
        className={`
          flex-1
          transition-all duration-300
          p-6 md:p-8

          ${collapsed
            ? "ml-24"
            : "ml-72"
          }
        `}
      >

        {/* Spacer reserving the (now fixed) top bar's height */}
        <div className="h-12 mb-6" />

        {/* Top Bar — fixed so the notification bell stays on screen while scrolling */}
        <div className="fixed top-6 right-8 z-[60]">

          <button
            onClick={() =>
              setNotificationsOpen(
                !notificationsOpen
              )
            }
            className="
      relative
      w-12 h-12
      rounded-2xl
      bg-white dark:bg-[#0f172a]
      border border-black/10 dark:border-white/10
      flex items-center justify-center
      hover:scale-105
      transition-all
    "
          >

            <Bell size={22} />

            {
              notifications.filter(
                notification =>
                  !notification.read
              ).length > 0 && (

                <span
                  className="
                  absolute
                  -top-1
                  -right-1
                  w-5 h-5
                  rounded-full
                  bg-red-500
                  text-slate-900 dark:text-white
                  text-xs
                  flex items-center justify-center
                "
                >
                  {
                    notifications.filter(
                      notification =>
                        !notification.read
                    ).length
                  }
                </span>

              )
            }

          </button>

          {notificationsOpen && (

            <div
              className="
        absolute
        top-14
        right-0
        w-80
        rounded-2xl
        bg-white dark:bg-[#0f172a]
        border border-black/10 dark:border-white/10
        shadow-2xl
        overflow-hidden
        z-50
      "
            >

              <div className="p-4 border-b border-black/10 dark:border-white/10">

                <h2 className="font-bold text-lg">

                  Notifications

                </h2>

              </div>

              <div>

                {notifications.map(
                  (notification) => (

                    <div
                      key={notification.id}
                      className="
                px-4 py-3
                border-b border-black/5 dark:border-white/5
                text-sm
              "
                    >

                      <div className="font-medium">

                        {notification.title}

                      </div>

                      <div className="text-slate-500 dark:text-slate-400 text-xs mt-1">

                        {notification.message}

                      </div>

                    </div>

                  )
                )}

              </div>

              <Link
                to="/notifications"
                onClick={() =>
                  setNotificationsOpen(
                    false
                  )
                }
                className="
          block
          text-center
          p-4
          text-cyan-500
          hover:bg-black/5
          dark:hover:bg-black/5 dark:hover:bg-white/5
          font-medium
        "
              >

                View All Notifications

              </Link>

            </div>

          )}

        </div>

        {children}

      </main>

      {/* Floating Tools (Profit Simulator + Margin Calculator) */}
      <FloatingTools />

      {/* Floating AI */}
      <FloatingAI />

    </div>
  )
}