import { Receipt } from 'lucide-react'
import type { Transaction } from '@/lib/db/schema'
import { formatCents } from '@/lib/format'
import { cn } from '@/lib/utils'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

export function TransactionTable({
  transactions,
}: {
  transactions: Transaction[]
}) {
  return (
    <section
      aria-labelledby="tx-heading"
      className="flex flex-col rounded-2xl border bg-card text-card-foreground"
    >
      <div className="flex items-center justify-between border-b px-5 py-4">
        <h2 id="tx-heading" className="text-base font-semibold">
          Transaction History
        </h2>
        <span className="text-xs text-muted-foreground">Last 20</span>
      </div>

      {transactions.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-5 py-12 text-center">
          <Receipt className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="font-medium">No transactions yet</p>
          <p className="max-w-xs text-sm text-muted-foreground text-pretty">
            Create a pay link with Receive Money to collect your first payment.
          </p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-5">Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="pr-5 text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((tx) => (
              <TableRow key={tx.id}>
                <TableCell className="pl-5 text-muted-foreground">
                  {dateFormat.format(tx.createdAt)}
                </TableCell>
                <TableCell className="font-medium">{tx.description}</TableCell>
                <TableCell>
                  <span
                    className={cn(
                      'rounded-md px-2 py-0.5 text-xs font-semibold',
                      tx.type === 'IN'
                        ? 'bg-success/10 text-success'
                        : 'bg-primary/10 text-primary',
                    )}
                  >
                    {tx.type}
                  </span>
                </TableCell>
                <TableCell
                  className={cn(
                    'text-right font-semibold tabular-nums',
                    tx.type === 'IN' && 'text-success',
                  )}
                >
                  {`${tx.type === 'IN' ? '+' : '−'}${formatCents(tx.amountCents)}`}
                </TableCell>
                <TableCell className="pr-5 text-right">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 text-xs font-medium',
                      tx.status === 'completed'
                        ? 'text-success'
                        : 'text-muted-foreground',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'size-1.5 rounded-full',
                        tx.status === 'completed'
                          ? 'bg-success'
                          : 'bg-muted-foreground',
                      )}
                    />
                    {tx.status === 'completed' ? 'Completed' : 'Pending'}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  )
}