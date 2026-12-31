import { ObjectId, type Document } from "mongodb"

import { cateringDb } from "@/lib/auth"
import type { Role } from "@/lib/rbac"

export type DashboardUser = {
  id: string
  name: string
  email: string
  phone: string | null
  image: string | null
  role: string
  createdAt: string | null
}

export type DashboardBooking = {
  id: string
  customerName: string
  packageName: string
  eventDate: string
  guestCount: number | null
  totalAmount: number | null
  status: string
}

export type UserStats = {
  totalUsers: number
  totalCustomers: number
  totalManagers: number
  totalAdmins: number
}

export type BookingStats = {
  totalBookings: number
  pendingRequests: number
  confirmedBookings: number
  completedEvents: number
  totalAmountPaid: number
}

function text(value: unknown, fallback = "—"): string {
  if (typeof value === "string" && value.trim()) return value.trim()
  if (value instanceof Date) return value.toISOString()
  return fallback
}

function numberOrNull(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value
  return null
}

function idString(value: unknown): string {
  if (value instanceof ObjectId) return value.toHexString()
  return text(value, "")
}

function dateString(value: unknown): string | null {
  if (value instanceof Date) return value.toISOString()
  if (typeof value === "string" && value.trim()) return value.trim()
  return null
}

function mapUser(doc: Document): DashboardUser {
  return {
    id: idString(doc._id),
    name: text(doc.name, "Unnamed user"),
    email: text(doc.email, ""),
    phone: typeof doc.phone === "string" && doc.phone.trim() ? doc.phone : null,
    image: typeof doc.image === "string" && doc.image.trim() ? doc.image : null,
    role: text(doc.role, "Customer"),
    createdAt: dateString(doc.createdAt),
  }
}

function mapBooking(doc: Document): DashboardBooking {
  return {
    id: idString(doc._id),
    customerName: text(doc.customerName),
    packageName: text(doc.packageName),
    eventDate: text(doc.eventDate),
    guestCount: numberOrNull(doc.guestCount),
    totalAmount: numberOrNull(doc.totalAmount),
    status: text(doc.status, "Pending"),
  }
}

export async function getUserStats(): Promise<UserStats> {
  const users = cateringDb.collection("user")
  const [totalUsers, totalCustomers, totalManagers, totalAdmins] =
    await Promise.all([
      users.countDocuments(),
      users.countDocuments({ role: "Customer" }),
      users.countDocuments({ role: "Catering Manager" }),
      users.countDocuments({ role: "Admin" }),
    ])

  return { totalUsers, totalCustomers, totalManagers, totalAdmins }
}

export async function listUsers(role?: Role): Promise<DashboardUser[]> {
  const filter = role ? { role } : {}
  const docs = await cateringDb
    .collection("user")
    .find(filter, {
      projection: {
        name: 1,
        email: 1,
        phone: 1,
        image: 1,
        role: 1,
        createdAt: 1,
      },
    })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray()

  return docs.map(mapUser)
}

export async function getPackageCount(): Promise<number> {
  return cateringDb.collection("package").countDocuments()
}

export async function getBookingStats(
  filter: Record<string, unknown> = {}
): Promise<BookingStats> {
  const bookings = cateringDb.collection("booking")
  const payments = cateringDb.collection("payment")

  const [totalBookings, pendingRequests, confirmedBookings, completedEvents, paid] =
    await Promise.all([
      bookings.countDocuments(filter),
      bookings.countDocuments({ ...filter, status: "Pending" }),
      bookings.countDocuments({ ...filter, status: "Confirmed" }),
      bookings.countDocuments({ ...filter, status: "Completed" }),
      payments
        .aggregate<{ total: number }>([
          { $match: filter },
          { $group: { _id: null, total: { $sum: "$amountPaid" } } },
        ])
        .next(),
    ])

  return {
    totalBookings,
    pendingRequests,
    confirmedBookings,
    completedEvents,
    totalAmountPaid: numberOrNull(paid?.total) ?? 0,
  }
}

export async function getRecentBookings(
  filter: Record<string, unknown> = {},
  limit = 5
): Promise<DashboardBooking[]> {
  const docs = await cateringDb
    .collection("booking")
    .find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray()

  return docs.map(mapBooking)
}
