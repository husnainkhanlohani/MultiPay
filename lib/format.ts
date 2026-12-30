const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

export function formatCents(cents: number) {
  return usd.format(cents / 100)
}

export const MAX_PAYMENT_CENTS = 1_000_000

export function parseDollarsToCents(value: unknown): number | null {
  if (typeof value !== 'number' && typeof value !== 'string') return null
  const text = String(value).trim()
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(text)) return null
  const cents = Math.round(Number(text) * 100)
  if (!Number.isSafeInteger(cents) || cents <= 0) return null
  return cents
}