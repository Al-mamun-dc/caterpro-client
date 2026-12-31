import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

import { isValidEmail, isValidPhone } from "@/lib/registration-validation"

const client = new MongoClient(process.env.BETTER_AUTH_DB_URI as string)
const db = client.db("caterpro")

/** Shared database handle for server-side dashboard reads (same connection as Better Auth). */
export { db as cateringDb }

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: [
    "http://localhost:3000",
    "https://caterpro-client-gules.vercel.app",
    ...(process.env.VERCEL_URL
      ? [`https://${process.env.VERCEL_URL}`]
      : []),
  ],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : undefined,
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "Customer",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
      },
    },
    validateUserInfo: async ({ user, source }) => {
      if (source.method !== "email-password") return

      const name = typeof user.name === "string" ? user.name.trim() : ""
      const email =
        typeof user.email === "string" ? user.email.trim().toLowerCase() : ""
      const phone = typeof user.phone === "string" ? user.phone.trim() : ""

      if (!name) {
        return {
          error: "name_required",
          errorDescription: "Full name is required.",
        }
      }
      if (!isValidEmail(email)) {
        return {
          error: "email_invalid",
          errorDescription: "Enter a valid email address.",
        }
      }
      if (!phone) {
        return {
          error: "phone_required",
          errorDescription: "Phone number is required.",
        }
      }
      if (!isValidPhone(phone)) {
        return {
          error: "phone_invalid",
          errorDescription: "Enter a valid phone number (7–15 digits).",
        }
      }
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const name = typeof user.name === "string" ? user.name.trim() : ""
          const email =
            typeof user.email === "string"
              ? user.email.trim().toLowerCase()
              : ""
          const phone =
            typeof (user as { phone?: unknown }).phone === "string"
              ? ((user as { phone?: string }).phone || "").trim()
              : ""

          if (!name) {
            throw new APIError("BAD_REQUEST", {
              message: "Full name is required.",
            })
          }
          if (!email || !isValidEmail(email)) {
            throw new APIError("BAD_REQUEST", {
              message: "A valid email address is required.",
            })
          }
          if (phone && !isValidPhone(phone)) {
            throw new APIError("BAD_REQUEST", {
              message: "A valid phone number is required.",
            })
          }

          return {
            data: {
              ...user,
              name,
              email,
              phone,
              role: "Customer",
            },
          }
        },
      },
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
})
