import {
  CalendarDays,
  DollarSign,
  Package,
  UserCog,
  Users,
  UserRound,
} from "lucide-react"

import { DashboardUnauthorized } from "@/components/dashboard/unauthorized-state"
import { EmptyState } from "@/components/dashboard/empty-state"
import { RecentBookingsTable } from "@/components/dashboard/recent-bookings-table"
import { StatCard } from "@/components/dashboard/stat-card"
import { UsersTable } from "@/components/dashboard/users-table"
import { requireDashboardRole } from "@/lib/dashboard-access"
import {
  getBookingStats,
  getPackageCount,
  getRecentBookings,
  getUserStats,
  listUsers,
  type BookingStats,
  type DashboardBooking,
  type DashboardUser,
  type UserStats,
} from "@/lib/dashboard-data"
import { formatAmount } from "@/lib/dashboard-format"

export const dynamic = "force-dynamic"

export default async function AdminDashboardPage() {
  const session = await requireDashboardRole("Admin", "/dashboard/Admin")
  if (!session) return <DashboardUnauthorized role="Admin" />

  let userStats: UserStats = {
    totalUsers: 0,
    totalCustomers: 0,
    totalManagers: 0,
    totalAdmins: 0,
  }
  let packageCount = 0
  let bookingStats: BookingStats = {
    totalBookings: 0,
    pendingRequests: 0,
    confirmedBookings: 0,
    completedEvents: 0,
    totalAmountPaid: 0,
  }
  let recentUsers: DashboardUser[] = []
  let bookings: DashboardBooking[] = []
  let loadError = false

  try {
    ;[userStats, packageCount, bookingStats, recentUsers, bookings] =
      await Promise.all([
        getUserStats(),
        getPackageCount(),
        getBookingStats(),
        listUsers().then((users) => users.slice(0, 5)),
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
          Admin Workspace
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">
          Welcome back, {firstName}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Platform-wide accounts, roles, packages, and bookings at a glance.
        </p>
      </div>

      {loadError ? (
        <EmptyState
          tone="error"
          title="Unable to load dashboard data"
          description="We could not read the platform records right now. Please refresh the page."
        />
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Users" value={userStats.totalUsers} icon={Users} />
        <StatCard
          label="Total Customers"
          value={userStats.totalCustomers}
          icon={UserRound}
        />
        <StatCard
          label="Total Catering Managers"
          value={userStats.totalManagers}
          icon={UserCog}
        />
        <StatCard label="Total Packages" value={packageCount} icon={Package} />
        <StatCard
          label="Total Bookings"
          value={bookingStats.totalBookings}
          icon={CalendarDays}
        />
        <StatCard
          label="Total Revenue"
          value={formatAmount(bookingStats.totalAmountPaid)}
          icon={DollarSign}
          hint="Based on recorded payments"
        />
      </div>

      <UsersTable
        users={recentUsers}
        currentUserId={session.user.id}
        title="Recent Users"
        description="Accounts registered on CaterPro, from the user database collection"
        viewAllHref="/dashboard/Admin/manage-users"
      />

      <RecentBookingsTable
        bookings={bookings}
        showCustomer
        viewAllHref="/dashboard/Admin/manage-bookings"
        emptyDescription="No booking records exist in the database yet. Booking management will appear here once the booking feature is available."
      />
    </div>
  )
}
