import Link from "next/link"

import { EmptyState } from "@/components/dashboard/empty-state"
import { Button } from "@/components/ui/button"
import { RoleSelect } from "@/components/dashboard/role-select"
import type { DashboardUser } from "@/lib/dashboard-data"
import { formatDate } from "@/lib/dashboard-format"

type UsersTableProps = {
  users: DashboardUser[]
  currentUserId: string
  title: string
  description: string
  emptyDescription?: string
  viewAllHref?: string
  viewAllLabel?: string
}

export function UsersTable({
  users,
  currentUserId,
  title,
  description,
  emptyDescription = "No users match this view yet.",
  viewAllHref,
  viewAllLabel = "View All Users",
}: UsersTableProps) {
  return (
    <section className="rounded-xl border border-[#143D2B]/10 bg-white shadow-[0_1px_3px_rgba(20,61,43,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#143D2B]/10 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-[#143D2B]">{title}</h2>
          <p className="mt-0.5 text-xs text-[#6C776F]">{description}</p>
        </div>
        {viewAllHref ? (
          <Button
            nativeButton={false}
            render={<Link href={viewAllHref} />}
            variant="outline"
            size="sm"
            className="rounded-lg border-[#143D2B]/20 text-xs font-medium text-[#143D2B] hover:bg-[#143D2B]/5"
          >
            {viewAllLabel}
          </Button>
        ) : null}
      </div>

      {users.length === 0 ? (
        <div className="p-5">
          <EmptyState title="No users found" description={emptyDescription} />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-[#FBF9F5] text-xs font-medium tracking-wide text-[#6C776F] uppercase">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#143D2B]/8">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-[#FBF9F5]/70">
                  <td className="px-5 py-3.5 font-medium text-[#143D2B]">
                    {user.name}
                    {user.id === currentUserId ? (
                      <span className="ml-2 text-xs font-normal text-[#6C776F]">
                        (You)
                      </span>
                    ) : null}
                  </td>
                  <td className="px-5 py-3.5 text-[#4A5750]">{user.email}</td>
                  <td className="px-5 py-3.5 text-[#4A5750]">
                    {user.phone ?? "—"}
                  </td>
                  <td className="px-5 py-3.5">
                    {user.id === currentUserId ? (
                      <span className="inline-flex items-center rounded-full bg-[#143D2B]/8 px-2.5 py-1 text-xs font-medium text-[#143D2B]">
                        {user.role}
                      </span>
                    ) : (
                      <RoleSelect
                        userId={user.id}
                        role={user.role}
                        disabled={user.id === currentUserId}
                      />
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-[#4A5750]">
                    {formatDate(user.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
