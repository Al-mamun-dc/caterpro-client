"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Mail, MapPin, Phone } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Brand } from "@/components/navbar"

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/services" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
] as const

const SERVICE_LINKS = [
  { label: "Wedding Catering", href: "/services#wedding" },
  { label: "Corporate Catering", href: "/services#corporate" },
  { label: "Birthday Catering", href: "/services#birthday" },
  { label: "Outdoor Event Catering", href: "/services#outdoor" },
  { label: "Family Gathering Catering", href: "/services#family" },
] as const

// Placeholder contact details for UI only.
const CONTACT_ITEMS = [
  {
    label: "Email",
    value: "info@caterpro.com",
    href: "mailto:info@caterpro.com",
    Icon: Mail,
  },
  {
    label: "Phone",
    value: "+880 1XXXXXXXXX",
    href: "tel:+8801XXXXXXXXX",
    Icon: Phone,
  },
  {
    label: "Location",
    value: "Bangladesh",
    href: null,
    Icon: MapPin,
  },
] as const

const SOCIAL_LINKS = [
  {
    label: "CaterPro on Facebook",
    href: "https://www.facebook.com/",
    icon: (
      <path
        d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5H15.4V3.6c-.3-.04-1.3-.13-2.45-.13-2.42 0-4.08 1.48-4.08 4.2v2.32H7.3V13h2.57v8h3.63Z"
        fill="currentColor"
      />
    ),
  },
  {
    label: "CaterPro on Instagram",
    href: "https://www.instagram.com/",
    icon: (
      <>
        <rect
          x="4"
          y="4"
          width="16"
          height="16"
          rx="4.5"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <circle
          cx="12"
          cy="12"
          r="3.5"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <circle cx="16.8" cy="7.3" r="1" fill="currentColor" />
      </>
    ),
  },
  {
    label: "CaterPro on LinkedIn",
    href: "https://www.linkedin.com/",
    icon: (
      <path
        d="M6.94 8.5H4V20h2.94V8.5ZM5.47 4a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM20 13.4c0-3.1-1.65-4.55-3.85-4.55-1.78 0-2.57.98-3.01 1.67V8.5H10.2V20h2.94v-6.4c0-1.68.32-3.3 2.4-3.3 2.05 0 2.08 1.92 2.08 3.41V20H20v-6.6Z"
        fill="currentColor"
      />
    ),
  },
  {
    label: "CaterPro on X",
    href: "https://x.com/",
    icon: (
      <path
        d="M4 4h2.9l4.7 5.6L16.5 4H20l-6.9 8.2L20.4 20h-2.9l-5.1-6.1L7 20H3.6l7.3-8.7L4 4Z"
        fill="currentColor"
      />
    ),
  },
] as const

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-sm font-semibold tracking-[0.04em] text-[#F7F2E7] uppercase">
      {children}
    </h2>
  )
}

function FooterLinkList({
  links,
}: {
  links: ReadonlyArray<{ label: string; href: string }>
}) {
  return (
    <ul className="flex flex-col gap-2.5">
      {links.map((link) => (
        <li key={link.label}>
          <Link
            href={link.href}
            className="text-sm text-[#F7F2E7]/70 transition-colors duration-200 hover:text-[#C5A059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function Footer({ year }: { year: number }) {
  const pathname = usePathname()
  if (pathname.startsWith("/dashboard")) return null

  return (
    <footer className="w-full border-t border-[#C5A059]/30 bg-[#143D2B] text-[#F7F2E7]">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:py-16">
        <div className="flex flex-col gap-5 lg:col-span-4">
          <Brand tone="dark" />
          <p className="max-w-xs text-sm leading-relaxed text-[#F7F2E7]/70">
            Making every event memorable with trusted catering partners and
            delicious food.
          </p>
          <div className="flex items-center gap-2.5">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-[#F7F2E7]/15 text-[#F7F2E7]/75 transition-colors duration-200 hover:border-[#C5A059]/60 hover:text-[#C5A059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
                  {social.icon}
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <FooterHeading>Quick Links</FooterHeading>
          <div className="mt-4">
            <FooterLinkList links={QUICK_LINKS} />
          </div>
        </div>

        <div className="lg:col-span-3">
          <FooterHeading>Catering Services</FooterHeading>
          <div className="mt-4">
            <FooterLinkList links={SERVICE_LINKS} />
          </div>
        </div>

        <div className="lg:col-span-3">
          <FooterHeading>Contact Information</FooterHeading>
          <ul className="mt-4 flex flex-col gap-3">
            {CONTACT_ITEMS.map(({ label, value, href, Icon }) => (
              <li key={label} className="flex items-start gap-3">
                <Icon
                  className="mt-0.5 size-4 shrink-0 text-[#C5A059]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs text-[#F7F2E7]/50">{label}</p>
                  {href ? (
                    <a
                      href={href}
                      className="text-sm break-words text-[#F7F2E7]/80 transition-colors duration-200 hover:text-[#C5A059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="text-sm text-[#F7F2E7]/80">{value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-[#F7F2E7]/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="max-w-md">
            <h2 className="text-base font-semibold text-[#F7F2E7]">
              Stay inspired for your next event
            </h2>
            <p className="mt-1 text-sm text-[#F7F2E7]/60">
              Get catering ideas and updates delivered to your inbox.
            </p>
          </div>
          <form
            onSubmit={(event) => event.preventDefault()}
            className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
          >
            <label htmlFor="footer-newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="footer-newsletter-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="Enter your email address"
              className="h-10 min-w-0 flex-1 rounded-lg border border-[#F7F2E7]/20 bg-[#F7F2E7]/10 px-3.5 text-sm text-[#F7F2E7] placeholder:text-[#F7F2E7]/50 focus:border-[#C5A059]/70 focus:ring-2 focus:ring-[#C5A059]/30 focus:outline-none"
            />
            <Button
              type="submit"
              size="sm"
              className="h-10 shrink-0 rounded-lg bg-[#C5A059] px-5 text-sm font-semibold text-[#143D2B] transition-colors duration-200 hover:bg-[#D4B26A] hover:text-[#143D2B]"
            >
              Subscribe
            </Button>
          </form>
        </div>
      </div>

      <div className="border-t border-[#F7F2E7]/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-[#F7F2E7]/60 sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; {year} CaterPro. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link
              href="/privacy"
              className="transition-colors duration-200 hover:text-[#C5A059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors duration-200 hover:text-[#C5A059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
