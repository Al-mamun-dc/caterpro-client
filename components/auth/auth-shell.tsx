import * as React from "react"

import { Brand } from "@/components/navbar"

export const authInputClass =
  "h-11 w-full rounded-lg border border-[#143D2B]/20 bg-white px-3.5 text-sm text-[#143D2B] placeholder:text-[#6C776F]/70 transition-colors duration-200 hover:border-[#143D2B]/35 focus:border-[#B68C45] focus:outline-none focus:ring-2 focus:ring-[#B68C45]/25 disabled:opacity-60"

export const authLabelClass = "mb-1.5 block text-sm font-medium text-[#143D2B]"

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
  footer: React.ReactNode
}) {
  return (
    <main className="flex min-h-[75svh] w-full items-center justify-center px-4 py-12 sm:px-6 lg:py-16">
      <div className="w-full max-w-md rounded-2xl border border-[#143D2B]/10 bg-[#FBF9F5] p-7 shadow-[0_16px_48px_rgba(20,61,43,0.08)] sm:p-9">
        <div className="flex flex-col items-center text-center">
          <Brand />
          <h1 className="mt-7 text-2xl font-semibold tracking-[-0.02em] text-[#143D2B]">
            {title}
          </h1>
          <p className="mt-2 text-sm text-[#6C776F]">{subtitle}</p>
        </div>
        {children}
        <div className="mt-6 border-t border-[#143D2B]/10 pt-5 text-center text-sm text-[#6C776F]">
          {footer}
        </div>
      </div>
    </main>
  )
}

export function AuthAlert({
  tone,
  children,
}: {
  tone: "error" | "success"
  children: React.ReactNode
}) {
  return (
    <div
      role="alert"
      className={
        tone === "error"
          ? "rounded-lg border border-[#8B3A2B]/25 bg-[#8B3A2B]/10 px-3.5 py-2.5 text-sm text-[#8B3A2B]"
          : "rounded-lg border border-[#143D2B]/20 bg-[#143D2B]/10 px-3.5 py-2.5 text-sm text-[#143D2B]"
      }
    >
      {children}
    </div>
  )
}

export function AuthDivider() {
  return (
    <div className="my-6 flex items-center gap-3 text-xs tracking-[0.08em] text-[#6C776F] uppercase">
      <span className="h-px flex-1 bg-[#143D2B]/10" />
      <span>or</span>
      <span className="h-px flex-1 bg-[#143D2B]/10" />
    </div>
  )
}

export function GoogleAuthButton({
  onClick,
  disabled,
}: {
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-[#143D2B]/20 bg-white px-4 text-sm font-medium text-[#143D2B] transition-colors duration-200 hover:border-[#143D2B]/40 hover:bg-[#143D2B]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B68C45] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
        <path
          d="M21.6 12.23c0-.71-.06-1.4-.18-2.06H12v3.9h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.23c1.89-1.74 2.99-4.3 2.99-7.36Z"
          fill="#4285F4"
        />
        <path
          d="M12 22c2.7 0 4.97-.9 6.62-2.41l-3.23-2.5c-.9.6-2.04.96-3.39.96-2.6 0-4.8-1.76-5.59-4.12H3.09v2.58A10 10 0 0 0 12 22Z"
          fill="#34A853"
        />
        <path
          d="M6.41 13.93a6 6 0 0 1 0-3.86V7.49H3.09a10 10 0 0 0 0 8.99l3.32-2.55Z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.95c1.47 0 2.79.5 3.83 1.5l2.87-2.87A9.58 9.58 0 0 0 12 2a10 10 0 0 0-8.91 5.49l3.32 2.58C7.2 7.71 9.4 5.95 12 5.95Z"
          fill="#EA4335"
        />
      </svg>
      Continue with Google
    </button>
  )
}
