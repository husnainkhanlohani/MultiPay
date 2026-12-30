'use server'

import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { payLinks, transactions } from '@/lib/db/schema'
import { MAX_PAYMENT_CENTS, parseDollarsToCents } from '@/lib/format'

const METHODS = ['apple_pay', 'google_pay', 'cash_app'] as const
export type PaymentMethod = (typeof METHODS)[number]

export async function submitPayment(input: {
  slug: unknown
  amount: unknown
  method: unknown
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (typeof input.slug !== 'string' || input.slug.length > 64) {
    return { ok: false, error: 'This pay link is invalid.' }
  }
  if (!METHODS.includes(input.method as PaymentMethod)) {
    return { ok: false, error: 'Choose a payment method.' }
  }
  const cents = parseDollarsToCents(input.amount)
  if (cents === null || cents > MAX_PAYMENT_CENTS) {
    return { ok: false, error: 'Enter an amount between $0.01 and $10,000.' }
  }

  const [link] = await db
    .select({ userId: payLinks.userId, description: payLinks.description })
    .from(payLinks)
    .where(eq(payLinks.slug, input.slug))
  if (!link) return { ok: false, error: 'This pay link no longer exists.' }

  // No payment processor is connected yet, so the payment is recorded as
  // pending and never counted toward the recipient's available balance.
  await db.insert(transactions).values({
    userId: link.userId,
    description: link.description,
    type: 'IN',
    amountCents: cents,
    status: 'pending',
    method: input.method as PaymentMethod,
  })
  return { ok: true }
}