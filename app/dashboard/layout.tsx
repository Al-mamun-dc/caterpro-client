import { redirect } from "next/navigation"

import { AppSidebar } from "@/components/app-sidebar"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardUnauthorized } from "@/components/dashboard/unauthorized-state"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { getServerSession, isRole } from "@/lib/rbac"

export const dynamic = "force-dynamic"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession()
  if (!session?.user) {
    redirect("/sign-in?callbackURL=/dashboard")
  }

  const role = session.user.role
  if (!isRole(role)) {
    return <DashboardUnauthorized />
  }

  const user = {
    name: session.user.name,
    email: session.user.email,
    image: session.user.image ?? null,
    role,
  }

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset className="min-w-0">
        <DashboardHeader user={user} />
        <div className="flex-1 bg-[#FBF9F5]/60 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
