import Link from 'next/link'
import { CreditCard, TrendingUp } from 'lucide-react'
import { formatCents } from '@/lib/format'

export function QuickStats({
  receivedCents,
  pendingCents,
  activeCards,
}: {
  receivedCents: number
  pendingCents: number
  activeCards: number
}) {
  return (
    <section aria-label="Quick stats" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="flex items-start justify-between gap-4 rounded-2xl border bg-card p-5 text-card-foreground">
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-medium text-muted-foreground">
            Total Received this Month
          </h3>
          <p className="text-2xl font-semibold tabular-nums">
            {formatCents(receivedCents)}
          </p>
          <p className="text-xs text-muted-foreground">
            {`${formatCents(pendingCents)} pending`}
          </p>
        </div>
        <span className="flex size-10 items-center justify-center rounded-lg bg-success/10 text-success">
          <TrendingUp className="size-5" aria-hidden="true" />
        </span>
      </div>
      <Link
        href="/card"
        className="flex items-start justify-between gap-4 rounded-2xl border bg-card p-5 text-card-foreground transition-colors hover:border-primary/50"
      >
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-medium text-muted-foreground">
            Active Cards
          </h3>
          <p className="text-2xl font-semibold tabular-nums">{activeCards}</p>
          <p className="text-xs text-muted-foreground">Manage virtual card</p>
        </div>
        <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <CreditCard className="size-5" aria-hidden="true" />
        </span>
      </Link>
    </section>
  )
}