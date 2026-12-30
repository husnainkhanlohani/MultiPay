// components/pay/pay-form.tsx
'use client'

import { useMemo, useState, useTransition } from 'react'
import { ArrowLeft, CheckCircle2, DollarSign, Loader2, Smartphone, Wallet } from 'lucide-react'
import { Checkout, CheckoutElement, WhopElements } from '@whop/elements-react'
import { loadWhop } from '@whop/elements'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const METHODS = [
  { value: 'apple_pay', label: 'Apple Pay', icon: Smartphone },
  { value: 'google_pay', label: 'Google Pay', icon: Wallet },
  { value: 'cash_app', label: 'Cash App', icon: DollarSign },
]

export function PayForm({ slug, recipient }: { slug: string; recipient: string }) {
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('apple_pay')
  const [checkoutId, setCheckoutId] = useState<string | null>(null)
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const whopElements = useMemo(
    () => (typeof window !== 'undefined' ? loadWhop() : null),
    [],
  )

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)

    startTransition(async () => {
      try {
        const res = await fetch('/api/create-checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount, slug, method }),
        })

        const data = await res.json()
        if (data.id) {
          setCheckoutId(data.id)
        } else {
          setError(data.error || 'Could not start payment.')
        }
      } catch {
        setError('Something went wrong.')
      }
    })
  }

  if (completed) {
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Payment submitted</h2>
          <p className="text-sm text-muted-foreground">
            Your ${Number(amount).toFixed(2)} payment to {recipient} is being processed.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setCompleted(false)
            setCheckoutId(null)
            setAmount('')
          }}
        >
          Make another payment
        </Button>
      </div>
    )
  }

  if (checkoutId && whopElements) {
    const returnUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/pay/${encodeURIComponent(slug)}`
        : undefined

    return (
      <div className="flex w-full flex-col gap-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCheckoutId(null)}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Change amount
          </button>
          <span className="text-sm font-semibold tabular-nums">
            ${Number(amount).toFixed(2)}
          </span>
        </div>

        <div className="rounded-xl border bg-background p-2">
          <WhopElements elements={whopElements} appearance={{ theme: 'dark' }}>
            <Checkout
              checkoutConfiguration={checkoutId}
              returnUrl={returnUrl}
              onComplete={(completion) => {
                if (completion.result === 'payment') {
                  setCompleted(true)
                }
              }}
            >
              <CheckoutElement
                onError={(e) => setError(e.message || 'Could not load payment form.')}
              />
            </Checkout>
          </WhopElements>
        </div>

        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="amount" className="text-sm font-medium text-muted-foreground">
          Enter Amount ($)
        </label>
        <div className="flex items-center gap-1 rounded-xl border bg-background px-4 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
          <span className="text-3xl font-semibold text-muted-foreground" aria-hidden="true">$</span>
          <input
            id="amount"
            name="amount"
            inputMode="decimal"
            autoComplete="off"
            required
            value={amount}
            onChange={(event) => setAmount(event.target.value.replace(/[^\d.]/g, ''))}
            placeholder="0.00"
            className="h-16 w-full bg-transparent text-4xl font-bold tabular-nums outline-none placeholder:text-muted-foreground/50"
          />
        </div>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium text-muted-foreground">Payment method</legend>
        <div className="grid grid-cols-3 gap-2">
          {METHODS.map(({ value, label, icon: Icon }) => (
            <label
              key={value}
              className={cn(
                'flex cursor-pointer flex-col items-center gap-2 rounded-xl border p-3 text-center text-sm font-medium transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
                method === value
                  ? 'border-primary bg-primary/10 text-foreground'
                  : 'text-muted-foreground hover:border-primary/40',
              )}
            >
              <input
                type="radio"
                name="method"
                value={value}
                checked={method === value}
                onChange={() => setMethod(value)}
                className="sr-only"
              />
              <Icon className={cn('size-5', method === value && 'text-primary')} aria-hidden="true" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      <Button type="submit" size="lg" className="h-12 text-base" disabled={pending}>
        {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
        Pay Now
      </Button>
    </form>
  )
}