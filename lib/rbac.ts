import { headers } from "next/headers"
import { NextResponse } from "next/server"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { ROLES, isRole, type Role } from "@/lib/roles"

export { ROLES, isRole, type Role }
export type AccessScope = "customer" | "manager" | "admin"

/** Hierarchical permissions: higher roles include lower scopes. */
export const ROLE_SCOPES: Record<Role, readonly AccessScope[]> = {
  Customer: ["customer"],
  "Catering Manager": ["customer", "manager"],
  Admin: ["customer", "manager", "admin"],
}

export type RoutePolicy =
  { public: true } | { public: false; scope: AccessScope; isApi: boolean }

const PUBLIC_PATHS = new Set([
  "/",
  "/services",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/sign-in",
  "/sign-up",
  "/login",
  "/register",
])

const PUBLIC_API_PREFIXES = ["/api/auth/"]

/**
 * Protected namespaces, longest prefix wins (matched case-insensitively).
 * `/dashboard` is the protected page referenced by `components/navbar.tsx`.
 * `/dashboard/admin` and `/dashboard/manager` are the canonical role routes;
 * legacy mixed-case paths stay protected as backward-compatible aliases.
 */
const PROTECTED_PREFIXES: ReadonlyArray<{
  prefix: string
  scope: AccessScope
}> = [
  { prefix: "/dashboard/admin", scope: "admin" },
  { prefix: "/dashboard/catering-manager", scope: "manager" },
  { prefix: "/dashboard/manager", scope: "manager" },
  { prefix: "/dashboard", scope: "customer" },
  { prefix: "/api/admin", scope: "admin" },
  { prefix: "/api/manager", scope: "manager" },
  { prefix: "/api/dashboard", scope: "customer" },
]

export function getRoutePolicy(pathname: string): RoutePolicy {
  // Match route prefixes case-insensitively so legacy aliases stay protected.
  const path = (
    pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname
  ).toLowerCase()

  if (
    PUBLIC_PATHS.has(path) ||
    PUBLIC_API_PREFIXES.some((prefix) => path.startsWith(prefix))
  ) {
    return { public: true }
  }

  const match = PROTECTED_PREFIXES.find(
    ({ prefix }) => path === prefix || path.startsWith(`${prefix}/`)
  )
  if (match) {
    return {
      public: false,
      scope: match.scope,
      isApi: path.startsWith("/api/"),
    }
  }

  // Default deny for any other backend API; other unknown page paths stay public.
  if (path.startsWith("/api/")) {
    return { public: false, scope: "admin", isApi: true }
  }
  return { public: true }
}

export type SessionWithUser = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>

/** Verifies the Better Auth session and role against the database on the server. */
export async function getServerSession(
  requestHeaders?: Headers
): Promise<SessionWithUser | null> {
  return auth.api.getSession({
    headers: requestHeaders ?? (await headers()),
  })
}

export type AuthorizationResult =
  | { authorized: true; session: SessionWithUser; role: Role }
  | { authorized: false; status: 401 | 403 }

export async function authorizeRoute(
  pathname: string,
  requestHeaders?: Headers
): Promise<AuthorizationResult> {
  const policy = getRoutePolicy(pathname)
  if (policy.public) {
    throw new Error("authorizeRoute must only be called for protected routes")
  }

  const session = await getServerSession(requestHeaders)
  if (!session?.user) return { authorized: false, status: 401 }

  const role = session.user.role
  if (!isRole(role) || !ROLE_SCOPES[role].includes(policy.scope)) {
    return { authorized: false, status: 403 }
  }

  return { authorized: true, session, role }
}

/** Reusable guard for Route Handlers: returns 401/403 JSON or the verified session. */
export async function requireApiRole(
  allowedRoles: readonly Role[],
  requestHeaders?: Headers
): Promise<
  | { session: SessionWithUser; role: Role; error?: never }
  | { session?: never; role?: never; error: NextResponse }
> {
  const session = await getServerSession(requestHeaders)
  if (!session?.user) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    }
  }

  const role = session.user.role
  if (!isRole(role) || !allowedRoles.includes(role)) {
    return {
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    }
  }

  return { session, role }
}

/** Reusable guard for Server Components: redirects guests, reports forbidden roles. */
export async function requirePageRole(
  allowedRoles: readonly Role[],
  callbackURL?: string
): Promise<
  | { authorized: true; session: SessionWithUser; role: Role }
  | { authorized: false; status: 403 }
> {
  const session = await getServerSession()
  if (!session?.user) {
    redirect(
      callbackURL
        ? `/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`
        : "/sign-in"
    )
  }

  const role = session.user.role
  if (!isRole(role) || !allowedRoles.includes(role)) {
    return { authorized: false, status: 403 }
  }

  return { authorized: true, session, role }
}
