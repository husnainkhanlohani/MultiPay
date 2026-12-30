import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { getSession } from '@/lib/session'

export const metadata: Metadata = {
  title: 'Login · GomultiPay',
  description: 'Sign in to your GomultiPay business account.',
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>
}) {
  const session = await getSession()
  if (session?.user) redirect('/dashboard')

  const { mode } = await searchParams

  return (
    <main className="flex min-h-svh items-center justify-center px-4 py-12">
      <AuthForm initialMode={mode === 'signup' ? 'signup' : 'login'} />
    </main>
  )
}