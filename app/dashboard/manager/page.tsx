import {
  AlertCircle,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  Package,
  Wallet,
} from "lucide-react"

import { DashboardUnauthorized } from "@/components/dashboard/unauthorized-state"
import { EmptyState } from "@/components/dashboard/empty-state"
import { PaymentRevenueSection } from "@/components/dashboard/payment-revenue-section"
import { RecentBookingsTable } from "@/components/dashboard/recent-bookings-table"
import { StatCard } from "@/components/dashboard/stat-card"
import { requireDashboardRole } from "@/lib/dashboard-access"
import {
  getManagerOverview,
  type ManagerOverview,
} from "@/lib/dashboard-data"
import { formatBDT } from "@/lib/dashboard-format"

export const dynamic = "force-dynamic"

export default async function ManagerDashboardPage() {
  const session = await requireDashboardRole(
    "Catering Manager",
    "/dashboard/manager"
  )
  if (!session) return <DashboardUnauthorized role="Catering Manager" />

  let overview: ManagerOverview = {
    totalPackages: 0,
    totalBookingRequests: 0,
    confirmedBookings: 0,
    completedEvents: 0,
    completedEventsAwaitingPayment: 0,
    totalRevenueReceived: 0,
    successfulTransactions: 0,
    recentBookings: [],
  }
  let loadError = false

  try {
    overview = await getManagerOverview(session.user.id)
  } catch {
    loadError = true
  }

  const firstName = (session.user.name || "there").split(" ")[0]

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-[0.16em] text-emerald-700 uppercase">
          Catering Manager Workspace
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">
          Welcome back, {firstName}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Your packages, booking requests, completed events, and settled
          revenue at a glance.
        </p>
      </div>

      {loadError ? (
        <EmptyState
          tone="error"
          title="Unable to load dashboard data"
          description="We could not read your manager records right now. Please refresh the page."
        />
      ) : null}

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Dashboard Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Statistics are scoped to your catering manager account.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Total Catering Packages"
            value={overview.totalPackages}
            icon={Package}
            accent="emerald"
          />
          <StatCard
            label="Total Booking Requests"
            value={overview.totalBookingRequests}
            icon={ClipboardList}
            accent="sky"
          />
          <StatCard
            label="Confirmed Bookings"
            value={overview.confirmedBookings}
            icon={CalendarCheck2}
            accent="violet"
          />
          <StatCard
            label="Completed Events"
            value={overview.completedEvents}
            icon={CheckCircle2}
            accent="emerald"
          />
          <StatCard
            label="Total Revenue"
            value={formatBDT(overview.totalRevenueReceived)}
            icon={Wallet}
            accent="emerald"
            hint="Based on successful payment transactions"
          />
          <StatCard
            label="Completed Events Awaiting Payment"
            value={overview.completedEventsAwaitingPayment}
            icon={AlertCircle}
            accent="amber"
            hint="Includes partially paid completed events"
          />
        </div>
      </section>

      <PaymentRevenueSection
        totalRevenueReceived={overview.totalRevenueReceived}
        successfulTransactions={overview.successfulTransactions}
      />

      <RecentBookingsTable
        bookings={overview.recentBookings}
        title="Recent Booking Requests"
        viewAllHref="/dashboard/manager/booking-requests"
        viewAllLabel="View All Requests"
        showCustomer
        showPaymentStatus
        amountFormatter={formatBDT}
        emptyDescription="No booking requests are assigned to your manager account yet. Booking records will appear here once the booking and payment features are available."
      />
    </div>
  )
}
