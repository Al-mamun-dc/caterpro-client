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
  paymentStatus?: string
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

export type ManagerOverview = {
  totalPackages: number
  totalBookingRequests: number
  confirmedBookings: number
  completedEvents: number
  completedEventsAwaitingPayment: number
  totalRevenueReceived: number
  successfulTransactions: number
  recentBookings: DashboardBooking[]
}

/**
 * Fields that identify the owning Catering Manager on package/booking/payment
 * documents. An explicit ownership field is required before any record is
 * counted, so managers can never see another manager's business data.
 */
const MANAGER_ID_FIELDS = [
  "managerId",
  "cateringManagerId",
  "assignedManagerId",
] as const

/** Only settled payment statuses are counted as received revenue. */
const SUCCESSFUL_PAYMENT_STATUSES = [
  "Successful",
  "success",
  "succeeded",
  "paid",
  "Paid",
  "Completed",
  "completed",
] as const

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

function mapBooking(doc: Document, paymentStatus?: string): DashboardBooking {
  return {
    id: idString(doc._id),
    customerName: text(doc.customerName),
    packageName: text(doc.packageName),
    eventDate: text(doc.eventDate),
    guestCount: numberOrNull(doc.guestCount),
    totalAmount: numberOrNull(doc.totalAmount ?? doc.amount ?? doc.totalPrice),
    status: text(doc.status, "Pending"),
    ...(paymentStatus ? { paymentStatus } : {}),
  }
}

function managerValues(managerId: string): Array<string | ObjectId> {
  return ObjectId.isValid(managerId)
    ? [new ObjectId(managerId), managerId]
    : [managerId]
}

export function managerOwnershipFilter(managerId: string): Record<string, unknown> {
  return {
    $or: MANAGER_ID_FIELDS.map((field) => ({
      [field]: { $in: managerValues(managerId) },
    })),
  }
}

function combineFilters(
  filters: Array<Record<string, unknown>>
): Record<string, unknown> {
  return filters.length === 1 ? filters[0] : { $and: filters }
}

function requiredAmount(doc: Document): number | null {
  const amount = numberOrNull(doc.totalAmount ?? doc.amount ?? doc.totalPrice)
  return amount !== null && amount > 0 ? amount : null
}

function receivedAmount(doc: Document): number {
  return numberOrNull(doc.amountPaid ?? doc.amount) ?? 0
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

  return docs.map((doc) => mapBooking(doc))
}

/**
 * Builds the manager's successful-payment filter: a payment must either belong
 * directly to this manager or reference one of this manager's bookings.
 */
function successfulPaymentFilter(
  managerId: string,
  bookingIds: Array<string | ObjectId>
): Record<string, unknown> {
  return combineFilters([
    { status: { $in: [...SUCCESSFUL_PAYMENT_STATUSES] } },
    {
      $or: [
        managerOwnershipFilter(managerId),
        { bookingId: { $in: bookingIds } },
        { eventId: { $in: bookingIds } },
      ],
    },
  ])
}

/** Aggregates successful payments per booking reference. */
async function getPaidAmountsByBooking(
  managerId: string,
  bookingIds: Array<string | ObjectId>
): Promise<{ totalRevenue: number; successfulTransactions: number; byBooking: Map<string, number> }> {
  const payments = cateringDb.collection("payment")
  const filter = successfulPaymentFilter(managerId, bookingIds)

  const [summary, docs] = await Promise.all([
    payments
      .aggregate<{ total: number; count: number }>([
        { $match: filter },
        { $addFields: { received: { $ifNull: ["$amountPaid", "$amount"] } } },
        {
          $group: {
            _id: null,
            total: { $sum: "$received" },
            count: { $sum: 1 },
          },
        },
      ])
      .next(),
    payments.find(filter, {
      projection: { bookingId: 1, eventId: 1, amountPaid: 1, amount: 1 },
    }).toArray(),
  ])

  const byBooking = new Map<string, number>()
  for (const doc of docs) {
    const reference = idString(doc.bookingId ?? doc.eventId)
    if (!reference) continue
    byBooking.set(
      reference,
      (byBooking.get(reference) ?? 0) + receivedAmount(doc)
    )
  }

  return {
    totalRevenue: numberOrNull(summary?.total) ?? 0,
    successfulTransactions: numberOrNull(summary?.count) ?? 0,
    byBooking,
  }
}

function resolvePaymentStatus(
  paid: number,
  required: number | null
): string {
  if (required === null) return "Not Set"
  if (paid >= required) return "Paid"
  if (paid > 0) return "Partial"
  return "Unpaid"
}

/**
 * Returns manager-scoped overview metrics computed strictly from MongoDB.
 * All filters are derived from the authenticated manager's session ID.
 */
export async function getManagerOverview(
  managerId: string
): Promise<ManagerOverview> {
  const owner = managerOwnershipFilter(managerId)

  const [totalPackages, bookingDocs] = await Promise.all([
    cateringDb.collection("package").countDocuments(owner),
    cateringDb
      .collection("booking")
      .find(owner)
      .sort({ createdAt: -1 })
      .toArray(),
  ])

  const bookingIds = bookingDocs.map((doc) => doc._id as string | ObjectId)
  const { totalRevenue, successfulTransactions, byBooking } =
    await getPaidAmountsByBooking(managerId, bookingIds)

  let confirmedBookings = 0
  let completedEvents = 0
  let completedEventsAwaitingPayment = 0

  for (const doc of bookingDocs) {
    const status = text(doc.status, "")
    if (status === "Confirmed") confirmedBookings += 1
    if (status !== "Completed") continue

    completedEvents += 1
    const required = requiredAmount(doc)
    if (required === null) continue
    const paid = byBooking.get(idString(doc._id)) ?? 0
    if (paid < required) completedEventsAwaitingPayment += 1
  }

  const recentBookings = bookingDocs.slice(0, 5).map((doc) => {
    const required = requiredAmount(doc)
    const paid = byBooking.get(idString(doc._id)) ?? 0
    return mapBooking(doc, resolvePaymentStatus(paid, required))
  })

  return {
    totalPackages,
    totalBookingRequests: bookingDocs.length,
    confirmedBookings,
    completedEvents,
    completedEventsAwaitingPayment,
    totalRevenueReceived: totalRevenue,
    successfulTransactions,
    recentBookings,
  }
}

export async function getManagerBookings(
  managerId: string,
  status?: string,
  limit = 50
): Promise<DashboardBooking[]> {
  const filters: Array<Record<string, unknown>> = [managerOwnershipFilter(managerId)]
  if (status) filters.push({ status })

  const docs = await cateringDb
    .collection("booking")
    .find(combineFilters(filters))
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray()

  const bookingIds = docs.map((doc) => doc._id as string | ObjectId)
  const { byBooking } = await getPaidAmountsByBooking(managerId, bookingIds)

  return docs.map((doc) => {
    const required = requiredAmount(doc)
    const paid = byBooking.get(idString(doc._id)) ?? 0
    return mapBooking(doc, resolvePaymentStatus(paid, required))
  })
}

export async function getManagerPackageCount(managerId: string): Promise<number> {
  return cateringDb
    .collection("package")
    .countDocuments(managerOwnershipFilter(managerId))
}
