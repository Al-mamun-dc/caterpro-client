"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "@base-ui/react/menu"
import { ChevronDown, LogOut, UserRound } from "lucide-react"

import { SidebarTrigger } from "@/components/ui/sidebar"
import { useDashboardLogout } from "@/components/dashboard/use-dashboard-logout"
import { ROLE_DASHBOARD_PATH, ROLE_LABEL, getDashboardTitle } from "@/lib/dashboard-nav"
import type { Role } from "@/lib/rbac"

type HeaderUser = {
  name: string
  email: string
  image: string | null
  role: Role
}

function Avatar({ user }: { user: HeaderUser }) {
  const initial = (user.name || user.email || "U").slice(0, 1).toUpperCase()
  return (
    <span className="inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-50 text-sm font-semibold text-emerald-700 ring-1 ring-slate-200">
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- arbitrary user avatar URLs are not configured in next.config.ts
        <img
          src={user.image}
          alt={user.name || "Profile"}
          className="size-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        initial
      )}
    </span>
  )
}

export function DashboardHeader({ user }: { user: HeaderUser }) {
  const pathname = usePathname()
  const { logout, loggingOut } = useDashboardLogout()
  const title = getDashboardTitle(pathname, user.role)

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 backdrop-blur-md sm:px-6">
      <SidebarTrigger className="text-slate-600 hover:bg-slate-100 hover:text-slate-900" />
      <span className="h-5 w-px bg-slate-200" aria-hidden="true" />
      <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
        {title}
      </h1>

      <div className="ml-auto flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="max-w-40 truncate text-sm font-semibold text-slate-900">
            {user.name || "Account"}
          </p>
          <p className="text-xs font-medium text-emerald-700">
            {ROLE_LABEL[user.role]}
          </p>
        </div>

        <Menu.Root>
          <Menu.Trigger
            render={
              <button
                type="button"
                aria-label="Open dashboard profile menu"
                disabled={loggingOut}
                className="flex items-center gap-2 rounded-full py-1 pr-1.5 pl-1 text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              />
            }
          >
            <Avatar user={user} />
            <ChevronDown className="hidden size-4 text-slate-500 sm:block" aria-hidden="true" />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner sideOffset={10} align="end" className="z-50">
              <Menu.Popup className="min-w-56 origin-top rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg outline-none">
                <div className="flex items-center gap-3 px-2.5 py-2">
                  <Avatar user={user} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {user.name || "Account"}
                    </p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <p className="mt-0.5 text-xs font-medium text-emerald-700">
                      {ROLE_LABEL[user.role]}
                    </p>
                  </div>
                </div>
                <Menu.Separator className="my-1 h-px bg-slate-200" />
                <Menu.Item
                  render={
                    <Link href={`${ROLE_DASHBOARD_PATH[user.role]}/profile`} />
                  }
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-slate-900 outline-none data-[highlighted]:bg-emerald-50 data-[highlighted]:text-emerald-800"
                >
                  <UserRound className="size-4 text-emerald-700" aria-hidden="true" />
                  Profile
                </Menu.Item>
                <Menu.Separator className="my-1 h-px bg-slate-200" />
                <Menu.Item
                  onClick={logout}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-rose-700 outline-none data-[highlighted]:bg-rose-50"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  {loggingOut ? "Logging out…" : "Log out"}
                </Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>
    </header>
  )
}
