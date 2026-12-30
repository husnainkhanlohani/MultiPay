// components/pay/pay-form.tsx
'use client'

import { useMemo, useState } from 'react'
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react'
import {
  BrandingElement,
  EmailElement,
  PaymentElement,
  Payments,
  WhopElements,
  usePayments,
  useWhop,
} from '@whop/elements-react'
import { loadWhop } from '@whop/elements'
import { Button } from '@/components/ui/button'

function CustomPaymentFields({
  amount,
  slug,
  onSuccess,
  onBack,
}: {
  amount: string
  slug: string
  onSuccess: () => void
  onBack: () => void
}) {
  const payments = usePayments()
  const whop = useWhop()
  const [ready, setReady] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handlePay() {
    if (!payments || !whop || submitting) return
    setError(null)
    setSubmitting(true)

    try {
      const { confirmationToken } = await payments.createConfirmationToken({})
      const returnUrl = `${window.location.origin}/pay/${encodeURIComponent(slug)}`

      const res = await fetch('/api/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          confirmationToken,
          amount,
          slug,
          returnUrl,
        }),
      })

      const payment = await res.json()
      if (!res.ok) {
        setError(payment.error || 'Could not process payment.')
        setSubmitting(false)
        return
      }

      if (payment.status === 'paid') {
        onSuccess()
        return
      }

      const result = await whop.payments.handleNextAction({
        clientSecret: payment.client_secret,
      })

      if (result.redirected) return

      if (result.status === 'succeeded' || result.status === 'processing') {
        onSuccess()
        return
      }

      setError(result.lastPaymentError?.message ?? 'Payment was not completed. Please try again.')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong.'
      if (!message.includes('payment_request_cancelled')) {
        setError(message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Change amount
        </button>
        <span className="text-sm font-semibold tabular-nums">
          ${Number(amount).toFixed(2)}
        </span>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border bg-background p-4">
        <EmailElement />
        <PaymentElement
          onChange={(event) => setReady(event.complete)}
          onError={(e) => setError(e.message || 'Could not load payment methods.')}
        />
        <BrandingElement />
      </div>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      <Button
        type="button"
        size="lg"
        className="h-12 text-base"
        disabled={!ready || submitting}
        onClick={handlePay}
      >
        {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
        {`Pay $${Number(amount).toFixed(2)}`}
      </Button>
    </div>
  )
}

export function PayForm({
  slug,
  recipient,
  whopAccountId,
}: {
  slug: string
  recipient: string
  whopAccountId: string
}) {
  const [amount, setAmount] = useState('')
  const [showPayment, setShowPayment] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const whopElements = useMemo(
    () => (typeof window !== 'undefined' ? loadWhop() : null),
    [],
  )

  function handleContinue(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    const parsed = Number(amount)
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError('Please enter a valid amount.')
      return
    }
    if (!whopAccountId) {
      setError('WHOP_ACCOUNT_ID is not configured on the server yet.')
      return
    }
    setShowPayment(true)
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
            setShowPayment(false)
            setAmount('')
          }}
        >
          Make another payment
        </Button>
      </div>
    )
  }

  if (showPayment && whopElements && whopAccountId) {
    const amountCents = Math.round(Number(amount) * 100)
    const returnUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/pay/${encodeURIComponent(slug)}`
        : undefined

    return (
      <WhopElements elements={whopElements} appearance={{ theme: 'dark' }}>
        <Payments
          accountId={whopAccountId}
          currency="usd"
          amount={amountCents}
          returnUrl={returnUrl}
        >
          <CustomPaymentFields
            amount={amount}
            slug={slug}
            onSuccess={() => setCompleted(true)}
            onBack={() => setShowPayment(false)}
          />
        </Payments>
      </WhopElements>
    )
  }

  return (
    <form onSubmit={handleContinue} className="flex w-full flex-col gap-6">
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

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      <Button type="submit" size="lg" className="h-12 text-base">
        Continue to Pay
      </Button>
    </form>
  )
}