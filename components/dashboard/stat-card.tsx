import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type StatAccent = "emerald" | "amber" | "sky" | "rose" | "violet" | "slate"

const ACCENT_STYLES: Record<StatAccent, string> = {
  emerald: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  sky: "bg-sky-50 text-sky-700",
  rose: "bg-rose-50 text-rose-700",
  violet: "bg-violet-50 text-violet-700",
  slate: "bg-slate-100 text-slate-700",
}

type StatCardProps = {
  label: string
  value: string | number
  icon: LucideIcon
  accent?: StatAccent
  hint?: string
  className?: string
}

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = "emerald",
  hint,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "flex h-full min-h-44 flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6",
        className
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            {label}
          </p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
        </div>
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg",
            ACCENT_STYLES[accent]
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
      {hint ? (
        <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
