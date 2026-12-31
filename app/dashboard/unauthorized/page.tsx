import { DashboardUnauthorized } from "@/components/dashboard/unauthorized-state"
import { getServerSession, isRole } from "@/lib/rbac"

export const dynamic = "force-dynamic"

export default async function DashboardUnauthorizedPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>
}) {
  const [{ from }, session] = await Promise.all([
    searchParams,
    getServerSession(),
  ])
  const role = session?.user && isRole(session.user.role) ? session.user.role : null

  return <DashboardUnauthorized role={role} from={from} />
}
