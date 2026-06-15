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
  Landmark,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

import FloatingAI from "../components/FloatingAI"
import FloatingTools from "../components/FloatingTools"
import BasketballIcon from "../components/icons/BasketballIcon"

import { useTheme } from "../context/ThemeContext"

import {
  getNotifications,
} from "../services/notificationService"

import { logoutUser } from "../services/authService"

import { isAdmin, isCoreHoops } from "../utils/auth"

type Props = {
  children: React.ReactNode
}

/**
 * Two layouts in one shell:
 *
 *  - Desktop (≥md): the original hover-to-expand sidebar — collapsed width 24,
 *    expanded width 72. Main content shifts via ml-{24,72}.
 *
 *  - Mobile (<md): the sidebar is off-canvas (`-translate-x-full`) and slides
 *    in over the content when the hamburger is tapped. A backdrop closes it.
 *    The main content has full width (no margin) and a top hamburger row.
 *
 * Both flows share the same `links` array, so adding a nav item only needs to
 * change one piece of state.
 */
export default function MainLayout({
  children,
}: Props) {

  const location = useLocation()

  const navigate = useNavigate()

  // Desktop hover state.
  const [collapsed, setCollapsed] = useState(true)

  // Pinned-open state — a tap toggle so touch/tablet users can expand the rail
  // without a mouse to hover with. Keeps the sidebar expanded regardless of hover.
  const [pinned, setPinned] = useState(false)

  // Mobile drawer state — independent of hover collapse.
  const [mobileOpen, setMobileOpen] = useState(false)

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

    if (refreshToken) {

      try {

        await logoutUser(refreshToken)

      } catch (error) {

        console.error(error)
      }
    }

    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
    localStorage.removeItem("user")
    localStorage.removeItem("aiSessionId")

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

  // Auto-close the mobile drawer whenever the user navigates.
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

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
      name: "Taxes",
      path: "/tax-settings",
      icon: <Landmark size={22} />,
    },

    {
      name: "Leaderboard",
      path: "/leaderboard",
      icon: <Trophy size={22} />,
    },

    ...(isCoreHoops()
      ? [{
          name: "Campers",
          path: "/campers",
          icon: <BasketballIcon size={22} />,
        }]
      : []),

    ...(isAdmin()
      ? [{
          name: "Admin",
          path: "/admin",
          icon: <ShieldCheck size={22} />,
        }]
      : []),
  ]

  // On mobile the drawer is always rendered "expanded". On desktop/tablet the rail
  // is expanded while hovered (mouse) OR pinned open (tap toggle).
  const expanded = mobileOpen || pinned || !collapsed
  // Whether the desktop/tablet rail occupies its full width (drives the content margin).
  const desktopExpanded = pinned || !collapsed

  return (

    <div className="flex min-h-screen bg-[#f4f6f8] dark:bg-[#020617] text-black dark:text-white transition-all duration-300 relative overflow-x-hidden">

      {/* Glow Background */}
      <div className="absolute top-[-200px] right-[-200px] w-[500px] h-[500px] bg-cyan-500/20 blur-[120px] rounded-full pointer-events-none" />

      {/* Mobile backdrop — only visible while drawer is open on <md. */}
      {mobileOpen && (
        <button
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar — fixed always; on mobile it slides in via translate. */}
      <aside
        onMouseEnter={() => setCollapsed(false)}
        onMouseLeave={() => setCollapsed(true)}
        className={`
          fixed top-0 left-0 h-screen z-50
          transition-transform duration-300 md:transition-all
          backdrop-blur-2xl
          border-r border-black/10 dark:border-white/10
          shadow-2xl
          bg-white dark:bg-[#0f172a]

          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0

          ${expanded ? "w-72" : "md:w-24 w-72"}
        `}
      >

        <div className="flex flex-col h-full p-4 overflow-y-auto">

          {/* Top — close button on mobile */}
          <div className="flex md:hidden justify-end mb-2">
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="w-11 h-11 rounded-xl border border-black/10 dark:border-white/10 flex items-center justify-center text-slate-500 hover:bg-black/5 dark:hover:bg-white/5"
            >
              <X size={20} />
            </button>
          </div>

          {/* Pin / expand toggle — desktop & tablet. Lets touch users expand the rail
              (hover alone never fires on a tablet). */}
          <div className={`hidden md:flex mb-3 ${expanded ? "justify-end" : "justify-center"}`}>
            <button
              onClick={() => setPinned((p) => !p)}
              aria-label={desktopExpanded ? "Collapse sidebar" : "Expand sidebar"}
              className="w-10 h-10 rounded-xl border border-black/10 dark:border-white/10 flex items-center justify-center text-slate-500 hover:bg-black/5 dark:hover:bg-white/5 transition-all"
            >
              {desktopExpanded ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
            </button>
          </div>

          {/* User Header */}
          <Link
            to="/profile"
            className={`
              flex items-center
              mb-10
              transition-all duration-300

              ${expanded ? "gap-4" : "justify-center"}
            `}
          >

            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1e3a8a] to-cyan-500 flex items-center justify-center shadow-lg flex-shrink-0">
              <User
                size={28}
                className="text-white"
              />
            </div>

            {expanded && (

              <div className="min-w-0">

                <h1 className="text-2xl font-bold leading-none break-words [overflow-wrap:anywhere]">
                  {user.ownerName || "User"}
                </h1>

                <p className="text-sm text-slate-500 dark:text-slate-400 truncate max-w-[160px] mt-1">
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
                    min-h-11

                    ${expanded
                      ? "gap-4 px-4 py-4"
                      : "justify-center px-0 py-4"
                    }

                    ${active
                      ? "bg-cyan-500 text-slate-900 dark:text-white shadow-lg"
                      : "hover:bg-black/5 dark:hover:bg-white/5"
                    }
                  `}
                >

                  {link.icon}

                  {expanded && (
                    <span className="font-medium text-lg break-words">
                      {link.name}
                    </span>
                  )}

                </Link>
              )
            })}

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className={`
                mt-3
                flex items-center
                rounded-2xl
                transition-all duration-300
                min-h-11

                ${expanded
                  ? "gap-4 px-4 py-4"
                  : "justify-center px-0 py-4"
                }

                hover:bg-black/5 dark:hover:bg-white/5
              `}
            >

              {theme === "dark" ? (
                <Sun size={22} />
              ) : (
                <Moon size={22} />
              )}

              {expanded && (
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
              aria-label="Log out"
              className={`
                mt-2
                flex items-center
                rounded-2xl
                transition-all duration-300
                text-red-500
                min-h-11

                ${expanded
                  ? "gap-4 px-4 py-4"
                  : "justify-center px-0 py-4"
                }

                hover:bg-red-500/10
              `}
            >

              <LogOut size={22} />

              {expanded && (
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
          flex-1 min-w-0
          transition-all duration-300
          p-4 sm:p-6 md:p-8

          ml-0
          md:ml-24
          ${desktopExpanded ? "md:ml-72" : ""}
        `}
      >

        {/* Hamburger — mobile only, fixed top-left so it stays put while scrolling
            (mirrors the fixed bell). Hidden while the drawer is open, which has its
            own close button. */}
        {!mobileOpen && (
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="md:hidden fixed top-4 left-4 z-[60] w-11 h-11 rounded-2xl bg-white dark:bg-[#0f172a] border border-black/10 dark:border-white/10 flex items-center justify-center shadow-sm"
          >
            <Menu size={22} />
          </button>
        )}

        {/* Spacer reserving the height of the fixed hamburger / bell on all screens. */}
        <div className="h-12 mb-6" />

        {/* Bell — fixed top-right on all screens, away from the hamburger */}
        <div className="fixed top-4 right-4 sm:top-6 sm:right-8 z-[60]">

          <button
            onClick={() =>
              setNotificationsOpen(
                !notificationsOpen
              )
            }
            aria-label="Notifications"
            className="
              relative
              w-11 h-11 sm:w-12 sm:h-12
              rounded-2xl
              bg-white dark:bg-[#0f172a]
              border border-black/10 dark:border-white/10
              flex items-center justify-center
              hover:scale-105
              transition-all
            "
          >

            <Bell size={22} />

            {notifications.filter((n) => !n.read).length > 0 && (
              <span
                className="
                  absolute -top-1 -right-1 w-5 h-5
                  rounded-full bg-red-500 text-white text-xs
                  flex items-center justify-center
                "
              >
                {notifications.filter((n) => !n.read).length}
              </span>
            )}

          </button>

          {notificationsOpen && (

            <div
              className="
                absolute top-14 right-0
                w-[calc(100vw-2rem)] max-w-sm sm:w-80
                rounded-2xl
                bg-white dark:bg-[#0f172a]
                border border-black/10 dark:border-white/10
                shadow-2xl
                overflow-hidden
                z-50
              "
            >

              <div className="p-4 border-b border-black/10 dark:border-white/10">
                <h2 className="font-bold text-lg">Notifications</h2>
              </div>

              <div className="max-h-80 overflow-y-auto">

                {notifications.map((notification) => (

                  <div
                    key={notification.id}
                    className="px-4 py-3 border-b border-black/5 dark:border-white/5 text-sm"
                  >
                    <div className="font-medium break-words">
                      {notification.title}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 text-xs mt-1 break-words">
                      {notification.message}
                    </div>
                  </div>

                ))}

              </div>

              <Link
                to="/notifications"
                onClick={() => setNotificationsOpen(false)}
                className="block text-center p-4 text-cyan-500 hover:bg-black/5 dark:hover:bg-white/5 font-medium"
              >
                View All Notifications
              </Link>

            </div>

          )}

        </div>

        {children}

        {/* Footer — basic copyright, shown on every page using this layout.
            Extra bottom padding on small screens keeps it clear of the
            floating AI / tools buttons. */}
        <footer className="mt-10 pt-4 pb-20 md:pb-4 border-t border-black/10 dark:border-white/10 text-center text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
          © {new Date().getFullYear()} Nexora. All rights reserved.
        </footer>

      </main>

      {/* Floating Tools (Profit Simulator + Margin Calculator) */}
      <FloatingTools />

      {/* Floating AI */}
      <FloatingAI />

    </div>
  )
}
