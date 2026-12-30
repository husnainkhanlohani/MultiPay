// app/api/webhooks/whop/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { transactions, payLinks } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: Request) {
  const event = await req.json();

  if (event.type === 'payment.succeeded') {
    const slug = event.data.metadata.pay_link_slug;
    const amountCents = event.data.amount;
    const whopId = event.data.id;

    // Find the link to know who to credit
    const [link] = await db.select().from(payLinks).where(eq(payLinks.slug, slug));

    if (link) {
      await db.insert(transactions).values({
        userId: link.userId,
        description: link.description,
        type: 'IN',
        amountCents: amountCents,
        status: 'completed',
        referenceId: whopId,
      });
    }
  }

  return NextResponse.json({ received: true });
}