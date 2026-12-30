import { Snowflake } from 'lucide-react'
import type { Card } from '@/lib/db/schema'
import { cn } from '@/lib/utils'

export function VirtualCard({ card, holder }: { card: Card; holder: string }) {
  const expiry = `${String(card.expMonth).padStart(2, '0')}/${String(card.expYear).slice(-2)}`

  return (
    <div
      role="img"
      aria-label={`Visa virtual card ending in ${card.last4}${card.frozen ? ', frozen' : ''}`}
      className={cn(
        'relative flex aspect-[1.586] w-full max-w-sm flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-brand-violet p-6 text-primary-foreground shadow-xl transition-[filter]',
        card.frozen && 'grayscale',
      )}
    >
      <div className="flex items-start justify-between">
        <span className="text-sm font-semibold tracking-tight opacity-90">
          GomultiPay Business
        </span>
        <span className="text-xs font-medium uppercase tracking-widest opacity-75">
          Virtual
        </span>
      </div>

      <div
        aria-hidden="true"
        className="h-8 w-11 rounded-md bg-primary-foreground/25 ring-1 ring-primary-foreground/30"
      />

      <p
        aria-hidden="true"
        className="font-mono text-xl tracking-[0.2em] tabular-nums sm:text-2xl"
      >
        {`•••• •••• •••• ${card.last4}`}
      </p>

      <div aria-hidden="true" className="flex items-end justify-between">
        <div className="flex gap-6">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider opacity-70">
              Card holder
            </span>
            <span className="max-w-40 truncate text-sm font-medium">
              {holder}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider opacity-70">
              Expires
            </span>
            <span className="text-sm font-medium tabular-nums">{expiry}</span>
          </div>
        </div>
        <span className="text-2xl font-black italic tracking-tight">VISA</span>
      </div>

      {card.frozen && (
        <div className="absolute inset-0 flex items-center justify-center bg-foreground/40">
          <span className="flex items-center gap-2 rounded-full bg-background px-4 py-1.5 text-sm font-semibold text-foreground">
            <Snowflake className="size-4" aria-hidden="true" />
            Frozen
          </span>
        </div>
      )}
    </div>
  )
}