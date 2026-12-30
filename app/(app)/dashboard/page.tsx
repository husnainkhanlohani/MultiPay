import type { Metadata } from 'next'
import { BalanceCard } from '@/components/dashboard/balance-card'
import { QuickStats } from '@/components/dashboard/quick-stats'
import { TransactionTable } from '@/components/dashboard/transaction-table'
import { getDashboardData } from '@/lib/data'
import { requireUser } from '@/lib/session'

export const metadata: Metadata = { title: 'Dashboard · GomultiPay' }

export default async function DashboardPage() {
  const user = await requireUser()
  const data = await getDashboardData(user.id)

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
          {`Good to see you, ${user.name.split(' ')[0]}`}
        </h1>
        <p className="text-sm text-muted-foreground">
          Here is where your business money stands today.
        </p>
      </div>
      <BalanceCard balanceCents={data.balanceCents} />
      <QuickStats
        receivedCents={data.receivedThisMonthCents}
        pendingCents={data.pendingThisMonthCents}
        activeCards={data.activeCards}
      />
      <TransactionTable transactions={data.transactions} />
    </>
  )
}