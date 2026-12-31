import { notFound } from "next/navigation"
import { Package, UtensilsCrossed } from "lucide-react"

import { DashboardUnauthorized } from "@/components/dashboard/unauthorized-state"
import { EmptyState } from "@/components/dashboard/empty-state"
import { RecentBookingsTable } from "@/components/dashboard/recent-bookings-table"
import { requireDashboardRole } from "@/lib/dashboard-access"
import {
  getManagerBookings,
  getManagerPackageCount,
  type DashboardBooking,
} from "@/lib/dashboard-data"
import { formatBDT } from "@/lib/dashboard-format"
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

  const callbackURL = `/dashboard/manager/${section}`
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
      bookings = await getManagerBookings(session.user.id, status)
    } else if (section === "manage-packages") {
      packageCount = await getManagerPackageCount(session.user.id)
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
            ? `Your ${status.toLowerCase()} booking records, loaded from the database.`
            : "Database-backed records for your catering business."}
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
          showPaymentStatus
          amountFormatter={formatBDT}
          emptyDescription={`No ${status.toLowerCase()} bookings are assigned to your manager account yet. Booking management will appear here once the booking feature is available.`}
        />
      ) : section === "manage-packages" ? (
        <EmptyState
          icon={Package}
          title={packageCount > 0 ? `${packageCount} packages recorded` : "No packages yet"}
          description={
            packageCount > 0
              ? "Your package catalog records exist, but package management actions are not implemented yet."
              : "No packages are assigned to your manager account yet, and no package management API exists."
          }
        />
      ) : (
        <EmptyState
          icon={UtensilsCrossed}
          title="Menu management is not available yet"
          description="No menu records or menu management API exist for your manager account yet."
        />
      )}
    </div>
  )
}
