'use server'

import { randomBytes } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { eq, not } from 'drizzle-orm'
import { db } from '@/lib/db'
import { cards, payLinks, transactions } from '@/lib/db/schema'
import { getSession, getUserIdOrThrow } from '@/lib/session'
import { getAvailableBalanceCents } from '@/lib/data'
import { parseDollarsToCents } from '@/lib/format'

type Result<T> = { ok: true; data: T } | { ok: false; error: string }

function slugBase(name: string) {
  const first = name.trim().split(/\s+/)[0] ?? ''
  const cleaned = first.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20)
  return cleaned || 'pay'
}

export async function createPayLink(
  description: unknown,
): Promise<Result<{ slug: string }>> {
  const session = await getSession()
  if (!session?.user) return { ok: false, error: 'Please sign in again.' }

  if (typeof description !== 'string') {
    return { ok: false, error: 'Enter a description.' }
  }
  const text = description.trim()
  if (text.length < 2 || text.length > 80) {
    return { ok: false, error: 'Description must be 2–80 characters.' }
  }

  const base = slugBase(session.user.name)
  for (let attempt = 0; attempt < 3; attempt++) {
    const slug = `${base}-${randomBytes(3).toString('hex')}`
    const inserted = await db
      .insert(payLinks)
      .values({ userId: session.user.id, slug, description: text })
      .onConflictDoNothing({ target: payLinks.slug })
      .returning({ slug: payLinks.slug })
    if (inserted[0]) return { ok: true, data: { slug: inserted[0].slug } }
  }
  return { ok: false, error: 'Could not create a link. Please try again.' }
}

export async function requestWithdrawal(
  amount: unknown,
): Promise<Result<null>> {
  const userId = await getUserIdOrThrow()
  const cents = parseDollarsToCents(amount)
  if (cents === null) return { ok: false, error: 'Enter a valid amount.' }

  const available = await getAvailableBalanceCents(userId)
  if (cents > available) {
    return { ok: false, error: 'Amount exceeds your available balance.' }
  }

  await db.insert(transactions).values({
    userId,
    description: 'Withdrawal to bank',
    type: 'OUT',
    amountCents: cents,
    status: 'pending',
    method: 'bank',
  })
  revalidatePath('/dashboard')
  return { ok: true, data: null }
}

export async function toggleCardFreeze(): Promise<Result<{ frozen: boolean }>> {
  const userId = await getUserIdOrThrow()
  const [card] = await db
    .update(cards)
    .set({ frozen: not(cards.frozen) })
    .where(eq(cards.userId, userId))
    .returning({ frozen: cards.frozen })
  if (!card) return { ok: false, error: 'Card not found.' }
  revalidatePath('/card')
  revalidatePath('/dashboard')
  return { ok: true, data: { frozen: card.frozen } }
}