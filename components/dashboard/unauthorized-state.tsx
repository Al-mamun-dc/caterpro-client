import Link from "next/link"
import { ShieldAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ROLE_DASHBOARD_PATH } from "@/lib/dashboard-nav"
import type { Role } from "@/lib/rbac"

type DashboardUnauthorizedProps = {
  role?: Role | null
  from?: string
}

export function DashboardUnauthorized({
  role,
  from,
}: DashboardUnauthorizedProps) {
  const homeHref = role ? ROLE_DASHBOARD_PATH[role] : "/"

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-md">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-rose-50 text-rose-700">
          <ShieldAlert className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-xl font-semibold text-slate-900">
          Access Denied
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          You do not have permission to view{" "}
          {from ? <span className="font-medium text-slate-900">{from}</span> : "this page"}
          . Your account role only grants access to authorized dashboard areas.
        </p>
        {role ? (
          <p className="mt-3 text-xs font-medium text-emerald-700">
            Signed in as {role}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            nativeButton={false}
            render={<Link href={homeHref} />}
            size="sm"
            className="rounded-lg bg-emerald-600 px-4 text-white hover:bg-emerald-700 hover:text-white"
          >
            {role ? "Go to My Dashboard" : "Return Home"}
          </Button>
        </div>
      </div>
    </div>
  )
}
