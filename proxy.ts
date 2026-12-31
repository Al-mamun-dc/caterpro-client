import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

import { authorizeRoute, getRoutePolicy } from "@/lib/rbac"

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const policy = getRoutePolicy(pathname)
  if (policy.public) return NextResponse.next()

  const result = await authorizeRoute(pathname, request.headers)
  if (result.authorized) return NextResponse.next()

  if (policy.isApi) {
    return NextResponse.json(
      { error: result.status === 401 ? "Unauthorized" : "Forbidden" },
      { status: result.status }
    )
  }

  if (result.status === 401) {
    const loginUrl = new URL("/sign-in", request.url)
    loginUrl.searchParams.set("callbackURL", `${pathname}${search}`)
    return NextResponse.redirect(loginUrl)
  }

  const unauthorizedUrl = new URL("/dashboard/unauthorized", request.url)
  unauthorizedUrl.searchParams.set("from", `${pathname}${search}`)
  return NextResponse.redirect(unauthorizedUrl)
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|gif|ico|css|js|woff2?)$).*)",
  ],
}
