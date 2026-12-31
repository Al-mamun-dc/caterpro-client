"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "react-toastify"

import { ROLES, type Role } from "@/lib/roles"
import { cn } from "@/lib/utils"

type RoleSelectProps = {
  userId: string
  role: string
  disabled?: boolean
}

export function RoleSelect({ userId, role, disabled = false }: RoleSelectProps) {
  const router = useRouter()
  const [optimistic, setOptimistic] = React.useState<{
    role: string
    value: string
  } | null>(null)
  const [saving, setSaving] = React.useState(false)
  const value = optimistic?.role === role ? optimistic.value : role

  async function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const nextRole = event.target.value as Role
    if (!ROLES.includes(nextRole)) return
    setOptimistic({ role, value: nextRole })
    setSaving(true)

    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(userId)}/role`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: nextRole }),
        }
      )
      const payload = (await response.json().catch(() => null)) as {
        error?: string
      } | null

      if (!response.ok) {
        setOptimistic(null)
        toast.error(payload?.error || "Unable to update user role.")
        return
      }

      toast.success(`Role updated to ${nextRole}.`)
      router.refresh()
    } catch {
      setOptimistic(null)
      toast.error("Unable to reach the server. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <select
      aria-label="User role"
      value={value}
      onChange={handleChange}
      disabled={disabled || saving}
      className={cn(
        "h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-medium text-slate-900 outline-none focus-visible:border-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-600/30 disabled:cursor-not-allowed disabled:opacity-60"
      )}
    >
      {ROLES.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  )
}
