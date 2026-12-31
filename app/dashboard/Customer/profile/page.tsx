import { ProfileView } from "@/components/dashboard/profile-view"

export const dynamic = "force-dynamic"

export default function CustomerProfilePage() {
  return (
    <ProfileView role="Customer" callbackURL="/dashboard/Customer/profile" />
  )
}
