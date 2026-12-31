import { redirect } from "next/navigation"

export const dynamic = "force-dynamic"

/** Backward-compatible alias for the assignment's canonical manager route. */
export default function LegacyManagerDashboardPage() {
  redirect("/dashboard/manager")
}
