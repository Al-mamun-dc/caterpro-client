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
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-500">{description}</p>
        </div>
        {viewAllHref ? (
          <Button
            nativeButton={false}
            render={<Link href={viewAllHref} />}
            variant="outline"
            size="sm"
            className="rounded-lg border-emerald-200 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
          >
            {viewAllLabel}
          </Button>
        ) : null}
      </div>

      {users.length === 0 ? (
        <div className="p-5 sm:p-6">
          <EmptyState title="No users found" description={emptyDescription} />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-medium tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {user.name}
                    {user.id === currentUserId ? (
                      <span className="ml-2 text-xs font-normal text-slate-500">
                        (You)
                      </span>
                    ) : null}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{user.email}</td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {user.phone ?? "—"}
                  </td>
                  <td className="px-5 py-3.5">
                    {user.id === currentUserId ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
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
                  <td className="px-5 py-3.5 text-slate-600">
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
