// app/api/create-checkout/route.ts
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { amount, slug } = await req.json()

    // Call Whop v1 API to create a checkout configuration
    const res = await fetch('https://api.whop.com/api/v1/checkout_configurations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.WHOP_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        variant_id: process.env.WHOP_VARIANT_ID,
        mode: 'payment',
        metadata: {
          pay_link_slug: slug,
          amount_dollars: String(amount ?? ''),
          description: 'GomultiPay Transfer',
        },
      }),
    })

    const data = await res.json()
    if (!res.ok) {
      console.error('[create-checkout] Whop API error:', res.status, data)
      return NextResponse.json(
        { error: data?.error?.message || data?.message || 'Whop API error' },
        { status: res.status },
      )
    }

    return NextResponse.json({ url: data.purchase_url || data.url })
  } catch (error) {
    console.error('[create-checkout] Unexpected error:', error)
    return NextResponse.json({ error: 'Failed to create checkout' }, { status: 500 })
  }
}