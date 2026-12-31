import Link from "next/link"

import { EmptyState } from "@/components/dashboard/empty-state"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Button } from "@/components/ui/button"
import type { DashboardBooking } from "@/lib/dashboard-data"
import { formatAmount, formatDate } from "@/lib/dashboard-format"

type RecentBookingsTableProps = {
  bookings: DashboardBooking[]
  title?: string
  viewAllHref?: string
  viewAllLabel?: string
  showCustomer?: boolean
  showPaymentStatus?: boolean
  amountFormatter?: (value: number | null) => string
  emptyTitle?: string
  emptyDescription?: string
}

export function RecentBookingsTable({
  bookings,
  title = "Recent Bookings",
  viewAllHref,
  viewAllLabel = "View All Bookings",
  showCustomer = false,
  showPaymentStatus = false,
  amountFormatter = formatAmount,
  emptyTitle = "No bookings yet",
  emptyDescription = "Bookings will appear here once records are available in the database.",
}: RecentBookingsTableProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Latest booking records from the database
          </p>
        </div>
        {viewAllHref ? (
          <Button
            nativeButton={false}
            render={<Link href={viewAllHref} />}
            variant="outline"
            size="sm"
            className="rounded-lg border-emerald-200 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
          >
            {viewAllLabel}
          </Button>
        ) : null}
      </div>

      {bookings.length === 0 ? (
        <div className="p-5 sm:p-6">
          <EmptyState title={emptyTitle} description={emptyDescription} />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table
            className={`w-full text-left text-sm ${
              showPaymentStatus ? "min-w-[860px]" : "min-w-[720px]"
            }`}
          >
            <thead className="bg-slate-50 text-xs font-medium tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3 font-medium">Booking ID</th>
                {showCustomer ? (
                  <th className="px-5 py-3 font-medium">Customer Name</th>
                ) : null}
                <th className="px-5 py-3 font-medium">Package Name</th>
                <th className="px-5 py-3 font-medium">Event Date</th>
                <th className="px-5 py-3 font-medium">Guest Count</th>
                <th className="px-5 py-3 font-medium">Total Amount</th>
                <th className="px-5 py-3 font-medium">Booking Status</th>
                {showPaymentStatus ? (
                  <th className="px-5 py-3 font-medium">Payment Status</th>
                ) : null}
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                    {booking.id.slice(-8)}
                  </td>
                  {showCustomer ? (
                    <td className="px-5 py-3.5 text-slate-900">
                      {booking.customerName}
                    </td>
                  ) : null}
                  <td className="px-5 py-3.5 text-slate-900">
                    {booking.packageName}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {formatDate(booking.eventDate)}
                  </td>
                  <td className="px-5 py-3.5 tabular-nums text-slate-600">
                    {booking.guestCount ?? "—"}
                  </td>
                  <td className="px-5 py-3.5 tabular-nums text-slate-900">
                    {amountFormatter(booking.totalAmount)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={booking.status} />
                  </td>
                  {showPaymentStatus ? (
                    <td className="px-5 py-3.5">
                      <StatusBadge status={booking.paymentStatus ?? "Not Set"} />
                    </td>
                  ) : null}
                  <td className="px-5 py-3.5">
                    {viewAllHref ? (
                      <Link
                        href={viewAllHref}
                        className="text-xs font-semibold text-emerald-700 underline-offset-4 hover:text-emerald-800 hover:underline"
                      >
                        View
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-500">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
