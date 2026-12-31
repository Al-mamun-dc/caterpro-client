import { BadgeCheck, Wallet } from "lucide-react"

import { StatCard } from "@/components/dashboard/stat-card"
import { formatBDT } from "@/lib/dashboard-format"

type PaymentRevenueSectionProps = {
  totalRevenueReceived: number
  successfulTransactions: number
}

export function PaymentRevenueSection({
  totalRevenueReceived,
  successfulTransactions,
}: PaymentRevenueSectionProps) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Payment &amp; Revenue Overview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Settled payment transactions belonging to your catering business, in
          Bangladeshi Taka (BDT). Pending, failed and cancelled transactions are
          excluded.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <StatCard
          label="Total Revenue Received"
          value={formatBDT(totalRevenueReceived)}
          icon={Wallet}
          accent="emerald"
          hint="Sum of your successful payment transactions"
        />
        <StatCard
          label="Successful Transactions"
          value={successfulTransactions}
          icon={BadgeCheck}
          accent="emerald"
          hint="Completed/settled payment records only"
        />
      </div>
    </section>
  )
}
