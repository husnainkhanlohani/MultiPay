'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'

export function LogoutButton() {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={async () => {
        setPending(true)
        await authClient.signOut()
        router.push('/login')
        router.refresh()
      }}
    >
      <LogOut aria-hidden="true" />
      <span className="hidden sm:inline">Logout</span>
      <span className="sr-only sm:hidden">Logout</span>
    </Button>
  )
}