import { notFound } from "next/navigation"

import { DashboardUnauthorized } from "@/components/dashboard/unauthorized-state"
import { EmptyState } from "@/components/dashboard/empty-state"
import { RecentBookingsTable } from "@/components/dashboard/recent-bookings-table"
import { requireDashboardRole } from "@/lib/dashboard-access"
import { getRecentBookings, type DashboardBooking } from "@/lib/dashboard-data"

export const dynamic = "force-dynamic"

const SECTIONS = ["my-bookings"] as const

export default async function CustomerSectionPage({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  const { section } = await params
  if (!(SECTIONS as readonly string[]).includes(section)) notFound()

  const callbackURL = `/dashboard/Customer/${section}`
  const session = await requireDashboardRole("Customer", callbackURL)
  if (!session) return <DashboardUnauthorized role="Customer" />

  let bookings: DashboardBooking[] = []
  let loadError = false
  try {
    bookings = await getRecentBookings({ userId: session.user.id }, 50)
  } catch {
    loadError = true
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">My Bookings</h2>
        <p className="mt-1 text-sm text-slate-500">
          All booking records associated with your account.
        </p>
      </div>
      {loadError ? (
        <EmptyState
          tone="error"
          title="Unable to load bookings"
          description="We could not read your booking records right now. Please refresh the page."
        />
      ) : (
        <RecentBookingsTable
          bookings={bookings}
          title="My Bookings"
          emptyDescription="No booking records exist for your account yet. Bookings will appear here once the booking feature is available."
        />
      )}
    </div>
  )
}
