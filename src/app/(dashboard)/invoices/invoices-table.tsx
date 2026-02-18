'use client'

import { useState } from 'react'
import { InvoiceWithClient } from '@/types/database'
import { deleteInvoiceAction, updateInvoiceStatusAction } from '@/actions/invoices'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { MoreHorizontal, Eye, Trash2, FileText, Send, CheckCircle, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { format } from 'date-fns'

interface InvoicesTableProps {
  invoices: InvoiceWithClient[]
}

const statusConfig: Record<string, { label: string; className: string }> = {
  draft: {
    label: 'Draft',
    className: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
  },
  sent: {
    label: 'Sent',
    className: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  },
  paid: {
    label: 'Paid',
    className: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  },
  overdue: {
    label: 'Overdue',
    className: 'bg-red-500/20 text-red-400 border-red-500/30',
  },
}

export function InvoicesTable({ invoices }: InvoicesTableProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteId) return
    setIsDeleting(true)

    const result = await deleteInvoiceAction(deleteId)
    
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Invoice deleted successfully')
    }

    setIsDeleting(false)
    setDeleteId(null)
  }

  const handleStatusChange = async (id: string, status: 'draft' | 'sent' | 'paid' | 'overdue') => {
    const result = await updateInvoiceStatusAction(id, status)
    
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success(`Invoice marked as ${status}`)
    }
  }

  if (invoices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/50 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-800">
          <FileText className="h-8 w-8 text-zinc-500" />
        </div>
        <h3 className="mt-4 text-lg font-medium text-white">No invoices yet</h3>
        <p className="mt-1 text-sm text-zinc-400">
          Create your first invoice to start billing clients
        </p>
        <Link href="/invoices/new" className="mt-4">
          <Button className="bg-gradient-to-r from-emerald-500 to-cyan-500 font-medium text-zinc-950">
            Create Invoice
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-transparent">
              <TableHead className="text-zinc-400">Invoice #</TableHead>
              <TableHead className="text-zinc-400">Client</TableHead>
              <TableHead className="text-zinc-400">Amount</TableHead>
              <TableHead className="text-zinc-400">Issue Date</TableHead>
              <TableHead className="text-zinc-400">Due Date</TableHead>
              <TableHead className="text-zinc-400">Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id} className="border-zinc-800 hover:bg-zinc-800/30">
                <TableCell className="font-medium text-white">
                  <Link
                    href={`/invoices/${invoice.id}`}
                    className="hover:text-emerald-400"
                  >
                    {invoice.invoice_number}
                  </Link>
                </TableCell>
                <TableCell className="text-zinc-300">
                  {invoice.clients?.name || 'Unknown'}
                </TableCell>
                <TableCell className="font-medium text-white">
                  {invoice.currency || 'PHP'} {Number(invoice.total).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="text-zinc-400">
                  {format(new Date(invoice.issue_date), 'MMM d, yyyy')}
                </TableCell>
                <TableCell className="text-zinc-400">
                  {format(new Date(invoice.due_date), 'MMM d, yyyy')}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={statusConfig[invoice.status]?.className}
                  >
                    {statusConfig[invoice.status]?.label || invoice.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-zinc-400 hover:text-white"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="border-zinc-800 bg-zinc-900"
                    >
                      <DropdownMenuItem asChild>
                        <Link
                          href={`/invoices/${invoice.id}`}
                          className="flex cursor-pointer items-center text-zinc-300"
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-zinc-800" />
                      {invoice.status === 'draft' && (
                        <DropdownMenuItem
                          onClick={() => handleStatusChange(invoice.id, 'sent')}
                          className="cursor-pointer text-blue-400"
                        >
                          <Send className="mr-2 h-4 w-4" />
                          Mark as Sent
                        </DropdownMenuItem>
                      )}
                      {(invoice.status === 'sent' || invoice.status === 'overdue') && (
                        <DropdownMenuItem
                          onClick={() => handleStatusChange(invoice.id, 'paid')}
                          className="cursor-pointer text-emerald-400"
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Mark as Paid
                        </DropdownMenuItem>
                      )}
                      {invoice.status === 'sent' && (
                        <DropdownMenuItem
                          onClick={() => handleStatusChange(invoice.id, 'overdue')}
                          className="cursor-pointer text-red-400"
                        >
                          <AlertCircle className="mr-2 h-4 w-4" />
                          Mark as Overdue
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator className="bg-zinc-800" />
                      <DropdownMenuItem
                        onClick={() => setDeleteId(invoice.id)}
                        className="cursor-pointer text-red-400 focus:text-red-400"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="border-zinc-800 bg-zinc-900">
          <DialogHeader>
            <DialogTitle className="text-white">Delete Invoice</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Are you sure you want to delete this invoice? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setDeleteId(null)}
              className="text-zinc-400 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-500 text-white hover:bg-red-600"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
