'use client'

import { useState, useTransition } from 'react'
import { ArrowUpRight, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { requestWithdrawal } from '@/app/actions/account'
import { formatCents } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export function WithdrawDialog({ balanceCents }: { balanceCents: number }) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    startTransition(async () => {
      const result = await requestWithdrawal(amount)
      if (!result.ok) {
        setError(result.error)
        return
      }
      toast.success('Withdrawal requested')
      setOpen(false)
      setAmount('')
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setError(null)
      }}
    >
      <DialogTrigger render={<Button size="lg" className="h-14 text-base" />}>
        <ArrowUpRight aria-hidden="true" />
        Spend / Withdraw
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Withdraw to bank</DialogTitle>
          <DialogDescription>
            {`Available: ${formatCents(balanceCents)}. Withdrawals stay pending until processed.`}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="withdraw-amount">Amount (USD)</Label>
            <Input
              id="withdraw-amount"
              inputMode="decimal"
              value={amount}
              onChange={(event) =>
                setAmount(event.target.value.replace(/[^\d.]/g, ''))
              }
              placeholder="0.00"
              required
              className="h-11 tabular-nums"
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Request withdrawal
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}