import {
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  PackageSearch,
  UserRound,
} from "lucide-react"

import { DashboardUnauthorized } from "@/components/dashboard/unauthorized-state"
import { EmptyState } from "@/components/dashboard/empty-state"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { RecentBookingsTable } from "@/components/dashboard/recent-bookings-table"
import { StatCard } from "@/components/dashboard/stat-card"
import { requireDashboardRole } from "@/lib/dashboard-access"
import {
  getBookingStats,
  getRecentBookings,
  type BookingStats,
  type DashboardBooking,
} from "@/lib/dashboard-data"
import { formatAmount } from "@/lib/dashboard-format"

export const dynamic = "force-dynamic"

export default async function CustomerDashboardPage() {
  const session = await requireDashboardRole("Customer", "/dashboard/Customer")
  if (!session) return <DashboardUnauthorized role="Customer" />

  const filter = { userId: session.user.id }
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
    ;[stats, bookings] = await Promise.all([
      getBookingStats(filter),
      getRecentBookings(filter, 5),
    ])
  } catch {
    loadError = true
  }

  const firstName = (session.user.name || "there").split(" ")[0]

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.16em] text-emerald-700 uppercase">
          Customer Workspace
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">
          Welcome back, {firstName}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          An overview of your catering bookings and account activity.
        </p>
      </div>

      {loadError ? (
        <EmptyState
          tone="error"
          title="Unable to load dashboard data"
          description="We could not read your booking records right now. Please refresh the page."
        />
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total Bookings"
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
          label="Total Amount Paid"
          value={formatAmount(stats.totalAmountPaid)}
          icon={CreditCard}
          hint="Based on recorded payments"
        />
      </div>

      <RecentBookingsTable
        bookings={bookings}
        viewAllHref="/dashboard/Customer/my-bookings"
        emptyDescription="No booking records exist for your account yet. Once bookings are created, they will appear here."
      />

      <QuickActions
        actions={[
          {
            label: "Explore Catering Packages",
            description: "Browse the catering services offered by CaterPro.",
            href: "/services",
            icon: PackageSearch,
          },
          {
            label: "View My Bookings",
            description: "See all booking requests and their current status.",
            href: "/dashboard/Customer/my-bookings",
            icon: CalendarDays,
          },
          {
            label: "Update Profile",
            description: "Keep your contact details and profile image up to date.",
            href: "/dashboard/Customer/profile",
            icon: UserRound,
          },
        ]}
      />
    </div>
  )
}
