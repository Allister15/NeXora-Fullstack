import { apiFetch } from "./apiClient"

// Shared response unwrapping so each call below stays a one-liner.
async function handle(
  response: Response,
  fallback: string
) {

  const result =
    await response.json()

  if (!response.ok) {

    throw new Error(
      result.message || fallback
    )
  }

  return result
}

export async function getAdminUsers() {

  const response =
    await apiFetch("/admin/users", {
      method: "GET",
    })

  return handle(
    response,
    "Failed to fetch users"
  )
}

export async function getAdminUser(
  id: string
) {

  const response =
    await apiFetch(`/admin/users/${id}`, {
      method: "GET",
    })

  return handle(
    response,
    "Failed to fetch user"
  )
}

export async function suspendUser(
  id: string
) {

  const response =
    await apiFetch(`/admin/users/${id}/suspend`, {
      method: "PATCH",
    })

  return handle(
    response,
    "Failed to suspend user"
  )
}

export async function reactivateUser(
  id: string
) {

  const response =
    await apiFetch(`/admin/users/${id}/reactivate`, {
      method: "PATCH",
    })

  return handle(
    response,
    "Failed to reactivate user"
  )
}

export async function banUser(
  id: string
) {

  const response =
    await apiFetch(`/admin/users/${id}/ban`, {
      method: "PATCH",
    })

  return handle(
    response,
    "Failed to ban user"
  )
}

export async function unbanUser(
  id: string
) {

  const response =
    await apiFetch(`/admin/users/${id}/unban`, {
      method: "PATCH",
    })

  return handle(
    response,
    "Failed to unban user"
  )
}

export async function deleteUser(
  id: string
) {

  const response =
    await apiFetch(`/admin/users/${id}`, {
      method: "DELETE",
    })

  return handle(
    response,
    "Failed to delete user"
  )
}

export async function scanUser(
  id: string
) {

  const response =
    await apiFetch(
      `/admin/users/${id}/suspicious-activity/scan`,
      {
        method: "POST",
      }
    )

  return handle(
    response,
    "Failed to scan user"
  )
}

export async function getUserActivityLogs(
  id: string
) {

  const response =
    await apiFetch(
      `/admin/users/${id}/suspicious-activity`,
      {
        method: "GET",
      }
    )

  return handle(
    response,
    "Failed to fetch activity logs"
  )
}
