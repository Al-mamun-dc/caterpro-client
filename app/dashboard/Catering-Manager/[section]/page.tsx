import { notFound } from "next/navigation"
import { Package, UtensilsCrossed } from "lucide-react"

import { DashboardUnauthorized } from "@/components/dashboard/unauthorized-state"
import { EmptyState } from "@/components/dashboard/empty-state"
import { RecentBookingsTable } from "@/components/dashboard/recent-bookings-table"
import { requireDashboardRole } from "@/lib/dashboard-access"
import {
  getPackageCount,
  getRecentBookings,
  type DashboardBooking,
} from "@/lib/dashboard-data"
import { getNavItem } from "@/lib/dashboard-nav"

export const dynamic = "force-dynamic"

const SECTIONS = [
  "manage-packages",
  "manage-menus",
  "booking-requests",
  "confirmed-bookings",
  "completed-events",
] as const

const BOOKING_STATUS: Record<string, string | undefined> = {
  "booking-requests": "Pending",
  "confirmed-bookings": "Confirmed",
  "completed-events": "Completed",
}

export default async function ManagerSectionPage({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  const { section } = await params
  if (!(SECTIONS as readonly string[]).includes(section)) notFound()

  const callbackURL = `/dashboard/Catering-Manager/${section}`
  const session = await requireDashboardRole("Catering Manager", callbackURL)
  if (!session) return <DashboardUnauthorized role="Catering Manager" />

  const navItem = getNavItem("Catering Manager", section)
  const pageTitle = navItem?.label ?? "Manager Section"
  const status = BOOKING_STATUS[section]

  let bookings: DashboardBooking[] = []
  let packageCount = 0
  let loadError = false

  try {
    if (status) {
      bookings = await getRecentBookings({ status }, 50)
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
          {status
            ? `Bookings with status ${status}, loaded from the database.`
            : "Database-backed records for this manager section."}
        </p>
      </div>

      {loadError ? (
        <EmptyState
          tone="error"
          title="Unable to load section data"
          description="We could not read these records right now. Please refresh the page."
        />
      ) : null}

      {status ? (
        <RecentBookingsTable
          bookings={bookings}
          title={pageTitle}
          showCustomer
          emptyDescription={`No ${status.toLowerCase()} bookings exist in the database yet. Booking management will appear here once the booking feature is available.`}
        />
      ) : section === "manage-packages" ? (
        <EmptyState
          icon={Package}
          title={packageCount > 0 ? `${packageCount} packages recorded` : "No packages yet"}
          description={
            packageCount > 0
              ? "Package catalog records exist, but package management actions are not implemented yet."
              : "No package records or package management API exist in the database yet."
          }
        />
      ) : (
        <EmptyState
          icon={UtensilsCrossed}
          title="Menu management is not available yet"
          description="No menu records or menu management API exist in the database yet."
        />
      )}
    </div>
  )
}
