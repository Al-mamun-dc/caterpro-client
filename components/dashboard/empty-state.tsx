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
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#143D2B]/20 bg-white/70 px-6 py-12 text-center">
      <span
        className={
          tone === "error"
            ? "flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-700"
            : "flex size-12 items-center justify-center rounded-full bg-[#143D2B]/8 text-[#143D2B]"
        }
      >
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-[#143D2B]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#6C776F]">{description}</p>
      {action ? (
        <Button
          nativeButton={false}
          render={<Link href={action.href} />}
          size="sm"
          className="mt-5 rounded-lg bg-[#143D2B] px-4 text-[#FBF9F5] transition-colors hover:bg-[#0F3123] hover:text-[#FBF9F5]"
        >
          {action.label}
        </Button>
      ) : null}
    </div>
  )
}
