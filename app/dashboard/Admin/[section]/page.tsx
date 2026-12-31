import { notFound } from "next/navigation"
import { Package } from "lucide-react"

import { DashboardUnauthorized } from "@/components/dashboard/unauthorized-state"
import { EmptyState } from "@/components/dashboard/empty-state"
import { RecentBookingsTable } from "@/components/dashboard/recent-bookings-table"
import { UsersTable } from "@/components/dashboard/users-table"
import { requireDashboardRole } from "@/lib/dashboard-access"
import {
  getPackageCount,
  getRecentBookings,
  listUsers,
  type DashboardBooking,
  type DashboardUser,
} from "@/lib/dashboard-data"
import { getNavItem } from "@/lib/dashboard-nav"
import type { Role } from "@/lib/roles"

export const dynamic = "force-dynamic"

const SECTIONS = [
  "manage-users",
  "manage-catering-managers",
  "manage-customers",
  "manage-packages",
  "manage-bookings",
] as const

const USER_ROLE: Record<string, Role | undefined> = {
  "manage-catering-managers": "Catering Manager",
  "manage-customers": "Customer",
}

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  const { section } = await params
  if (!(SECTIONS as readonly string[]).includes(section)) notFound()

  const callbackURL = `/dashboard/Admin/${section}`
  const session = await requireDashboardRole("Admin", callbackURL)
  if (!session) return <DashboardUnauthorized role="Admin" />

  const navItem = getNavItem("Admin", section)
  const pageTitle = navItem?.label ?? "Admin Section"
  const userRole = USER_ROLE[section]

  let users: DashboardUser[] = []
  let bookings: DashboardBooking[] = []
  let packageCount = 0
  let loadError = false

  try {
    if (section === "manage-users" || userRole) {
      users = await listUsers(userRole)
    } else if (section === "manage-bookings") {
      bookings = await getRecentBookings({}, 50)
    } else if (section === "manage-packages") {
      packageCount = await getPackageCount()
    }
  } catch {
    loadError = true
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">{pageTitle}</h2>
        <p className="mt-1 text-sm text-slate-500">
          {section === "manage-users" || userRole
            ? "Accounts loaded from the database. Only Admins can change user roles."
            : "Database-backed records for this management section."}
        </p>
      </div>

      {loadError ? (
        <EmptyState
          tone="error"
          title="Unable to load management data"
          description="We could not read these records right now. Please refresh the page."
        />
      ) : null}

      {section === "manage-users" || userRole ? (
        <UsersTable
          users={users}
          currentUserId={session.user.id}
          title={pageTitle}
          description="User accounts and role assignments"
          emptyDescription="No accounts match this role yet."
        />
      ) : section === "manage-bookings" ? (
        <RecentBookingsTable
          bookings={bookings}
          title={pageTitle}
          showCustomer
          emptyDescription="No booking records exist in the database yet. Booking management will appear here once the booking feature is available."
        />
      ) : (
        <EmptyState
          icon={Package}
          title={packageCount > 0 ? `${packageCount} packages recorded` : "No packages yet"}
          description={
            packageCount > 0
              ? "Package catalog records exist, but package management actions are not implemented yet."
              : "No package records or package management API exist in the database yet."
          }
        />
      )}
    </div>
  )
}
