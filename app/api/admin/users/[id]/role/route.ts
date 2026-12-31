import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"

import { cateringDb } from "@/lib/auth"
import { requireApiRole } from "@/lib/rbac"
import { isRole } from "@/lib/roles"

type RouteContext = { params: Promise<{ id: string }> }

/** Admin-only role assignment. Self-role changes are always rejected. */
export async function PATCH(request: Request, context: RouteContext) {
  const guard = await requireApiRole(["Admin"])
  if (guard.error) return guard.error

  const { id } = await context.params
  if (!id) {
    return NextResponse.json({ error: "User ID is required." }, { status: 400 })
  }
  if (guard.session.user.id === id) {
    return NextResponse.json(
      { error: "You cannot change your own role." },
      { status: 403 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
  }

  const role = (body as Record<string, unknown>).role
  if (!isRole(role)) {
    return NextResponse.json(
      { error: "Invalid role. Use Customer, Catering Manager, or Admin." },
      { status: 400 }
    )
  }

  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid user ID." }, { status: 400 })
  }

  try {
    const result = await cateringDb.collection("user").updateOne(
      { _id: new ObjectId(id) },
      { $set: { role, updatedAt: new Date() } }
    )
    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "User not found." }, { status: 404 })
    }
    return NextResponse.json({ ok: true, role })
  } catch {
    return NextResponse.json(
      { error: "Unable to update user role. Please try again." },
      { status: 500 }
    )
  }
}
