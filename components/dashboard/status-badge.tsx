import { cn } from "@/lib/utils"

const STATUS_STYLES: Record<string, string> = {
  Pending: "bg-amber-50 text-amber-800 ring-amber-200",
  Confirmed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Completed: "bg-sky-50 text-sky-800 ring-sky-200",
  Cancelled: "bg-rose-50 text-rose-800 ring-rose-200",
  Paid: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Successful: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Unpaid: "bg-rose-50 text-rose-800 ring-rose-200",
  Failed: "bg-rose-50 text-rose-800 ring-rose-200",
  Partial: "bg-amber-50 text-amber-800 ring-amber-200",
  Refunded: "bg-slate-100 text-slate-700 ring-slate-200",
  "Not Set": "bg-slate-100 text-slate-600 ring-slate-200",
}

export function StatusBadge({ status }: { status: string }) {
  const style =
    STATUS_STYLES[status] ??
    "bg-slate-100 text-slate-600 ring-slate-200"

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        style
      )}
    >
      {status}
    </span>
  )
}
