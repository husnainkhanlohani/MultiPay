import { formatCents } from '@/lib/format'
import { ReceiveMoneyDialog } from '@/components/dashboard/receive-money-dialog'
import { WithdrawDialog } from '@/components/dashboard/withdraw-dialog'

export function BalanceCard({ balanceCents }: { balanceCents: number }) {
  return (
    <section
      aria-labelledby="balance-heading"
      className="flex flex-col gap-6 rounded-2xl border bg-card p-6 text-card-foreground shadow-sm sm:p-8"
    >
      <div className="flex flex-col gap-2">
        <h2
          id="balance-heading"
          className="text-sm font-medium text-muted-foreground"
        >
          Available Balance
        </h2>
        <p className="text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">
          {formatCents(balanceCents)}
        </p>
        <p className="text-sm text-muted-foreground">USD · Business account</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ReceiveMoneyDialog />
        <WithdrawDialog balanceCents={balanceCents} />
      </div>
    </section>
  )
}