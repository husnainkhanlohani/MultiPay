import { formatCents } from '@/lib/format'
import { Progress } from '@/components/ui/progress'

function LimitRow({
  label,
  spentCents,
  limitCents,
}: {
  label: string
  spentCents: number
  limitCents: number
}) {
  const percent = Math.min(100, Math.round((spentCents / limitCents) * 100))
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm text-muted-foreground tabular-nums">
          <span className="font-semibold text-foreground">
            {formatCents(spentCents)}
          </span>
          {` of ${formatCents(limitCents)}`}
        </span>
      </div>
      <Progress value={percent} aria-label={`${label}: ${percent}% used`} />
      <span className="text-xs text-muted-foreground">
        {`${formatCents(Math.max(0, limitCents - spentCents))} remaining`}
      </span>
    </div>
  )
}

export function SpendingLimits({
  monthSpentCents,
  todaySpentCents,
  monthlyLimitCents,
  dailyLimitCents,
}: {
  monthSpentCents: number
  todaySpentCents: number
  monthlyLimitCents: number
  dailyLimitCents: number
}) {
  return (
    <section
      aria-labelledby="limits-heading"
      className="flex flex-col gap-6 rounded-2xl border bg-card p-6 text-card-foreground"
    >
      <div className="flex flex-col gap-1">
        <h2 id="limits-heading" className="text-base font-semibold">
          Card Spending Limits
        </h2>
        <p className="text-sm text-muted-foreground">
          Limits reset at midnight and on the first of each month.
        </p>
      </div>
      <LimitRow
        label="Daily limit"
        spentCents={todaySpentCents}
        limitCents={dailyLimitCents}
      />
      <LimitRow
        label="Monthly limit"
        spentCents={monthSpentCents}
        limitCents={monthlyLimitCents}
      />
    </section>
  )
}