import {
  requirePageRole,
  type Role,
  type SessionWithUser,
} from "@/lib/rbac"

/**
 * Guards a role-specific dashboard route on the server using the database-backed
 * session role. Returns null when the role is forbidden so the page can render
 * the unauthorized state.
 */
export async function requireDashboardRole(
  role: Role,
  callbackURL: string
): Promise<SessionWithUser | null> {
  const result = await requirePageRole([role], callbackURL)
  return result.authorized ? result.session : null
}
