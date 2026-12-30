import 'server-only'
import { and, desc, eq, gte, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { cards, transactions } from '@/lib/db/schema'

function startOfMonth() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), 1)
}

function startOfDay() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export async function getAvailableBalanceCents(userId: string) {
  const [row] = await db
    .select({
      balance: sql<string>`coalesce(sum(case
        when ${transactions.type} = 'IN' and ${transactions.status} = 'completed' then ${transactions.amountCents}
        when ${transactions.type} = 'OUT' then -${transactions.amountCents}
        else 0 end), 0)`,
    })
    .from(transactions)
    .where(eq(transactions.userId, userId))
  return Number(row?.balance ?? 0)
}

export async function getDashboardData(userId: string) {
  const monthStart = startOfMonth()

  const [balanceCents, [monthly], recent, [activeCards]] = await Promise.all([
    getAvailableBalanceCents(userId),
    db
      .select({
        received: sql<string>`coalesce(sum(case when ${transactions.status} = 'completed' then ${transactions.amountCents} else 0 end), 0)`,
        pending: sql<string>`coalesce(sum(case when ${transactions.status} = 'pending' then ${transactions.amountCents} else 0 end), 0)`,
      })
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, 'IN'),
          gte(transactions.createdAt, monthStart),
        ),
      ),
    db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt))
      .limit(20),
    db
      .select({ count: sql<string>`count(*)` })
      .from(cards)
      .where(and(eq(cards.userId, userId), eq(cards.frozen, false))),
  ])

  return {
    balanceCents,
    receivedThisMonthCents: Number(monthly?.received ?? 0),
    pendingThisMonthCents: Number(monthly?.pending ?? 0),
    activeCards: Number(activeCards?.count ?? 0),
    transactions: recent,
  }
}

function randomLast4() {
  return String(Math.floor(1000 + Math.random() * 9000))
}

export async function getOrCreateCard(userId: string) {
  const now = new Date()
  await db
    .insert(cards)
    .values({
      userId,
      last4: randomLast4(),
      expMonth: now.getMonth() + 1,
      expYear: now.getFullYear() + 4,
    })
    .onConflictDoNothing({ target: cards.userId })

  const [card] = await db.select().from(cards).where(eq(cards.userId, userId))
  return card
}

export async function getCardSpending(userId: string) {
  const [row] = await db
    .select({
      month: sql<string>`coalesce(sum(${transactions.amountCents}), 0)`,
      today: sql<string>`coalesce(sum(case when ${transactions.createdAt} >= ${startOfDay().toISOString()} then ${transactions.amountCents} else 0 end), 0)`,
    })
    .from(transactions)
    .where(
      and(
        eq(transactions.userId, userId),
        eq(transactions.type, 'OUT'),
        gte(transactions.createdAt, startOfMonth()),
      ),
    )
  return {
    monthCents: Number(row?.month ?? 0),
    todayCents: Number(row?.today ?? 0),
  }
}