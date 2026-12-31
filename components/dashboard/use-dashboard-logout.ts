"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "react-toastify"

import { authClient } from "@/lib/auth-client"

export function useDashboardLogout() {
  const router = useRouter()
  const [loggingOut, setLoggingOut] = React.useState(false)

  const logout = React.useCallback(async () => {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      const { error } = await authClient.signOut()
      if (error) {
        toast.error(error.message || "Unable to sign out. Please try again.")
        return
      }
      toast.success("Signed out successfully.")
      router.replace("/")
      router.refresh()
    } catch {
      toast.error("Unable to sign out. Please try again.")
    } finally {
      setLoggingOut(false)
    }
  }, [loggingOut, router])

  return { logout, loggingOut }
}
