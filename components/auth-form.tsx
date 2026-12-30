'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, ShieldCheck } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BrandMark } from '@/components/brand-mark'
import { cn } from '@/lib/utils'

type Mode = 'login' | 'signup'

export function AuthForm({ initialMode = 'login' }: { initialMode?: Mode }) {
  const router = useRouter()
  const [mode, setMode] = useState<Mode>(initialMode)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '')
    const password = String(form.get('password') ?? '')

    const { error } =
      mode === 'signup'
        ? await authClient.signUp.email({
            email,
            password,
            name: String(form.get('name') ?? '').trim(),
          })
        : await authClient.signIn.email({ email, password })

    if (error) {
      setPending(false)
      setError(
        mode === 'signup'
          ? 'We couldn’t create your account. Check your details and try again.'
          : 'Invalid email or password.',
      )
      return
    }
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col items-center gap-6 rounded-2xl border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
        <BrandMark />
        <div className="flex flex-col gap-1 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">
            Welcome to GomultiPay
          </h1>
          <p className="text-sm text-muted-foreground text-pretty">
            {mode === 'login'
              ? 'Sign in to manage your payments.'
              : 'Create a business account in under a minute.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid w-full grid-cols-2 gap-1 rounded-lg bg-muted p-1"
        >
          {(['login', 'signup'] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={mode === value}
              onClick={() => {
                setMode(value)
                setError(null)
              }}
              className={cn(
                'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                mode === value
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {value === 'login' ? 'Login' : 'Sign Up'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
          {mode === 'signup' && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                name="name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={60}
                placeholder="Mike Johnson"
                className="h-11"
              />
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@company.com"
              className="h-11"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={
                mode === 'signup' ? 'new-password' : 'current-password'
              }
              required
              minLength={8}
              placeholder="At least 8 characters"
              className="h-11"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" className="h-11" disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
            {mode === 'login' ? 'Login' : 'Create account'}
          </Button>
        </form>
      </div>

      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 text-success" aria-hidden="true" />
        256-bit encrypted · Secure payments by GomultiPay
      </p>
    </div>
  )
}