"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "react-toastify"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import {
  AuthAlert,
  AuthDivider,
  AuthShell,
  GoogleAuthButton,
  authInputClass,
  authLabelClass,
} from "@/components/auth/auth-shell"

type Status = { tone: "error"; message: string }

export function SignInForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [status, setStatus] = React.useState<Status | null>(null)
  const [pending, setPending] = React.useState(false)

  React.useEffect(() => {
    if (session?.user) router.replace("/")
  }, [session, router])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus(null)

    const normalizedEmail = email.trim()

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      const message = "Enter a valid email address."
      setStatus({ tone: "error", message })
      toast.error(message)
      return
    }

    if (!password) {
      const message = "Enter your password."
      setStatus({ tone: "error", message })
      toast.error(message)
      return
    }

    setPending(true)

    try {
      const { error } = await authClient.signIn.email({
        email: normalizedEmail,
        password,
        rememberMe: true,
        callbackURL: "/",
      })

      if (error) {
        const message =
          error.code === "INVALID_EMAIL_OR_PASSWORD" || error.status === 401
            ? "Invalid email or password. Please try again."
            : error.code === "EMAIL_NOT_VERIFIED"
              ? "Please verify your email address before signing in."
              : error.message ||
                "Unable to sign in right now. Please try again."

        setStatus({ tone: "error", message })
        toast.error(message)
        return
      }

      toast.success("Signed in successfully.")
      router.replace("/")
      router.refresh()
    } catch {
      const message = "Unable to reach the server. Please try again."
      setStatus({ tone: "error", message })
      toast.error(message)
    } finally {
      setPending(false)
    }
  }

  async function handleGoogleSignIn() {
    setStatus(null)
    setPending(true)

    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
    })

    if (error) {
      const message = error.message || "Google sign-in could not be started."
      setStatus({ tone: "error", message })
      toast.error(message)
      setPending(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue planning unforgettable events."
      footer={
        <>
          New to CaterPro?{" "}
          <Link
            href="/sign-up"
            className="font-semibold text-[#143D2B] underline-offset-4 transition-colors duration-200 hover:text-[#B68C45] hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      {status ? <AuthAlert tone="error">{status.message}</AuthAlert> : null}

      <form
        onSubmit={handleSubmit}
        className="mt-6 flex flex-col gap-4"
        noValidate
      >
        <div>
          <label htmlFor="sign-in-email" className={authLabelClass}>
            Email
          </label>
          <input
            id="sign-in-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className={authInputClass}
          />
        </div>

        <div>
          <label htmlFor="sign-in-password" className={authLabelClass}>
            Password
          </label>
          <input
            id="sign-in-password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            className={authInputClass}
          />
        </div>

        <Button
          type="submit"
          disabled={pending}
          className="mt-1 h-11 w-full cursor-pointer rounded-lg bg-[#143D2B] px-4 text-sm font-semibold text-[#FBF9F5] transition-colors duration-200 hover:bg-[#0F3123] hover:text-[#FBF9F5]"
        >
          {pending ? "Signing in…" : "Sign In"}
        </Button>
      </form>

      {googleEnabled ? (
        <>
          <AuthDivider />
          <GoogleAuthButton onClick={handleGoogleSignIn} disabled={pending} />
        </>
      ) : null}
    </AuthShell>
  )
}
