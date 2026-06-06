// Lightweight, read-only helpers for reading the JWT access token the app
// already stores in localStorage. Used to gate admin-only UI. The backend
// remains the source of truth — it enforces ADMIN on every /admin endpoint.

export type Role = "USER" | "ADMIN"

type TokenPayload = {
  sub?: string
  email?: string
  role?: string
  type?: string
  exp?: number
}

export function getAccessTokenPayload(): TokenPayload | null {

  const token =
    localStorage.getItem("accessToken")

  if (!token) return null

  const parts = token.split(".")

  if (parts.length < 2) return null

  try {

    const base64 =
      parts[1]
        .replace(/-/g, "+")
        .replace(/_/g, "/")

    const padded =
      base64 +
      "=".repeat((4 - (base64.length % 4)) % 4)

    const json = decodeURIComponent(
      atob(padded)
        .split("")
        .map(
          (c) =>
            "%" +
            ("00" + c.charCodeAt(0).toString(16)).slice(-2)
        )
        .join("")
    )

    return JSON.parse(json)

  } catch {

    return null
  }
}

export function getRole(): Role | null {

  const role =
    getAccessTokenPayload()?.role

  return role === "ADMIN" || role === "USER"
    ? role
    : null
}

export function isAdmin(): boolean {

  return getRole() === "ADMIN"
}

// -- Tenant gating helpers -----------------------------------------------------
//
// The cached user profile is written to localStorage by the login + profile
// flows. Feature gates (e.g. Campers for "Core Hoops") read from it here so
// every consumer agrees on a single notion of "the active business name".

type CachedUser = {
  businessName?: string
  ownerName?: string
  email?: string
}

export function getCachedUser(): CachedUser | null {
  try {
    const raw = localStorage.getItem("user")
    if (!raw) return null
    return JSON.parse(raw) as CachedUser
  } catch {
    return null
  }
}

export function getBusinessName(): string | null {
  const name = getCachedUser()?.businessName
  return name && name.trim().length > 0 ? name : null
}

/**
 * True if the active tenant is "Core Hoops", case-insensitive and trim-tolerant.
 * Used to gate the Campers feature (nav item + route + page). Mirrors the
 * server-side rule in {@code CoreHoopsGate}, so the UI never shows a button the
 * backend would reject.
 */
export function isCoreHoops(): boolean {
  const name = getBusinessName()
  if (!name) return false
  return name.trim().toLowerCase() === "core hoops"
}
