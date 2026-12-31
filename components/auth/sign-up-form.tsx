"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "react-toastify"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { isValidEmail, isValidPhone } from "@/lib/registration-validation"
import {
  AuthDivider,
  AuthShell,
  GoogleAuthButton,
  authInputClass,
  authLabelClass,
} from "@/components/auth/auth-shell"

type FieldErrors = Partial<
  Record<"name" | "email" | "phone" | "password" | "confirmPassword", string>
>

function mapServerError(code?: string, message?: string) {
  switch (code) {
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
    case "USER_ALREADY_EXISTS":
      return "An account with this email already exists."
    case "name_required":
      return "Full name is required."
    case "email_invalid":
    case "INVALID_EMAIL":
      return "Enter a valid email address."
    case "phone_required":
      return "Phone number is required."
    case "phone_invalid":
      return "Enter a valid phone number (7–15 digits)."
    case "PASSWORD_TOO_SHORT":
    case "PASSWORD_TOO_LONG":
      return "Password must be between 8 and 128 characters."
    case "VALIDATION_ERROR":
      if (message?.includes("body.email")) return "Enter a valid email address."
      if (message?.includes("body.password"))
        return "Password must be between 8 and 128 characters."
      if (message?.includes("body.name")) return "Full name is required."
      return "Please check your registration details and try again."
    default:
      return message || "Registration failed. Please try again."
  }
}

function fieldForErrorCode(
  code?: string,
  message?: string
): keyof FieldErrors | undefined {
  switch (code) {
    case "name_required":
      return "name"
    case "email_invalid":
    case "INVALID_EMAIL":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
    case "USER_ALREADY_EXISTS":
      return "email"
    case "phone_required":
    case "phone_invalid":
      return "phone"
    case "PASSWORD_TOO_SHORT":
    case "PASSWORD_TOO_LONG":
      return "password"
    case "VALIDATION_ERROR":
      if (message?.includes("body.email")) return "email"
      if (message?.includes("body.password")) return "password"
      if (message?.includes("body.name")) return "name"
      return undefined
    default:
      return undefined
  }
}

export function SignUpForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({})
  const [pending, setPending] = React.useState(false)

  React.useEffect(() => {
    if (session?.user) router.replace("/")
  }, [session, router])

  function validate(): FieldErrors {
    const errors: FieldErrors = {}
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedPhone = phone.trim()

    if (!trimmedName) errors.name = "Full name is required."
    if (!trimmedEmail) errors.email = "Email is required."
    else if (!isValidEmail(trimmedEmail))
      errors.email = "Enter a valid email address."
    if (!trimmedPhone) errors.phone = "Phone number is required."
    else if (!isValidPhone(trimmedPhone))
      errors.phone = "Enter a valid phone number (7–15 digits)."
    if (!password) errors.password = "Password is required."
    else if (password.length < 8 || password.length > 128)
      errors.password = "Password must be between 8 and 128 characters."
    if (!confirmPassword)
      errors.confirmPassword = "Please confirm your password."
    else if (password !== confirmPassword)
      errors.confirmPassword = "Passwords do not match."

    return errors
  }

  function clearFieldError(field: keyof FieldErrors) {
    setFieldErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  async function handleSignUp() {
    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      toast.error("Please correct the highlighted fields.")
      return
    }

    setPending(true)

    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        callbackURL: "/",
      })

      if (error) {
        const message = mapServerError(error.code, error.message)
        const field = fieldForErrorCode(error.code, error.message)
        if (field) setFieldErrors({ [field]: message })
        toast.error(message)
        return
      }

      toast.success("Account created successfully!")
      router.replace("/")
      router.refresh()
    } catch {
      toast.error("Unable to connect to the server. Please try again.")
    } finally {
      setPending(false)
    }
  }

  async function handleGoogleSignUp() {
    setPending(true)
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
    })
    if (error) {
      toast.error(error.message || "Google sign-up could not be started.")
      setPending(false)
    }
  }

  return (
    <AuthShell
      title="Join CaterPro"
      subtitle="Create your customer account to get started."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-[#143D2B] underline-offset-4 transition-colors duration-200 hover:text-[#B68C45] hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault()
          handleSignUp()
        }}
        className="mt-6 flex flex-col gap-4"
        noValidate
      >
        <div>
          <label htmlFor="sign-up-name" className={authLabelClass}>
            Full name
          </label>
          <input
            id="sign-up-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              clearFieldError("name")
            }}
            placeholder="Your full name"
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={
              fieldErrors.name ? "sign-up-name-error" : undefined
            }
            className={authInputClass}
          />
          {fieldErrors.name ? (
            <p id="sign-up-name-error" className="mt-1 text-xs text-[#8B3A2B]">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="sign-up-email" className={authLabelClass}>
            Email
          </label>
          <input
            id="sign-up-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              clearFieldError("email")
            }}
            placeholder="you@example.com"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? "sign-up-email-error" : undefined
            }
            className={authInputClass}
          />
          {fieldErrors.email ? (
            <p id="sign-up-email-error" className="mt-1 text-xs text-[#8B3A2B]">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="sign-up-phone" className={authLabelClass}>
            Phone number
          </label>
          <input
            id="sign-up-phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value)
              clearFieldError("phone")
            }}
            placeholder="+880 1XXXXXXXXX"
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={
              fieldErrors.phone ? "sign-up-phone-error" : undefined
            }
            className={authInputClass}
          />
          {fieldErrors.phone ? (
            <p id="sign-up-phone-error" className="mt-1 text-xs text-[#8B3A2B]">
              {fieldErrors.phone}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="sign-up-password" className={authLabelClass}>
            Password
          </label>
          <input
            id="sign-up-password"
            name="password"
            type="password"
            required
            autoComplete="new-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              clearFieldError("password")
            }}
            placeholder="At least 8 characters"
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? "sign-up-password-error" : undefined
            }
            className={authInputClass}
          />
          {fieldErrors.password ? (
            <p
              id="sign-up-password-error"
              className="mt-1 text-xs text-[#8B3A2B]"
            >
              {fieldErrors.password}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="sign-up-confirm-password" className={authLabelClass}>
            Confirm password
          </label>
          <input
            id="sign-up-confirm-password"
            name="confirmPassword"
            type="password"
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value)
              clearFieldError("confirmPassword")
            }}
            placeholder="Re-enter your password"
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
            aria-describedby={
              fieldErrors.confirmPassword
                ? "sign-up-confirm-password-error"
                : undefined
            }
            className={authInputClass}
          />
          {fieldErrors.confirmPassword ? (
            <p
              id="sign-up-confirm-password-error"
              className="mt-1 text-xs text-[#8B3A2B]"
            >
              {fieldErrors.confirmPassword}
            </p>
          ) : null}
        </div>
        <Button
          type="submit"
          disabled={pending}
          className="mt-1 h-11 w-full cursor-pointer rounded-lg bg-[#143D2B] px-4 text-sm font-semibold text-[#FBF9F5] transition-colors duration-200 hover:bg-[#0F3123] hover:text-[#FBF9F5]"
        >
          {pending ? "Creating account…" : "Create Account"}
        </Button>
      </form>

      {googleEnabled ? (
        <>
          <AuthDivider />
          <GoogleAuthButton onClick={handleGoogleSignUp} disabled={pending} />
        </>
      ) : null}
    </AuthShell>
  )
}
