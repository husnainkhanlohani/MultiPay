# Business Logic & Rules

## 1. Commission Model
- Standard Fee: 10% of every incoming transaction.
- Example: Client pays $100 -> Whop takes ~$3.20 -> GomultiPay takes $10 -> User gets $86.80.

## 2. Dynamic PayLinks
- Users do NOT set a fixed price.
- The Client enters the amount at checkout.
- Whop API uses `price_override` to handle custom amounts.

## 3. Payout Limits (MVP)
- Unverified Recipients: Max $150 per transaction.
- Verified Recipients: No limit (subject to Whop platform caps).
- Preferred Method: Virtual Card Spending (No limits, no fees).

## 4. Balance Management
- Balances are stored in Supabase `balances` table.
- Updates are ONLY triggered by verified Whop Webhooks.
- Idempotency: Check `reference_id` to prevent double-counting payments.

## 5. Security
- Row-Level Security (RLS) enabled on all Supabase tables.
- Whop API Keys stored in Supabase Secrets (never in frontend).
- Webhook Signature verification required.