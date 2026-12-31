import { SignUpForm } from "@/components/auth/sign-up-form"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Sign Up | CaterPro",
}

export default function SignUpPage() {
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  )

  return <SignUpForm googleEnabled={googleEnabled} />
}
