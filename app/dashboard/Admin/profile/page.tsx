import { ProfileView } from "@/components/dashboard/profile-view"

export const dynamic = "force-dynamic"

export default function AdminProfilePage() {
  return <ProfileView role="Admin" callbackURL="/dashboard/Admin/profile" />
}
