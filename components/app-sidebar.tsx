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

export function AppSidebar({ user }: { user: SidebarUser }) {
  const pathname = usePathname()
  const { logout, loggingOut } = useDashboardLogout()
  const items = DASHBOARD_NAV[user.role]
  const profileHref = `${ROLE_DASHBOARD_PATH[user.role]}/profile`
  const normalizedPath = pathname.split("?")[0].toLowerCase()

  return (
    <Sidebar collapsible="icon" className="border-r border-[#143D2B]/10 bg-[#FBF9F5]">
      <SidebarHeader className="border-b border-[#143D2B]/10 px-3 py-4">
        <div className="group-data-[collapsible=icon]:hidden">
          <Brand />
          <p className="mt-3 px-1 text-[11px] font-semibold tracking-[0.14em] text-[#6C776F] uppercase">
            {ROLE_LABEL[user.role]} Workspace
          </p>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Dashboard</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active = normalizedPath === item.href.toLowerCase()
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={<Link href={item.href} />}
                      isActive={active}
                      tooltip={item.label}
                      className={cn(
                        "h-10 rounded-lg text-[#4A5750] hover:bg-[#143D2B]/6 hover:text-[#143D2B]",
                        "data-active:bg-[#143D2B]/10 data-active:font-semibold data-active:text-[#143D2B]"
                      )}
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

      <SidebarSeparator />

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href={profileHref} />}
              isActive={normalizedPath === profileHref.toLowerCase()}
              tooltip="Profile"
              className={cn(
                "h-10 rounded-lg text-[#4A5750] hover:bg-[#143D2B]/6 hover:text-[#143D2B]",
                "data-active:bg-[#143D2B]/10 data-active:font-semibold data-active:text-[#143D2B]"
              )}
            >
              <UserRound aria-hidden="true" />
              <span className="min-w-0 truncate">
                {user.name || "My Profile"}
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={logout}
              disabled={loggingOut}
              tooltip="Log out"
              className="h-10 cursor-pointer rounded-lg text-[#8B3A2B] hover:bg-[#8B3A2B]/10 hover:text-[#8B3A2B]"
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
