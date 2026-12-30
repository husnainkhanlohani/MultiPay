'use client'

import { useState, useTransition } from 'react'
import { ArrowDownLeft, Check, Copy, Link2, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { createPayLink } from '@/app/actions/account'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export function ReceiveMoneyDialog() {
  const [open, setOpen] = useState(false)
  const [description, setDescription] = useState('')
  const [link, setLink] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [pending, startTransition] = useTransition()

  function reset() {
    setDescription('')
    setLink(null)
    setError(null)
    setCopied(false)
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    startTransition(async () => {
      const result = await createPayLink(description)
      if (!result.ok) {
        setError(result.error)
        return
      }
      setLink(`${window.location.origin}/pay/${result.data.slug}`)
    })
  }

  async function copyLink() {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      toast.success('Pay link copied')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Copy failed. Select the link and copy it manually.')
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) reset()
      }}
    >
      <DialogTrigger
        render={
          <Button
            size="lg"
            className="h-14 bg-success text-base text-success-foreground hover:bg-success/90"
          />
        }
      >
        <ArrowDownLeft aria-hidden="true" />
        Receive Money
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Pay Link</DialogTitle>
          <DialogDescription>
            Share a link with your client to collect a payment.
          </DialogDescription>
        </DialogHeader>

        {link ? (
          <div className="flex flex-col gap-3">
            <Label htmlFor="pay-link">Your pay link</Label>
            <div className="flex items-center gap-2">
              <Input
                id="pay-link"
                readOnly
                value={link}
                onFocus={(event) => event.currentTarget.select()}
                className="h-11 font-medium"
              />
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="size-11 shrink-0"
                onClick={copyLink}
                aria-label="Copy pay link"
              >
                {copied ? (
                  <Check className="text-success" aria-hidden="true" />
                ) : (
                  <Copy aria-hidden="true" />
                )}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              {`"${description.trim()}" · Payments appear in your transaction history.`}
            </p>
            <Button type="button" variant="secondary" onClick={reset}>
              Create another link
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="pay-description">Description</Label>
              <Input
                id="pay-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Dispatch Fee"
                required
                minLength={2}
                maxLength={80}
                className="h-11"
              />
              <p className="text-sm text-muted-foreground">
                The client will enter the amount on the next page.
              </p>
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" disabled={pending}>
              {pending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Link2 aria-hidden="true" />
              )}
              Generate Link
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}