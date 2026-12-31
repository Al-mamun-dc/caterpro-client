import { redirect } from "next/navigation"

export const dynamic = "force-dynamic"

/** Backward-compatible alias redirecting to the canonical manager profile. */
export default function LegacyManagerProfilePage() {
  redirect("/dashboard/manager/profile")
}
