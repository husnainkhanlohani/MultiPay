import { cn } from '@/lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <span
        aria-hidden="true"
        className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground"
      >
        G
      </span>
      <span className="text-lg font-semibold tracking-tight">
        Gomulti<span className="text-primary">Pay</span>
      </span>
    </span>
  )
}