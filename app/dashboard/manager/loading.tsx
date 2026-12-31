import { Skeleton } from "@/components/ui/skeleton"

export default function ManagerDashboardLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading manager dashboard">
      <div className="space-y-2">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      <div className="space-y-4">
        <Skeleton className="h-6 w-44" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Skeleton className="h-6 w-56" />
        <div className="grid gap-5 sm:grid-cols-2">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>

      <Skeleton className="h-56 w-full rounded-xl" />
    </div>
  )
}
