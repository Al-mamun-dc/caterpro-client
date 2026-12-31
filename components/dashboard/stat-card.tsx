import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type StatCardProps = {
  label: string
  value: string | number
  icon: LucideIcon
  hint?: string
  className?: string
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[#143D2B]/10 bg-white p-5 shadow-[0_1px_3px_rgba(20,61,43,0.04)]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-[#6C776F] uppercase">
            {label}
          </p>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-[#143D2B] tabular-nums">
            {value}
          </p>
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#143D2B]/8 text-[#143D2B]">
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
      {hint ? (
        <p className="mt-3 text-xs text-[#6C776F]">{hint}</p>
      ) : null}
    </div>
  )
}
