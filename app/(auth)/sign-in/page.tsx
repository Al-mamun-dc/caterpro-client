import { SignInForm } from "@/components/auth/sign-in-form"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Sign In | CaterPro",
}

export default function SignInPage() {
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  )

  return <SignInForm googleEnabled={googleEnabled} />
}
