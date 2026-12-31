import { notFound, redirect } from "next/navigation"

export const dynamic = "force-dynamic"

const SECTIONS = [
  "manage-packages",
  "manage-menus",
  "booking-requests",
  "confirmed-bookings",
  "completed-events",
] as const

/** Backward-compatible alias redirecting to the canonical manager section. */
export default async function LegacyManagerSectionPage({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  const { section } = await params
  if (!(SECTIONS as readonly string[]).includes(section)) notFound()
  redirect(`/dashboard/manager/${section}`)
}
