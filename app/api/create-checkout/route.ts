// app/api/create-checkout/route.ts
import { NextResponse } from 'next/server';

const ALLOWED_METHODS: Record<string, string> = {
  apple_pay: 'apple_pay',
  google_pay: 'google_pay',
  cash_app: 'cashapp',
}

export async function POST(req: Request) {
  try {
    const { amount, slug, method } = await req.json()
    const parsedAmount = Number(amount)
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json({ error: 'Please enter a valid amount.' }, { status: 400 })
    }

    const whopMethod = ALLOWED_METHODS[String(method)] ?? 'apple_pay'

    // Create checkout configuration restricted to the selected wallet (cards disabled)
    const res = await fetch('https://api.whop.com/api/v1/checkout_configurations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.WHOP_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        variant: {
          title: 'MultiPay Transfer',
          billing_type: 'one_time',
          initial_price: parsedAmount,
          currency: 'usd',
          ...(process.env.WHOP_PRODUCT_ID
            ? { product_id: process.env.WHOP_PRODUCT_ID }
            : {}),
        },
        mode: 'payment',
        payment_method_configuration: {
          enabled: [whopMethod],
          disabled: ['card'],
          include_platform_defaults: false,
        },
        metadata: {
          pay_link_slug: slug,
          amount_dollars: String(parsedAmount),
          payment_method: whopMethod,
          description: 'GomultiPay Transfer',
        },
      }),
    })

    const data = await res.json()
    if (!res.ok) {
      console.error('[create-checkout] Checkout API error:', res.status, data)
      return NextResponse.json(
        { error: data?.error?.message || data?.message || 'Could not start payment.' },
        { status: res.status },
      )
    }

    return NextResponse.json({ id: data.id, url: data.purchase_url || data.url })
  } catch (error) {
    console.error('[create-checkout] Unexpected error:', error)
    return NextResponse.json({ error: 'Failed to create checkout' }, { status: 500 })
  }
}