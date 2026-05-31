import { Navigate } from "react-router-dom"

import { isAdmin } from "../utils/auth"

type Props = {
  children: React.ReactNode
}

// Client-side gate for the admin area. The backend still enforces ADMIN on
// every /admin endpoint, so this only controls what UI is shown.
export default function AdminRoute({
  children,
}: Props) {

  if (!isAdmin()) {

    return <Navigate to="/dashboard" replace />
  }

  return children
}
