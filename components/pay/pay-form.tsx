// components/pay/pay-form.tsx
'use client'

import { useState, useTransition } from 'react'
import { Loader2, Smartphone, Wallet, DollarSign } from 'lucide-react'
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
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    
    startTransition(async () => {
      try {
        const res = await fetch('/api/create-checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount, slug }),
        });
        
        const data = await res.json();
        if (data.url) {
          window.location.href = data.url; // Redirect to Whop's secure page
        } else {
          setError(data.error || 'Could not start payment.');
        }
      } catch (err) {
        setError('Something went wrong.');
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-6">
      {/* ... (Keep your existing Amount Input and Method Selection UI exactly as it is) ... */}
      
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