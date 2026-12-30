import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { ShieldCheck } from 'lucide-react'
import { db } from '@/lib/db'
import { payLinks, user } from '@/lib/db/schema'
import { BrandMark } from '@/components/brand-mark'
import { PayForm } from '@/components/pay/pay-form'

async function getPayLink(slug: string) {
  if (slug.length > 64) return null
  const [row] = await db
    .select({ description: payLinks.description, name: user.name })
    .from(payLinks)
    .innerJoin(user, eq(user.id, payLinks.userId))
    .where(eq(payLinks.slug, slug))
  return row ?? null
}

export const metadata: Metadata = {
  title: 'Pay · GomultiPay',
  robots: { index: false },
}

export default async function PayPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const link = await getPayLink(slug)
  if (!link) notFound()

  const firstName = link.name.split(' ')[0]
  const whopAccountId =
    process.env.WHOP_ACCOUNT_ID ?? process.env.NEXT_PUBLIC_WHOP_ACCOUNT_ID ?? ''

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 py-12">
      <BrandMark />
      <div className="flex w-full max-w-md flex-col items-center gap-6 rounded-2xl border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">
            {`Pay ${firstName}`}
          </h1>
          <p className="text-sm text-muted-foreground">{link.description}</p>
        </div>
        <PayForm slug={slug} recipient={firstName} whopAccountId={whopAccountId} />
      </div>
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="size-4 text-success" aria-hidden="true" />
        256-bit encrypted · Secure checkout
      </p>
    </main>
  )
}