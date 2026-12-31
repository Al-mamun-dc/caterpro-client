"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "@base-ui/react/menu"
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  X,
} from "lucide-react"
import { toast } from "react-toastify"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { getRoleDashboardPath } from "@/lib/dashboard-nav"
import { cn } from "@/lib/utils"

type NavUser = {
  name?: string | null
  email?: string | null
  image?: string | null
}

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/services" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const

export function Brand({ tone = "light" }: { tone?: "light" | "dark" }) {
  const isDark = tone === "dark"
  return (
    <Link
      href="/"
      aria-label="CaterPro home"
      className="group flex shrink-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B68C45]"
    >
      <span
        className={cn(
          "flex size-10 items-center justify-center rounded-xl shadow-sm ring-1 ring-[#C5A059]/50 transition-colors duration-200",
          isDark
            ? "bg-[#F7F2E7]/10 group-hover:bg-[#F7F2E7]/15"
            : "bg-[#143D2B] group-hover:bg-[#0F3123]"
        )}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="size-6"
        >
          <path
            d="M6 21.5C6 16.25 10.48 12 16 12s10 4.25 10 9.5"
            stroke="#F7F2E7"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M4 21.5h24"
            stroke="#C5A059"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M16 12V9"
            stroke="#C5A059"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M16 8.8c1.5-2 3.7-2.3 5-1.4-.5 1.9-2.4 2.9-5 2.4Z"
            stroke="#C5A059"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex min-w-0 flex-col leading-none">
        <span
          className={cn(
            "text-lg font-semibold tracking-[-0.02em]",
            isDark ? "text-[#F7F2E7]" : "text-[#143D2B]"
          )}
        >
          Cater<span className="text-[#C5A059]">Pro</span>
        </span>
        <span
          className={cn(
            "mt-1 hidden text-[0.625rem] font-medium tracking-[0.18em] uppercase sm:block",
            isDark ? "text-[#F7F2E7]/60" : "text-[#6C776F]"
          )}
        >
          Catering &amp; Events
        </span>
      </span>
    </Link>
  )
}

function Avatar({ user, size = "md" }: { user: NavUser; size?: "sm" | "md" }) {
  const initial = (user.name?.trim() || user.email?.trim() || "U")
    .slice(0, 1)
    .toUpperCase()

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#143D2B]/10 font-semibold text-[#143D2B] ring-1 ring-[#143D2B]/15",
        size === "md" ? "size-9 text-sm" : "size-8 text-xs"
      )}
    >
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- avatar hosts are user-provided and next.config.ts has no remotePatterns
        <img
          src={user.image}
          alt={user.name || "Profile"}
          className="size-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        initial
      )}
    </span>
  )
}

function GuestActions({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center">
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<Link href="/login" onClick={onNavigate} />}
        className="h-9 rounded-lg border-[#143D2B]/20 bg-transparent px-4 text-sm font-medium text-[#143D2B] transition-colors duration-200 hover:border-[#143D2B]/35 hover:bg-[#143D2B]/5 hover:text-[#143D2B]"
      >
        Login
      </Button>
      <Button
        size="sm"
        nativeButton={false}
        render={<Link href="/register" onClick={onNavigate} />}
        className="h-9 rounded-lg bg-[#143D2B] px-4 text-sm font-medium text-[#FBF9F5] shadow-sm transition-colors duration-200 hover:bg-[#0F3123] hover:text-[#FBF9F5]"
      >
        Register
      </Button>
    </div>
  )
}

function ProfileDropdown({
  user,
  dashboardHref,
  onLogout,
}: {
  user: NavUser
  dashboardHref: string
  onLogout: () => void
}) {
  return (
    <Menu.Root>
      <Menu.Trigger
        render={
          <button
            type="button"
            aria-label="Open profile menu"
            className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 text-[#143D2B] transition-colors duration-200 hover:bg-[#143D2B]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B68C45]"
          />
        }
      >
        <Avatar user={user} />
        <span className="hidden max-w-24 truncate text-sm font-medium lg:block">
          {user.name || "Profile"}
        </span>
        <ChevronDown className="size-4 text-[#6C776F]" aria-hidden="true" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={10} align="end" className="z-50">
          <Menu.Popup className="min-w-56 origin-top rounded-xl border border-[#143D2B]/10 bg-[#FBF9F5] p-1.5 shadow-[0_12px_32px_rgba(20,61,43,0.12)] outline-none">
            <div className="flex items-center gap-3 px-2.5 py-2">
              <Avatar user={user} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#143D2B]">
                  {user.name || "Account"}
                </p>
                {user.email ? (
                  <p className="truncate text-xs text-[#6C776F]">
                    {user.email}
                  </p>
                ) : null}
              </div>
            </div>
            <Menu.Separator className="my-1 h-px bg-[#143D2B]/10" />
            <Menu.Item
              render={<Link href={dashboardHref} />}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-[#143D2B] transition-colors outline-none data-[highlighted]:bg-[#143D2B]/10"
            >
              <LayoutDashboard
                className="size-4 text-[#B68C45]"
                aria-hidden="true"
              />
              Dashboard
            </Menu.Item>
            <Menu.Separator className="my-1 h-px bg-[#143D2B]/10" />
            <Menu.Item
              onClick={onLogout}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-[#8B3A2B] transition-colors outline-none data-[highlighted]:bg-[#8B3A2B]/10"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Log out
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

export function Navbar() {
  const pathname = usePathname()
  const { data: session } = authClient.useSession()
  const user = session?.user ?? null
  const dashboardHref = getRoleDashboardPath(user?.role)
  const [mobileOpen, setMobileOpen] = React.useState(false)

  React.useEffect(() => {
    if (!mobileOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [mobileOpen])

  const handleLogout = React.useCallback(async () => {
    setMobileOpen(false)
    try {
      const { error } = await authClient.signOut()
      if (error) {
        toast.error(error.message || "Unable to sign out. Please try again.")
        return
      }
      toast.success("Signed out successfully.")
    } catch {
      toast.error("Unable to sign out. Please try again.")
    }
  }, [])

  if (pathname.startsWith("/dashboard")) return null

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#143D2B]/10 bg-[#FBF9F5]/95 shadow-[0_1px_10px_rgba(20,61,43,0.05)] backdrop-blur-md">
      <div className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Brand />

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 md:flex lg:gap-2"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200",
                  active
                    ? "text-[#143D2B] after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[#B68C45]"
                    : "text-[#4A5750] hover:bg-[#143D2B]/5 hover:text-[#143D2B]"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden md:block">
            {user ? (
              <ProfileDropdown
                user={user}
                dashboardHref={dashboardHref}
                onLogout={handleLogout}
              />
            ) : (
              <GuestActions />
            )}
          </div>
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex size-10 items-center justify-center rounded-lg text-[#143D2B] transition-colors duration-200 hover:bg-[#143D2B]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B68C45] md:hidden"
          >
            {mobileOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <MenuIcon className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-navigation"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out md:hidden",
          mobileOpen
            ? "grid-rows-[1fr] border-t border-[#143D2B]/10 opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
          >
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200",
                    active
                      ? "bg-[#143D2B]/10 text-[#143D2B]"
                      : "text-[#4A5750] hover:bg-[#143D2B]/5 hover:text-[#143D2B]"
                  )}
                >
                  {link.label}
                </Link>
              )
            })}

            <div className="mt-3 border-t border-[#143D2B]/10 pt-4">
              {user ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 px-1 pb-1">
                    <Avatar user={user} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#143D2B]">
                        {user.name || "Account"}
                      </p>
                      {user.email ? (
                        <p className="truncate text-xs text-[#6C776F]">
                          {user.email}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#143D2B] transition-colors duration-200 hover:bg-[#143D2B]/5"
                  >
                    <LayoutDashboard
                      className="size-4 text-[#B68C45]"
                      aria-hidden="true"
                    />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#8B3A2B] transition-colors duration-200 hover:bg-[#8B3A2B]/10"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    Log out
                  </button>
                </div>
              ) : (
                <GuestActions onNavigate={() => setMobileOpen(false)} />
              )}
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}
