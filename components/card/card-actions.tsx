'use client'

import { useTransition } from 'react'
import { Eye, Loader2, Snowflake, Sun, Wallet } from 'lucide-react'
import { toast } from 'sonner'
import { toggleCardFreeze } from '@/app/actions/account'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export function CardActions({
  frozen,
  last4,
  expiry,
  holder,
}: {
  frozen: boolean
  last4: string
  expiry: string
  holder: string
}) {
  const [pending, startTransition] = useTransition()

  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
      <Button
        variant="outline"
        size="lg"
        className="h-12"
        onClick={() =>
          toast.info('Apple Wallet provisioning turns on once card issuing is connected.')
        }
      >
        <Wallet aria-hidden="true" />
        Add to Apple Wallet
      </Button>

      <Dialog>
        <DialogTrigger
          render={<Button variant="outline" size="lg" className="h-12" />}
        >
          <Eye aria-hidden="true" />
          View Details
        </DialogTrigger>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Card details</DialogTitle>
            <DialogDescription>
              Full card numbers are never stored in GomultiPay.
            </DialogDescription>
          </DialogHeader>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <dt className="text-muted-foreground">Card holder</dt>
            <dd className="text-right font-medium">{holder}</dd>
            <dt className="text-muted-foreground">Number</dt>
            <dd className="text-right font-mono font-medium">{`•••• ${last4}`}</dd>
            <dt className="text-muted-foreground">Expires</dt>
            <dd className="text-right font-medium tabular-nums">{expiry}</dd>
            <dt className="text-muted-foreground">Network</dt>
            <dd className="text-right font-medium">Visa</dd>
            <dt className="text-muted-foreground">Status</dt>
            <dd className="text-right font-medium">{frozen ? 'Frozen' : 'Active'}</dd>
          </dl>
        </DialogContent>
      </Dialog>

      <Button
        variant={frozen ? 'default' : 'destructive'}
        size="lg"
        className="h-12"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await toggleCardFreeze()
            if (!result.ok) {
              toast.error(result.error)
              return
            }
            toast.success(result.data.frozen ? 'Card frozen' : 'Card unfrozen')
          })
        }
      >
        {pending ? (
          <Loader2 className="animate-spin" aria-hidden="true" />
        ) : frozen ? (
          <Sun aria-hidden="true" />
        ) : (
          <Snowflake aria-hidden="true" />
        )}
        {frozen ? 'Unfreeze Card' : 'Freeze Card'}
      </Button>
    </div>
  )
}