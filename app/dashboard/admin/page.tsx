import { redirect } from "next/navigation"

export const dynamic = "force-dynamic"

/** Backward-compatible alias for the canonical lowercase admin route. */
export default function LegacyAdminDashboardPage() {
  redirect("/dashboard/admin")
}
