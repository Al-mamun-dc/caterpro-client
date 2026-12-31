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
  managerName?: string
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

export type PlatformActivityType =
  | "registration"
  | "package"
  | "booking-request"
  | "completed-event"
  | "payment"

export type PlatformActivityItem = {
  id: string
  type: PlatformActivityType
  title: string
  description: string
  timestamp: string | null
  amount: number | null
}

export type AdminOverview = {
  totalCustomers: number
  totalManagers: number
  totalPackages: number
  totalBookings: number
  totalCompletedEvents: number
  totalRevenueReceived: number
  successfulTransactions: number
  activity: PlatformActivityItem[]
  recentBookings: DashboardBooking[]
}

/**
 * Fields that identify the owning Catering Manager on package/booking/payment
 * documents. An explicit ownership field is required before any record is
 * counted for a manager, so managers can never see another manager's data.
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

const SUCCESSFUL_PAYMENT_FILTER = {
  status: { $in: [...SUCCESSFUL_PAYMENT_STATUSES] },
}

const ACTIVITY_TIMESTAMP_FIELDS = [
  "createdAt",
  "created_at",
  "created",
  "timestamp",
  "paidAt",
  "paymentDate",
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

function activityTimestamp(doc: Document): string | null {
  for (const field of ACTIVITY_TIMESTAMP_FIELDS) {
    const value = dateString(doc[field])
    if (value && !Number.isNaN(new Date(value).getTime())) return value
  }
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

function mapBooking(
  doc: Document,
  paymentStatus?: string,
  managerName?: string
): DashboardBooking {
  return {
    id: idString(doc._id),
    customerName: text(doc.customerName),
    packageName: text(doc.packageName),
    eventDate: text(doc.eventDate),
    guestCount: numberOrNull(doc.guestCount),
    totalAmount: numberOrNull(doc.totalAmount ?? doc.amount ?? doc.totalPrice),
    status: text(doc.status, "Pending"),
    ...(managerName ? { managerName } : {}),
    ...(paymentStatus ? { paymentStatus } : {}),
  }
}

function managerValues(managerId: string): Array<string | ObjectId> {
  return ObjectId.isValid(managerId)
    ? [new ObjectId(managerId), managerId]
    : [managerId]
}

export function managerOwnershipFilter(
  managerId: string
): Record<string, unknown> {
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

function ownerValue(
  doc: Document
): { key: string; value: string | ObjectId } | null {
  for (const field of MANAGER_ID_FIELDS) {
    const value = doc[field]
    if (value === undefined || value === null) continue
    const key = idString(value)
    if (key) return { key, value: value as string | ObjectId }
  }
  return null
}

function ownerId(doc: Document): string | null {
  return ownerValue(doc)?.key ?? null
}

/**
 * Reads all settled payments matching a filter, deduplicated by payment _id so
 * no transaction can be counted twice. Shared by manager and admin revenue.
 */
async function getSuccessfulPayments(filter: Record<string, unknown> = {}) {
  const payments = cateringDb.collection("payment")
  const match = combineFilters([SUCCESSFUL_PAYMENT_FILTER, filter])

  const [docs, summary] = await Promise.all([
    payments
      .find(match, {
        projection: {
          bookingId: 1,
          eventId: 1,
          amountPaid: 1,
          amount: 1,
          status: 1,
          ...Object.fromEntries(ACTIVITY_TIMESTAMP_FIELDS.map((f) => [f, 1])),
        },
      })
      .toArray(),
    payments
      .aggregate<{ total: number; count: number }>([
        { $match: match },
        {
          $group: {
            _id: "$_id",
            received: { $first: { $ifNull: ["$amountPaid", "$amount"] } },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$received" },
            count: { $sum: 1 },
          },
        },
      ])
      .next(),
  ])

  return {
    docs,
    totalRevenue: numberOrNull(summary?.total) ?? 0,
    successfulTransactions: numberOrNull(summary?.count) ?? 0,
  }
}

/** Resolves user display names from Better Auth user _ids (string or ObjectId). */
async function getUserNamesById(
  ids: Array<string | ObjectId>
): Promise<Map<string, string>> {
  const variants = new Map<string, Array<string | ObjectId>>()
  for (const id of ids) {
    const key = idString(id)
    if (!key) continue
    const current = variants.get(key) ?? []
    if (typeof id === "string") {
      current.push(id)
      if (ObjectId.isValid(id)) current.push(new ObjectId(id))
    } else {
      current.push(id, id.toHexString())
    }
    variants.set(key, current)
  }

  const allIds = [...variants.values()].flat()
  if (allIds.length === 0) return new Map()

  const docs = await cateringDb
    .collection("user")
    .find({ _id: inIds(allIds) }, { projection: { name: 1 } })
    .toArray()

  const names = new Map<string, string>()
  for (const doc of docs) {
    const name = text(doc.name, "")
    if (!name) continue
    const key = idString(doc._id)
    names.set(key, name)
    if (ObjectId.isValid(key)) names.set(new ObjectId(key).toHexString(), name)
  }
  return names
}

function bookingReferenceIds(
  docs: Array<Document>
): Array<string | ObjectId> {
  return docs.map((doc) => doc._id as string | ObjectId)
}

function inIds(values: Array<string | ObjectId>): Record<string, unknown> {
  return { $in: values }
}

/** Maps booking IDs to the sum of successful payments linked to each booking. */
function paidAmountsByBooking(docs: Array<Document>): Map<string, number> {
  const byBooking = new Map<string, number>()
  for (const doc of docs) {
    const reference = idString(doc.bookingId ?? doc.eventId)
    if (!reference) continue
    byBooking.set(
      reference,
      (byBooking.get(reference) ?? 0) + receivedAmount(doc)
    )
  }
  return byBooking
}

/** Adds real manager/customer names and payment status to booking documents. */
async function enrichBookings(
  docs: Array<Document>,
  paidByBooking: Map<string, number>
): Promise<DashboardBooking[]> {
  const managerIds = new Map<string, string | ObjectId>()
  const customerIds = new Map<string, string | ObjectId>()
  const packageIds = new Map<string, string | ObjectId>()

  for (const doc of docs) {
    const owner = ownerValue(doc)
    if (owner) managerIds.set(owner.key, owner.value)
    for (const field of ["customerId", "userId", "user_id"] as const) {
      const value = doc[field]
      if (value !== undefined && value !== null) {
        const key = idString(value)
        if (key) customerIds.set(key, value as string | ObjectId)
      }
    }
    for (const field of ["packageId", "package_id"] as const) {
      const value = doc[field]
      if (value !== undefined && value !== null) {
        const key = idString(value)
        if (key) packageIds.set(key, value as string | ObjectId)
      }
    }
  }

  const packageDocs = packageIds.size
    ? await cateringDb
        .collection("package")
        .find({ _id: inIds([...packageIds.values()]) }, {
          projection: { name: 1, ...Object.fromEntries(MANAGER_ID_FIELDS.map((f) => [f, 1])) },
        })
        .toArray()
    : []

  const packageManagerIds = new Map<string, string | ObjectId>()
  const packageNames = new Map<string, string>()
  for (const pkg of packageDocs) {
    const key = idString(pkg._id)
    if (key) packageNames.set(key, text(pkg.name, ""))
    const owner = ownerValue(pkg)
    if (owner && key) {
      packageManagerIds.set(key, owner.value)
      managerIds.set(owner.key, owner.value)
    }
  }

  const userNames = await getUserNamesById([
    ...managerIds.values(),
    ...customerIds.values(),
  ])

  return docs.map((doc) => {
    const explicitManager = text(doc.managerName ?? doc.cateringManagerName, "")
    const owner = ownerId(doc)
    const pkgId = idString(doc.packageId ?? doc.package_id)
    const managerName =
      explicitManager ||
      (owner ? userNames.get(owner) ?? "" : "") ||
      (pkgId && packageManagerIds.has(pkgId)
        ? userNames.get(idString(packageManagerIds.get(pkgId))) ?? ""
        : "")

    const explicitCustomer = text(doc.customerName, "")
    const customerId = idString(doc.customerId ?? doc.userId ?? doc.user_id)
    const customerName =
      explicitCustomer !== "—"
        ? explicitCustomer
        : customerId
          ? userNames.get(customerId) ?? "—"
          : "—"

    const required = requiredAmount(doc)
    const paid = paidByBooking.get(idString(doc._id)) ?? 0

    return mapBooking(
      { ...doc, customerName, packageName: text(doc.packageName, pkgId ? packageNames.get(pkgId) ?? "—" : "—") },
      resolvePaymentStatus(paid, required),
      managerName || undefined
    )
  })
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

  const [totalBookings, pendingRequests, confirmedBookings, completedEvents, payments] =
    await Promise.all([
      bookings.countDocuments(filter),
      bookings.countDocuments({ ...filter, status: "Pending" }),
      bookings.countDocuments({ ...filter, status: "Confirmed" }),
      bookings.countDocuments({ ...filter, status: { $regex: /^completed$/i } }),
      getSuccessfulPayments(filter),
    ])

  return {
    totalBookings,
    pendingRequests,
    confirmedBookings,
    completedEvents,
    totalAmountPaid: payments.totalRevenue,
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
  return {
    $or: [
      managerOwnershipFilter(managerId),
      { bookingId: { $in: bookingIds } },
      { eventId: { $in: bookingIds } },
    ],
  }
}

/** Aggregates successful payments per booking reference. */
async function getPaidAmountsByBooking(
  managerId: string,
  bookingIds: Array<string | ObjectId>
): Promise<{
  totalRevenue: number
  successfulTransactions: number
  byBooking: Map<string, number>
}> {
  const { docs, totalRevenue, successfulTransactions } =
    await getSuccessfulPayments(
      successfulPaymentFilter(managerId, bookingIds)
    )

  return {
    totalRevenue,
    successfulTransactions,
    byBooking: paidAmountsByBooking(docs),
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

  const bookingIds = bookingReferenceIds(bookingDocs)
  const { totalRevenue, successfulTransactions, byBooking } =
    await getPaidAmountsByBooking(managerId, bookingIds)

  let confirmedBookings = 0
  let completedEvents = 0
  let completedEventsAwaitingPayment = 0

  for (const doc of bookingDocs) {
    const status = text(doc.status, "").toLowerCase()
    if (status === "confirmed") confirmedBookings += 1
    if (status !== "completed") continue

    completedEvents += 1
    const required = requiredAmount(doc)
    if (required === null) continue
    const paid = byBooking.get(idString(doc._id)) ?? 0
    if (paid < required) completedEventsAwaitingPayment += 1
  }

  const recentBookings = await enrichBookings(
    bookingDocs.slice(0, 5),
    byBooking
  )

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

  const bookingIds = bookingReferenceIds(docs)
  const { byBooking } = await getPaidAmountsByBooking(managerId, bookingIds)

  return enrichBookings(docs, byBooking)
}

export async function getManagerPackageCount(managerId: string): Promise<number> {
  return cateringDb
    .collection("package")
    .countDocuments(managerOwnershipFilter(managerId))
}

/**
 * Builds a Recent Platform Activity feed from real database documents only.
 * Each item corresponds to an actual user, package, booking, or payment.
 */
async function getPlatformActivity(
  userDocs: Array<Document>,
  packageDocs: Array<Document>,
  pendingDocs: Array<Document>,
  completedDocs: Array<Document>,
  successfulPaymentDocs: Array<Document>
): Promise<PlatformActivityItem[]> {
  const relatedDocs = [
    ...packageDocs,
    ...pendingDocs,
    ...completedDocs,
    ...successfulPaymentDocs,
  ]
  const ownerIds = relatedDocs
    .map((doc) => ownerId(doc))
    .filter((id): id is string => id !== null)
  const customerIds = relatedDocs
    .map((doc) => idString(doc.customerId ?? doc.userId ?? doc.user_id))
    .filter(Boolean)

  const names = await getUserNamesById([...new Set(ownerIds), ...new Set(customerIds)])
  const ownerName = (doc: Document): string => {
    const explicit = text(doc.managerName ?? doc.cateringManagerName, "")
    if (explicit !== "—") return explicit
    const owner = ownerId(doc)
    return owner ? names.get(owner) ?? "" : ""
  }
  const customerLabel = (doc: Document): string => {
    const explicit = text(doc.customerName, "")
    if (explicit !== "—") return explicit
    const customerId = idString(doc.customerId ?? doc.userId ?? doc.user_id)
    return customerId ? names.get(customerId) ?? "Customer" : "Customer"
  }

  const items: PlatformActivityItem[] = []

  for (const doc of userDocs) {
    items.push({
      id: `user:${idString(doc._id)}`,
      type: "registration",
      title: "User registered",
      description: `${text(doc.name, "Unnamed user")} · ${text(doc.role, "Customer")}`,
      timestamp: activityTimestamp(doc),
      amount: null,
    })
  }

  for (const doc of packageDocs) {
    const manager = ownerName(doc)
    items.push({
      id: `package:${idString(doc._id)}`,
      type: "package",
      title: "Catering package added",
      description: `${text(doc.name, "Package")}${manager ? ` · ${manager}` : ""}`,
      timestamp: activityTimestamp(doc),
      amount: null,
    })
  }

  for (const doc of pendingDocs) {
    items.push({
      id: `booking-request:${idString(doc._id)}`,
      type: "booking-request",
      title: "Booking request received",
      description: `${customerLabel(doc)} · ${text(doc.packageName, "Package")}`,
      timestamp: activityTimestamp(doc),
      amount: null,
    })
  }

  for (const doc of completedDocs) {
    items.push({
      id: `completed-event:${idString(doc._id)}`,
      type: "completed-event",
      title: "Event completed",
      description: `${customerLabel(doc)} · ${text(doc.packageName, "Package")}`,
      timestamp: activityTimestamp(doc),
      amount: null,
    })
  }

  for (const doc of successfulPaymentDocs) {
    const manager = ownerName(doc)
    items.push({
      id: `payment:${idString(doc._id)}`,
      type: "payment",
      title: "Payment received",
      description: manager ? `Received by ${manager}` : "Settled transaction",
      timestamp: activityTimestamp(doc),
      amount: receivedAmount(doc),
    })
  }

  return items
    .sort((a, b) => {
      const aTime = a.timestamp ? new Date(a.timestamp).getTime() : -Infinity
      const bTime = b.timestamp ? new Date(b.timestamp).getTime() : -Infinity
      return bTime - aTime
    })
    .slice(0, 10)
}

/**
 * Platform-wide Admin overview computed strictly from MongoDB, without any
 * manager-specific ownership filters.
 */
export async function getAdminOverview(): Promise<AdminOverview> {
  const [userStats, totalPackages, totalBookings, totalCompletedEvents, payments, userDocs, packageDocs, pendingDocs, completedDocs, recentDocs] =
    await Promise.all([
      getUserStats(),
      getPackageCount(),
      cateringDb.collection("booking").countDocuments(),
      cateringDb
        .collection("booking")
        .countDocuments({ status: { $regex: /^completed$/i } }),
      getSuccessfulPayments(),
      cateringDb
        .collection("user")
        .find({}, { projection: { name: 1, email: 1, role: 1, createdAt: 1 } })
        .sort({ createdAt: -1 })
        .limit(5)
        .toArray(),
      cateringDb
        .collection("package")
        .find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .toArray(),
      cateringDb
        .collection("booking")
        .find({ status: "Pending" })
        .sort({ createdAt: -1 })
        .limit(5)
        .toArray(),
      cateringDb
        .collection("booking")
        .find({ status: { $regex: /^completed$/i } })
        .sort({ createdAt: -1 })
        .limit(5)
        .toArray(),
      cateringDb
        .collection("booking")
        .find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .toArray(),
    ])

  const [activity, recentBookings] = await Promise.all([
    getPlatformActivity(
      userDocs,
      packageDocs,
      pendingDocs,
      completedDocs,
      payments.docs
    ),
    enrichBookings(recentDocs, paidAmountsByBooking(payments.docs)),
  ])

  return {
    totalCustomers: userStats.totalCustomers,
    totalManagers: userStats.totalManagers,
    totalPackages,
    totalBookings,
    totalCompletedEvents,
    totalRevenueReceived: payments.totalRevenue,
    successfulTransactions: payments.successfulTransactions,
    activity,
    recentBookings,
  }
}

/** Platform-wide bookings for Admin management, with manager and payment status. */
export async function getAdminBookings(
  status?: string,
  limit = 50
): Promise<DashboardBooking[]> {
  const filter = status ? { status } : {}
  const docs = await cateringDb
    .collection("booking")
    .find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray()

  const bookingIds = bookingReferenceIds(docs)
  const { docs: paymentDocs } = await getSuccessfulPayments({
    $or: [{ bookingId: inIds(bookingIds) }, { eventId: inIds(bookingIds) }],
  })

  return enrichBookings(docs, paidAmountsByBooking(paymentDocs))
}
