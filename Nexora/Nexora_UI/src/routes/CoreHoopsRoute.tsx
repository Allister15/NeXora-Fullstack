import { Navigate } from "react-router-dom"

import { isCoreHoops } from "../utils/auth"

type Props = {
  children: React.ReactNode
}

/**
 * Client-side gate for the Campers feature. Mirrors {@link AdminRoute} — the
 * backend still enforces the tenant check on every /api/v1/campers endpoint,
 * so this only controls whether the page renders at all.
 *
 * Non-Core-Hoops tenants get bounced to the dashboard so an accidental direct
 * URL doesn't expose an empty shell.
 */
export default function CoreHoopsRoute({ children }: Props) {

  if (!isCoreHoops()) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
