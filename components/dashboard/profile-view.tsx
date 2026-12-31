import { DashboardUnauthorized } from "@/components/dashboard/unauthorized-state"
import { ProfileForm } from "@/components/dashboard/profile-form"
import { requireDashboardRole } from "@/lib/dashboard-access"
import type { Role } from "@/lib/roles"

export async function ProfileView({
  role,
  callbackURL,
}: {
  role: Role
  callbackURL: string
}) {
  const session = await requireDashboardRole(role, callbackURL)
  if (!session) return <DashboardUnauthorized role={role} />

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.16em] text-[#B68C45] uppercase">
          Account Settings
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-[#143D2B]">
          My Profile
        </h2>
        <p className="mt-1 text-sm text-[#6C776F]">
          View and update your personal account information.
        </p>
      </div>

      <ProfileForm
        user={{
          name: session.user.name,
          email: session.user.email,
          phone: session.user.phone ?? null,
          image: session.user.image ?? null,
          role,
          createdAt:
            session.user.createdAt instanceof Date
              ? session.user.createdAt.toISOString()
              : String(session.user.createdAt),
        }}
      />
    </div>
  )
}
