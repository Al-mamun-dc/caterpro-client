import { notFound, redirect } from "next/navigation"

export const dynamic = "force-dynamic"

const SECTIONS = [
  "manage-users",
  "manage-catering-managers",
  "manage-customers",
  "manage-packages",
  "manage-bookings",
] as const

/** Backward-compatible alias redirecting to the canonical admin section. */
export default async function LegacyAdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  const { section } = await params
  if (!(SECTIONS as readonly string[]).includes(section)) notFound()
  redirect(`/dashboard/admin/${section}`)
}
