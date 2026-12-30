import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { confirmationToken, amount, slug, returnUrl } = await req.json()
    const parsedAmount = Number(amount)
    if (!confirmationToken || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json({ error: 'Invalid payment request.' }, { status: 400 })
    }

    const accountId = process.env.WHOP_ACCOUNT_ID || process.env.NEXT_PUBLIC_WHOP_ACCOUNT_ID
    if (!accountId) {
      return NextResponse.json(
        { error: 'WHOP_ACCOUNT_ID is not configured on the server.' },
        { status: 500 },
      )
    }

    const res = await fetch('https://api.whop.com/api/v1/payments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.WHOP_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        account_id: accountId,
        confirmation_token: confirmationToken,
        variant: {
          title: 'MultiPay Transfer',
          billing_type: 'one_time',
          initial_price: parsedAmount,
          currency: 'usd',
          ...(process.env.WHOP_PRODUCT_ID
            ? { product_id: process.env.WHOP_PRODUCT_ID }
            : {}),
        },
        metadata: {
          pay_link_slug: slug,
          amount_dollars: String(parsedAmount),
          description: 'GomultiPay Transfer',
        },
        ...(returnUrl ? { return_url: returnUrl } : {}),
      }),
    })

    const data = await res.json()
    if (!res.ok) {
      console.error('[api/pay] Payment API error:', res.status, data)
      return NextResponse.json(
        { error: data?.error?.message || data?.message || 'Payment failed.' },
        { status: res.status },
      )
    }

    return NextResponse.json({
      id: data.id,
      status: data.status,
      client_secret: data.client_secret,
    })
  } catch (error) {
    console.error('[api/pay] Unexpected error:', error)
    return NextResponse.json({ error: 'Failed to process payment.' }, { status: 500 })
  }
}
