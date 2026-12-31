import Link from "next/link"
import { Inbox, type LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

type EmptyStateProps = {
  title: string
  description: string
  icon?: LucideIcon
  action?: { label: string; href: string }
  tone?: "default" | "error"
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  action,
  tone = "default",
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <span
        className={
          tone === "error"
            ? "flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-700"
            : "flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"
        }
      >
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-500">{description}</p>
      {action ? (
        <Button
          nativeButton={false}
          render={<Link href={action.href} />}
          size="sm"
          className="mt-5 rounded-lg bg-emerald-600 px-4 text-white transition-colors hover:bg-emerald-700 hover:text-white"
        >
          {action.label}
        </Button>
      ) : null}
    </div>
  )
}
