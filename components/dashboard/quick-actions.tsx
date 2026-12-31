import Link from "next/link"
import { ArrowUpRight, type LucideIcon } from "lucide-react"

export type QuickAction = {
  label: string
  description: string
  href: string
  icon: LucideIcon
}

export function QuickActions({ actions }: { actions: readonly QuickAction[] }) {
  return (
    <section>
      <h2 className="text-base font-semibold text-slate-900">Quick Actions</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {actions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-emerald-600/50 hover:bg-slate-50"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <action.icon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {action.label}
                </span>
                <ArrowUpRight
                  className="size-4 text-emerald-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-slate-500">
                {action.description}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
