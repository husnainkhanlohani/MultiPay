// app/api/create-checkout/route.ts
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { amount, slug } = await req.json();

    // Call Whop API to create a checkout session
    const res = await fetch('https://api.whop.com/api/v2/checkouts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.WHOP_SECRET_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        items: [{ 
          variant_id: process.env.WHOP_VARIANT_ID, 
          quantity: 1 
        }],
        price_override: Math.round(amount * 100), // Convert dollars to cents
        metadata: { 
          pay_link_slug: slug,
          description: 'GomultiPay Transfer'
        },
        appearance: {
          theme: 'custom',
          variables: { colorPrimary: '#2563EB', showPoweredBy: false }
        }
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Whop API error');

    return NextResponse.json({ url: data.url });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create checkout' }, { status: 500 });
  }
}