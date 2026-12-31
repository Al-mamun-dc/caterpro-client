import {
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
  Package,
} from "lucide-react"

import { DashboardUnauthorized } from "@/components/dashboard/unauthorized-state"
import { EmptyState } from "@/components/dashboard/empty-state"
import { RecentBookingsTable } from "@/components/dashboard/recent-bookings-table"
import { StatCard } from "@/components/dashboard/stat-card"
import { requireDashboardRole } from "@/lib/dashboard-access"
import {
  getBookingStats,
  getPackageCount,
  getRecentBookings,
  type BookingStats,
  type DashboardBooking,
} from "@/lib/dashboard-data"
import { formatAmount } from "@/lib/dashboard-format"

export const dynamic = "force-dynamic"

export default async function ManagerDashboardPage() {
  const session = await requireDashboardRole(
    "Catering Manager",
    "/dashboard/Catering-Manager"
  )
  if (!session) return <DashboardUnauthorized role="Catering Manager" />

  let packageCount = 0
  let stats: BookingStats = {
    totalBookings: 0,
    pendingRequests: 0,
    confirmedBookings: 0,
    completedEvents: 0,
    totalAmountPaid: 0,
  }
  let bookings: DashboardBooking[] = []
  let loadError = false

  try {
    ;[packageCount, stats, bookings] = await Promise.all([
      getPackageCount(),
      getBookingStats(),
      getRecentBookings({}, 5),
    ])
  } catch {
    loadError = true
  }

  const firstName = (session.user.name || "there").split(" ")[0]

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.16em] text-emerald-700 uppercase">
          Catering Manager Workspace
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">
          Welcome back, {firstName}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Track packages, booking requests, and event fulfillment.
        </p>
      </div>

      {loadError ? (
        <EmptyState
          tone="error"
          title="Unable to load dashboard data"
          description="We could not read the dashboard records right now. Please refresh the page."
        />
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Packages" value={packageCount} icon={Package} />
        <StatCard
          label="Total Booking Requests"
          value={stats.totalBookings}
          icon={CalendarDays}
        />
        <StatCard
          label="Pending Requests"
          value={stats.pendingRequests}
          icon={Clock3}
        />
        <StatCard
          label="Confirmed Bookings"
          value={stats.confirmedBookings}
          icon={CalendarCheck2}
        />
        <StatCard
          label="Completed Events"
          value={stats.completedEvents}
          icon={CheckCircle2}
        />
        <StatCard
          label="Total Revenue"
          value={formatAmount(stats.totalAmountPaid)}
          icon={DollarSign}
          hint="Based on recorded payments"
        />
      </div>

      <RecentBookingsTable
        bookings={bookings}
        showCustomer
        viewAllHref="/dashboard/Catering-Manager/booking-requests"
        emptyDescription="No booking requests exist in the database yet. Booking management will appear here once the booking feature is available."
      />
    </div>
  )
}
