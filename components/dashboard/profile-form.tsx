"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Save } from "lucide-react"
import { toast } from "react-toastify"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatDate } from "@/lib/dashboard-format"
import { isValidPhone } from "@/lib/registration-validation"
import { ROLE_LABEL } from "@/lib/dashboard-nav"
import type { Role } from "@/lib/roles"

type ProfileUser = {
  name: string
  email: string
  phone: string | null
  image: string | null
  role: Role
  createdAt: string | null
}

function isValidImageUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      value.length <= 2048
    )
  } catch {
    return false
  }
}

export function ProfileForm({ user }: { user: ProfileUser }) {
  const router = useRouter()
  const [name, setName] = React.useState(user.name)
  const [phone, setPhone] = React.useState(user.phone ?? "")
  const [image, setImage] = React.useState(user.image ?? "")
  const [fieldError, setFieldError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  const initial = (user.name || user.email || "U").slice(0, 1).toUpperCase()
  const hasChanges =
    name.trim() !== user.name ||
    phone.trim() !== (user.phone ?? "") ||
    image.trim() !== (user.image ?? "")

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFieldError(null)

    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()
    const trimmedImage = image.trim()

    if (!trimmedName || trimmedName.length > 100) {
      const message = "Full name must be between 1 and 100 characters."
      setFieldError(message)
      toast.error(message)
      return
    }
    if (trimmedPhone && !isValidPhone(trimmedPhone)) {
      const message = "Enter a valid phone number (7–15 digits)."
      setFieldError(message)
      toast.error(message)
      return
    }
    if (trimmedImage && !isValidImageUrl(trimmedImage)) {
      const message = "Enter a valid http(s) image URL."
      setFieldError(message)
      toast.error(message)
      return
    }
    if (!hasChanges) {
      const message = "No changes to save."
      setFieldError(message)
      toast.error(message)
      return
    }

    const updates: Record<string, string | null> = {}
    if (trimmedName !== user.name) updates.name = trimmedName
    if (trimmedPhone !== (user.phone ?? "")) updates.phone = trimmedPhone
    if (trimmedImage !== (user.image ?? "")) {
      updates.image = trimmedImage || null
    }

    setSaving(true)
    try {
      const response = await fetch("/api/dashboard/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      })
      const payload = (await response.json().catch(() => null)) as {
        error?: string
      } | null

      if (!response.ok) {
        const message = payload?.error || "Unable to update profile."
        setFieldError(message)
        toast.error(message)
        return
      }

      toast.success("Profile updated successfully.")
      router.refresh()
    } catch {
      const message = "Unable to reach the server. Please try again."
      setFieldError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="rounded-xl border border-[#143D2B]/10 bg-white p-6 shadow-[0_1px_3px_rgba(20,61,43,0.04)] lg:col-span-1">
        <h2 className="text-base font-semibold text-[#143D2B]">Account</h2>
        <p className="mt-1 text-xs text-[#6C776F]">
          Information associated with your CaterPro account
        </p>

        <div className="mt-6 flex flex-col items-center text-center">
          <span className="flex size-24 items-center justify-center overflow-hidden rounded-full bg-[#143D2B]/10 text-3xl font-semibold text-[#143D2B] ring-1 ring-[#143D2B]/15">
            {image.trim() ? (
              // eslint-disable-next-line @next/next/no-img-element -- arbitrary user avatar URLs are not configured in next.config.ts
              <img
                src={image.trim()}
                alt={name || "Profile"}
                className="size-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              initial
            )}
          </span>
          <p className="mt-4 text-lg font-semibold text-[#143D2B]">
            {user.name || "Account"}
          </p>
          <span className="mt-1 inline-flex items-center rounded-full bg-[#143D2B]/8 px-3 py-0.5 text-xs font-medium text-[#143D2B]">
            {ROLE_LABEL[user.role]}
          </span>
        </div>

        <dl className="mt-6 space-y-4 border-t border-[#143D2B]/10 pt-5 text-sm">
          <div>
            <dt className="text-xs font-medium text-[#6C776F] uppercase">
              Email Address
            </dt>
            <dd className="mt-1 break-all text-[#143D2B]">{user.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#6C776F] uppercase">
              Account Created
            </dt>
            <dd className="mt-1 text-[#143D2B]">{formatDate(user.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#6C776F] uppercase">
              User Role
            </dt>
            <dd className="mt-1 text-[#143D2B]">{ROLE_LABEL[user.role]}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-[#143D2B]/10 bg-white p-6 shadow-[0_1px_3px_rgba(20,61,43,0.04)] lg:col-span-2">
        <h2 className="text-base font-semibold text-[#143D2B]">
          Edit Profile
        </h2>
        <p className="mt-1 text-xs text-[#6C776F]">
          Update your basic account information. Your role and email address
          cannot be changed here.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5" noValidate>
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-sm font-medium text-[#143D2B]"
            >
              Full Name
            </label>
            <Input
              id="profile-name"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={100}
              autoComplete="name"
              className="h-10 border-[#143D2B]/20 bg-white px-3"
              required
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-1.5 block text-sm font-medium text-[#143D2B]"
            >
              Email Address
            </label>
            <Input
              id="profile-email"
              value={user.email}
              readOnly
              disabled
              className="h-10 border-[#143D2B]/15 bg-[#FBF9F5] px-3"
            />
            <p className="mt-1 text-xs text-[#6C776F]">
              Email changes are not supported.
            </p>
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="mb-1.5 block text-sm font-medium text-[#143D2B]"
            >
              Phone Number
            </label>
            <Input
              id="profile-phone"
              name="phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+1 555 123 4567"
              autoComplete="tel"
              className="h-10 border-[#143D2B]/20 bg-white px-3"
            />
          </div>

          <div>
            <label
              htmlFor="profile-image"
              className="mb-1.5 block text-sm font-medium text-[#143D2B]"
            >
              Profile Image URL
            </label>
            <Input
              id="profile-image"
              name="image"
              type="url"
              value={image}
              onChange={(event) => setImage(event.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="h-10 border-[#143D2B]/20 bg-white px-3"
            />
            <p className="mt-1 text-xs text-[#6C776F]">
              No image upload service is configured. Paste an http(s) image URL
              or leave blank to remove your image.
            </p>
          </div>

          {fieldError ? (
            <p
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
            >
              {fieldError}
            </p>
          ) : null}

          <div className="flex justify-end border-t border-[#143D2B]/10 pt-4">
            <Button
              type="submit"
              disabled={saving || !hasChanges}
              className="h-10 cursor-pointer rounded-lg bg-[#143D2B] px-5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#0F3123] hover:text-[#FBF9F5]"
            >
              <Save className="size-4" aria-hidden="true" />
              {saving ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}
