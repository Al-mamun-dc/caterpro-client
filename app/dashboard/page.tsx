import { redirect } from "next/navigation"

import { getServerSession, isRole } from "@/lib/rbac"
import { getRoleDashboardPath } from "@/lib/dashboard-nav"

export const dynamic = "force-dynamic"

export default async function DashboardIndexPage() {
  const session = await getServerSession()
  if (!session?.user) {
    redirect("/sign-in?callbackURL=/dashboard")
  }
  if (!isRole(session.user.role)) {
    redirect("/dashboard/unauthorized")
  }
  redirect(getRoleDashboardPath(session.user.role))
}
