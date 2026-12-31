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
  showCustomer?: boolean
  emptyTitle?: string
  emptyDescription?: string
}

export function RecentBookingsTable({
  bookings,
  title = "Recent Bookings",
  viewAllHref,
  showCustomer = false,
  emptyTitle = "No bookings yet",
  emptyDescription = "Bookings will appear here once records are available in the database.",
}: RecentBookingsTableProps) {
  return (
    <section className="rounded-xl border border-[#143D2B]/10 bg-white shadow-[0_1px_3px_rgba(20,61,43,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#143D2B]/10 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-[#143D2B]">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-[#6C776F]">
            Latest booking records from the database
          </p>
        </div>
        {viewAllHref ? (
          <Button
            nativeButton={false}
            render={<Link href={viewAllHref} />}
            variant="outline"
            size="sm"
            className="rounded-lg border-[#143D2B]/20 text-xs font-medium text-[#143D2B] hover:bg-[#143D2B]/5"
          >
            View All Bookings
          </Button>
        ) : null}
      </div>

      {bookings.length === 0 ? (
        <div className="p-5">
          <EmptyState title={emptyTitle} description={emptyDescription} />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-[#FBF9F5] text-xs font-medium tracking-wide text-[#6C776F] uppercase">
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
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#143D2B]/8">
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-[#FBF9F5]/70">
                  <td className="px-5 py-3.5 font-mono text-xs text-[#4A5750]">
                    {booking.id.slice(-8)}
                  </td>
                  {showCustomer ? (
                    <td className="px-5 py-3.5 text-[#143D2B]">
                      {booking.customerName}
                    </td>
                  ) : null}
                  <td className="px-5 py-3.5 text-[#143D2B]">
                    {booking.packageName}
                  </td>
                  <td className="px-5 py-3.5 text-[#4A5750]">
                    {formatDate(booking.eventDate)}
                  </td>
                  <td className="px-5 py-3.5 tabular-nums text-[#4A5750]">
                    {booking.guestCount ?? "—"}
                  </td>
                  <td className="px-5 py-3.5 tabular-nums text-[#143D2B]">
                    {formatAmount(booking.totalAmount)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={booking.status} />
                  </td>
                  <td className="px-5 py-3.5">
                    {viewAllHref ? (
                      <Link
                        href={viewAllHref}
                        className="text-xs font-semibold text-[#143D2B] underline-offset-4 hover:text-[#B68C45] hover:underline"
                      >
                        View
                      </Link>
                    ) : (
                      <span className="text-xs text-[#6C776F]">—</span>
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
