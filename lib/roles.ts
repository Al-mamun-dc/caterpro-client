/** Supported CaterPro account roles. Safe to import from client components. */
export const ROLES = ["Customer", "Catering Manager", "Admin"] as const
export type Role = (typeof ROLES)[number]

export function isRole(value: unknown): value is Role {
  return (
    typeof value === "string" && (ROLES as readonly string[]).includes(value)
  )
}
