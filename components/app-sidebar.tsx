"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LogOut, UserRound } from "lucide-react"

import { Brand } from "@/components/navbar"
import { useDashboardLogout } from "@/components/dashboard/use-dashboard-logout"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { DASHBOARD_NAV, ROLE_DASHBOARD_PATH, ROLE_LABEL } from "@/lib/dashboard-nav"
import type { Role } from "@/lib/rbac"
import { cn } from "@/lib/utils"

type SidebarUser = {
  name: string
  email: string
  role: Role
}

const NAV_BUTTON_CLASS = cn(
  "h-10 rounded-lg px-3 text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  "data-active:bg-emerald-600 data-active:font-semibold data-active:text-white",
  "data-active:hover:bg-emerald-700 data-active:hover:text-white",
  "data-active:[&_svg]:text-white"
)

export function AppSidebar({ user }: { user: SidebarUser }) {
  const pathname = usePathname()
  const { logout, loggingOut } = useDashboardLogout()
  const items = DASHBOARD_NAV[user.role]
  const profileHref = `${ROLE_DASHBOARD_PATH[user.role]}/profile`
  const normalizedPath = pathname.split("?")[0].toLowerCase()

  return (
    <Sidebar collapsible="icon" className="border-r border-slate-200 bg-white">
      <SidebarHeader className="border-b border-slate-200 px-3 py-4">
        <div className="group-data-[collapsible=icon]:hidden">
          <Brand />
          <p className="mt-4 px-1 text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
            {ROLE_LABEL[user.role]} Workspace
          </p>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-3">
        <SidebarGroup>
          <SidebarGroupLabel className="px-3 text-[11px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
            Dashboard
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="mt-1 space-y-1">
              {items.map((item) => {
                const active = normalizedPath === item.href.toLowerCase()
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={<Link href={item.href} />}
                      isActive={active}
                      tooltip={item.label}
                      className={NAV_BUTTON_CLASS}
                    >
                      <item.icon aria-hidden="true" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarSeparator className="bg-slate-200" />

      <SidebarFooter className="px-2 py-3">
        <div className="mb-2 hidden items-center gap-3 rounded-lg bg-slate-50 px-3 py-2.5 group-data-[collapsible=icon]:hidden">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-800">
            {(user.name || user.email || "U").slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user.name || "Account"}
            </p>
            <p className="truncate text-xs text-slate-500">
              {ROLE_LABEL[user.role]}
            </p>
          </div>
        </div>
        <SidebarMenu className="space-y-1">
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href={profileHref} />}
              isActive={normalizedPath === profileHref.toLowerCase()}
              tooltip="Profile"
              className={NAV_BUTTON_CLASS}
            >
              <UserRound aria-hidden="true" />
              <span className="min-w-0 truncate">My Profile</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={logout}
              disabled={loggingOut}
              tooltip="Log out"
              className="h-10 cursor-pointer rounded-lg px-3 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
            >
              <LogOut aria-hidden="true" />
              <span>{loggingOut ? "Logging out…" : "Log out"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
