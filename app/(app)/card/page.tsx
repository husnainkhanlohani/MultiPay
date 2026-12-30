import type { Metadata } from 'next'
import { CardActions } from '@/components/card/card-actions'
import { SpendingLimits } from '@/components/card/spending-limits'
import { VirtualCard } from '@/components/card/virtual-card'
import { getCardSpending, getOrCreateCard } from '@/lib/data'
import { requireUser } from '@/lib/session'

export const metadata: Metadata = { title: 'Virtual Card · GomultiPay' }

export default async function CardPage() {
  const user = await requireUser()
  const [card, spending] = await Promise.all([
    getOrCreateCard(user.id),
    getCardSpending(user.id),
  ])
  const expiry = `${String(card.expMonth).padStart(2, '0')}/${String(card.expYear).slice(-2)}`

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Virtual Card</h1>
        <p className="text-sm text-muted-foreground">
          Use your card for fuel, tolls, and business expenses.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section
          aria-label="Your card"
          className="flex flex-col items-center gap-6 rounded-2xl border bg-card p-6"
        >
          <VirtualCard card={card} holder={user.name} />
          <CardActions
            frozen={card.frozen}
            last4={card.last4}
            expiry={expiry}
            holder={user.name}
          />
        </section>
        <SpendingLimits
          monthSpentCents={spending.monthCents}
          todaySpentCents={spending.todayCents}
          monthlyLimitCents={card.monthlyLimitCents}
          dailyLimitCents={card.dailyLimitCents}
        />
      </div>
    </>
  )
}