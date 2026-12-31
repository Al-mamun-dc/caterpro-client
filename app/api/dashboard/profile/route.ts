import { headers } from "next/headers"
import { NextResponse } from "next/server"
import { APIError } from "better-auth/api"

import { auth } from "@/lib/auth"
import { isValidPhone } from "@/lib/registration-validation"
import { requireApiRole } from "@/lib/rbac"
import { ROLES } from "@/lib/roles"

type ProfileUpdates = {
  name?: string
  phone?: string
  image?: string | null
}

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 })
}

function parseImage(value: unknown): string | null | undefined {
  if (value === null || value === "") return null
  if (typeof value !== "string") return undefined
  const url = value.trim()
  if (!url) return null
  if (url.length > 2048) return undefined
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return undefined
    }
    return url
  } catch {
    return undefined
  }
}

/** Updates only the authenticated user's own profile via Better Auth. */
export async function PATCH(request: Request) {
  const guard = await requireApiRole(ROLES)
  if (guard.error) return guard.error

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return badRequest("Invalid request body.")
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return badRequest("Invalid request body.")
  }

  const input = body as Record<string, unknown>
  const updates: ProfileUpdates = {}

  if ("name" in input) {
    if (typeof input.name !== "string") return badRequest("Invalid full name.")
    const name = input.name.trim()
    if (!name || name.length > 100) {
      return badRequest("Full name must be between 1 and 100 characters.")
    }
    updates.name = name
  }

  if ("phone" in input) {
    if (typeof input.phone !== "string") return badRequest("Invalid phone number.")
    const phone = input.phone.trim()
    if (phone && !isValidPhone(phone)) {
      return badRequest("Enter a valid phone number (7–15 digits).")
    }
    updates.phone = phone
  }

  if ("image" in input) {
    const image = parseImage(input.image)
    if (image === undefined) {
      return badRequest("Enter a valid http(s) image URL.")
    }
    updates.image = image
  }

  if (Object.keys(updates).length === 0) {
    return badRequest("No changes to save.")
  }

  try {
    await auth.api.updateUser({
      body: updates,
      headers: await headers(),
    })
    return NextResponse.json({ ok: true })
  } catch (error) {
    if (error instanceof APIError) {
      return NextResponse.json(
        { error: error.message || "Unable to update profile." },
        { status: error.statusCode }
      )
    }
    return NextResponse.json(
      { error: "Unable to update profile. Please try again." },
      { status: 500 }
    )
  }
}
