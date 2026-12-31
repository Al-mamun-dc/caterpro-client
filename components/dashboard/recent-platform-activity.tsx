import {
  BadgeCheck,
  CalendarCheck2,
  ClipboardList,
  Clock3,
  Package,
  UserPlus,
  type LucideIcon,
} from "lucide-react"

import { EmptyState } from "@/components/dashboard/empty-state"
import type { PlatformActivityItem, PlatformActivityType } from "@/lib/dashboard-data"
import { formatBDT, formatDateTime } from "@/lib/dashboard-format"

const ACTIVITY_STYLE: Record<
  PlatformActivityType,
  { icon: LucideIcon; badge: string }
> = {
  registration: { icon: UserPlus, badge: "bg-sky-50 text-sky-700" },
  package: { icon: Package, badge: "bg-violet-50 text-violet-700" },
  "booking-request": { icon: ClipboardList, badge: "bg-amber-50 text-amber-700" },
  "completed-event": { icon: CalendarCheck2, badge: "bg-sky-50 text-sky-700" },
  payment: { icon: BadgeCheck, badge: "bg-emerald-50 text-emerald-700" },
}

export function RecentPlatformActivity({
  items,
}: {
  items: PlatformActivityItem[]
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4 sm:px-6 sm:py-5">
        <h2 className="text-base font-semibold text-slate-900">
          Recent Platform Activity
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Registrations, packages, bookings, completed events, and successful
          payments recorded in the database
        </p>
      </div>

      {items.length === 0 ? (
        <div className="p-5 sm:p-6">
          <EmptyState
            icon={Clock3}
            title="No recent platform activity"
            description="User registrations, new packages, booking requests, completed events, and successful payments will appear here as records are created in the database."
          />
        </div>
      ) : (
        <ul className="divide-y divide-slate-200">
          {items.map((item) => {
            const { icon: Icon, badge } = ACTIVITY_STYLE[item.type]
            return (
              <li
                key={item.id}
                className="flex flex-wrap items-start gap-3 px-5 py-3.5 sm:px-6"
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${badge}`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-600">
                    {item.description}
                  </p>
                </div>
                <div className="ml-12 flex shrink-0 flex-col items-start gap-1 sm:ml-0 sm:items-end">
                  {item.amount !== null ? (
                    <span className="text-sm font-semibold text-emerald-700 tabular-nums">
                      {formatBDT(item.amount)}
                    </span>
                  ) : null}
                  <span className="text-xs text-slate-500">
                    {formatDateTime(item.timestamp)}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
