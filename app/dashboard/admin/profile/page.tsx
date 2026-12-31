import { redirect } from "next/navigation"

export const dynamic = "force-dynamic"

/** Backward-compatible alias redirecting to the canonical admin profile. */
export default function LegacyAdminProfilePage() {
  redirect("/dashboard/admin/profile")
}
