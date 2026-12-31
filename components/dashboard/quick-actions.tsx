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
      <h2 className="text-base font-semibold text-[#143D2B]">Quick Actions</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {actions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className="group flex items-start gap-3 rounded-xl border border-[#143D2B]/10 bg-white p-5 shadow-[0_1px_3px_rgba(20,61,43,0.04)] transition-colors hover:border-[#B68C45]/50 hover:bg-[#FBF9F5]"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#143D2B]/8 text-[#143D2B]">
              <action.icon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#143D2B]">
                  {action.label}
                </span>
                <ArrowUpRight
                  className="size-4 text-[#B68C45] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-[#6C776F]">
                {action.description}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
