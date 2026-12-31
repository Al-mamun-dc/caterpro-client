import {
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  Package,
  Users,
  UserCog,
  UtensilsCrossed,
  UserRound,
  type LucideIcon,
} from "lucide-react"

import type { Role } from "@/lib/roles"

export type DashboardNavItem = {
  label: string
  href: string
  section: string
  icon: LucideIcon
}

export const ROLE_DASHBOARD_PATH: Record<Role, string> = {
  Customer: "/dashboard/Customer",
  "Catering Manager": "/dashboard/Catering-Manager",
  Admin: "/dashboard/Admin",
}

export const ROLE_LABEL: Record<Role, string> = {
  Customer: "Customer",
  "Catering Manager": "Catering Manager",
  Admin: "Admin",
}

export const DASHBOARD_NAV: Record<Role, readonly DashboardNavItem[]> = {
  Customer: [
    {
      label: "Overview",
      href: "/dashboard/Customer",
      section: "overview",
      icon: LayoutDashboard,
    },
    {
      label: "My Bookings",
      href: "/dashboard/Customer/my-bookings",
      section: "my-bookings",
      icon: CalendarDays,
    },
    {
      label: "My Profile",
      href: "/dashboard/Customer/profile",
      section: "profile",
      icon: UserRound,
    },
  ],
  "Catering Manager": [
    {
      label: "Overview",
      href: "/dashboard/Catering-Manager",
      section: "overview",
      icon: LayoutDashboard,
    },
    {
      label: "Manage Packages",
      href: "/dashboard/Catering-Manager/manage-packages",
      section: "manage-packages",
      icon: Package,
    },
    {
      label: "Manage Menus",
      href: "/dashboard/Catering-Manager/manage-menus",
      section: "manage-menus",
      icon: UtensilsCrossed,
    },
    {
      label: "Booking Requests",
      href: "/dashboard/Catering-Manager/booking-requests",
      section: "booking-requests",
      icon: ClipboardList,
    },
    {
      label: "Confirmed Bookings",
      href: "/dashboard/Catering-Manager/confirmed-bookings",
      section: "confirmed-bookings",
      icon: CalendarCheck2,
    },
    {
      label: "Completed Events",
      href: "/dashboard/Catering-Manager/completed-events",
      section: "completed-events",
      icon: CheckCircle2,
    },
    {
      label: "Profile",
      href: "/dashboard/Catering-Manager/profile",
      section: "profile",
      icon: UserRound,
    },
  ],
  Admin: [
    {
      label: "Overview",
      href: "/dashboard/Admin",
      section: "overview",
      icon: LayoutDashboard,
    },
    {
      label: "Manage Users",
      href: "/dashboard/Admin/manage-users",
      section: "manage-users",
      icon: Users,
    },
    {
      label: "Manage Catering Managers",
      href: "/dashboard/Admin/manage-catering-managers",
      section: "manage-catering-managers",
      icon: UserCog,
    },
    {
      label: "Manage Customers",
      href: "/dashboard/Admin/manage-customers",
      section: "manage-customers",
      icon: UserRound,
    },
    {
      label: "Manage Packages",
      href: "/dashboard/Admin/manage-packages",
      section: "manage-packages",
      icon: Package,
    },
    {
      label: "Manage Bookings",
      href: "/dashboard/Admin/manage-bookings",
      section: "manage-bookings",
      icon: CalendarClock,
    },
    {
      label: "Profile",
      href: "/dashboard/Admin/profile",
      section: "profile",
      icon: UserRound,
    },
  ],
}

export function getRoleDashboardPath(role: string | null | undefined): string {
  if (role && role in ROLE_DASHBOARD_PATH) {
    return ROLE_DASHBOARD_PATH[role as Role]
  }
  return "/dashboard"
}

export function getNavItem(
  role: Role,
  section: string
): DashboardNavItem | undefined {
  return DASHBOARD_NAV[role].find((item) => item.section === section)
}

export function getDashboardTitle(pathname: string, role: Role): string {
  const normalized = pathname.split("?")[0].toLowerCase()
  if (normalized === "/dashboard/unauthorized") return "Access Denied"
  if (normalized === "/dashboard") return "Dashboard"

  const base = ROLE_DASHBOARD_PATH[role].toLowerCase()
  if (normalized === base) return `${ROLE_LABEL[role]} Dashboard`

  const match = DASHBOARD_NAV[role].find(
    (item) => item.href.toLowerCase() === normalized
  )
  return match?.label ?? "Dashboard"
}
