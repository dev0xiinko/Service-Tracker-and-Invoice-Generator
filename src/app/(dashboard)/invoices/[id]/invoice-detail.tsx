'use client'

import { useState } from 'react'
import { InvoiceWithItems, Payment } from '@/types/database'
import { updateInvoiceStatusAction, recordPaymentAction } from '@/actions/invoices'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLeft,
  Send,
  CheckCircle,
  AlertCircle,
  DollarSign,
  Loader2,
  Calendar,
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { InvoicePDFDownload } from '@/components/invoices/invoice-pdf'

interface InvoiceDetailProps {
  invoice: InvoiceWithItems
  payments: Payment[]
  userId: string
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

const currencySymbols: Record<string, string> = {
  USD: 'USD',
  EUR: 'EUR',
  GBP: 'GBP',
  CAD: 'CAD',
  AUD: 'AUD',
  JPY: 'JPY',
  PHP: 'PHP',
  INR: 'INR',
  SGD: 'SGD',
  MYR: 'MYR',
}

export function InvoiceDetail({ invoice, payments, userId }: InvoiceDetailProps) {
  const [isUpdating, setIsUpdating] = useState(false)
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState(String(invoice.total))
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer')
  const [paymentReference, setPaymentReference] = useState('')
  const [isRecordingPayment, setIsRecordingPayment] = useState(false)

  const currencySymbol = currencySymbols[invoice.currency] || 'PHP'
  const currency = invoice.currency || 'PHP'

  const formatCurrency = (amount: number) => {
    return `${currencySymbol}${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  // Calculate discount amount for display
  const discountAmount = invoice.discount_type === 'percentage'
    ? (Number(invoice.subtotal) * Number(invoice.discount)) / 100
    : Number(invoice.discount)

  const handleStatusChange = async (status: 'draft' | 'sent' | 'paid' | 'overdue') => {
    setIsUpdating(true)
    const result = await updateInvoiceStatusAction(invoice.id, status)
    setIsUpdating(false)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success(`Invoice marked as ${status}`)
    }
  }

  const handleRecordPayment = async () => {
    setIsRecordingPayment(true)
    const result = await recordPaymentAction(
      invoice.id,
      parseFloat(paymentAmount),
      paymentMethod,
      paymentReference || undefined
    )
    setIsRecordingPayment(false)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Payment recorded successfully')
      setShowPaymentDialog(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/invoices">
            <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h2 className="text-2xl font-bold text-white">{invoice.invoice_number}</h2>
            <p className="text-zinc-400">
              Created {format(new Date(invoice.created_at), 'MMM d, yyyy')}
            </p>
          </div>
          <Badge
            variant="outline"
            className={`ml-2 ${statusConfig[invoice.status]?.className}`}
          >
            {statusConfig[invoice.status]?.label || invoice.status}
          </Badge>
          <Badge variant="outline" className="border-cyan-500/30 bg-cyan-500/20 text-cyan-400">
            {currency}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          {invoice.status === 'draft' && (
            <Button
              onClick={() => handleStatusChange('sent')}
              disabled={isUpdating}
              className="bg-blue-500 text-white hover:bg-blue-600"
            >
              {isUpdating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              Mark as Sent
            </Button>
          )}
          {(invoice.status === 'sent' || invoice.status === 'overdue') && (
            <>
              <Button
                onClick={() => setShowPaymentDialog(true)}
                className="bg-emerald-500 text-white hover:bg-emerald-600"
              >
                <DollarSign className="mr-2 h-4 w-4" />
                Record Payment
              </Button>
              {invoice.status === 'sent' && (
                <Button
                  variant="outline"
                  onClick={() => handleStatusChange('overdue')}
                  disabled={isUpdating}
                  className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                >
                  <AlertCircle className="mr-2 h-4 w-4" />
                  Mark Overdue
                </Button>
              )}
            </>
          )}
          <InvoicePDFDownload invoice={invoice} userId={userId} />
        </div>
      </div>

      {/* Invoice Details Card */}
      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardContent className="p-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Bill To */}
            <div>
              <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-zinc-500">
                Bill To
              </h3>
              <div className="space-y-1">
                <p className="text-lg font-semibold text-white">
                  {invoice.clients?.name}
                </p>
                {invoice.clients?.email && (
                  <p className="text-zinc-400">{invoice.clients.email}</p>
                )}
                {invoice.clients?.phone && (
                  <p className="text-zinc-400">{invoice.clients.phone}</p>
                )}
                {invoice.clients?.billing_address && (
                  <p className="text-zinc-400 whitespace-pre-line">
                    {invoice.clients.billing_address}
                  </p>
                )}
              </div>
            </div>

            {/* Invoice Info */}
            <div className="space-y-3 text-right">
              <div>
                <p className="text-sm text-zinc-500">Invoice Number</p>
                <p className="text-lg font-semibold text-white">
                  {invoice.invoice_number}
                </p>
              </div>
              <div>
                <p className="text-sm text-zinc-500">Issue Date</p>
                <p className="text-white">
                  {format(new Date(invoice.issue_date), 'MMMM d, yyyy')}
                </p>
              </div>
              <div>
                <p className="text-sm text-zinc-500">Due Date</p>
                <p className="text-white">
                  {format(new Date(invoice.due_date), 'MMMM d, yyyy')}
                </p>
              </div>
            </div>
          </div>

          {/* Service Period */}
          {(invoice.service_date_from || invoice.service_date_to) && (
            <div className="mt-6 flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-800/30 p-3">
              <Calendar className="h-4 w-4 text-zinc-500" />
              <span className="text-sm text-zinc-400">Service Period:</span>
              <span className="text-sm text-white">
                {invoice.service_date_from && format(new Date(invoice.service_date_from), 'MMM d, yyyy')}
                {invoice.service_date_from && invoice.service_date_to && ' — '}
                {invoice.service_date_to && format(new Date(invoice.service_date_to), 'MMM d, yyyy')}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Line Items */}
      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardHeader>
          <CardTitle className="text-white">Line Items</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400">Description</TableHead>
                <TableHead className="text-right text-zinc-400">Qty</TableHead>
                <TableHead className="text-right text-zinc-400">
                  Unit Price
                </TableHead>
                <TableHead className="text-right text-zinc-400">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoice.invoice_items?.map((item) => (
                <TableRow key={item.id} className="border-zinc-800">
                  <TableCell className="text-white">{item.description}</TableCell>
                  <TableCell className="text-right text-zinc-300">
                    {item.quantity}
                  </TableCell>
                  <TableCell className="text-right text-zinc-300">
                    {formatCurrency(item.unit_price)}
                  </TableCell>
                  <TableCell className="text-right font-medium text-white">
                    {formatCurrency(item.total)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Separator className="my-4 bg-zinc-800" />

          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span className="text-white">
                  {formatCurrency(invoice.subtotal)}
                </span>
              </div>
              {Number(invoice.discount) > 0 && (
                <div className="flex justify-between text-zinc-400">
                  <span>
                    Discount {invoice.discount_type === 'percentage' ? `(${invoice.discount}%)` : ''}
                  </span>
                  <span className="text-red-400">
                    -{formatCurrency(discountAmount)}
                  </span>
                </div>
              )}
              {Number(invoice.tax) > 0 && (
                <div className="flex justify-between text-zinc-400">
                  <span>Tax {invoice.tax_rate ? `(${invoice.tax_rate}%)` : ''}</span>
                  <span className="text-white">
                    {formatCurrency(invoice.tax)}
                  </span>
                </div>
              )}
              <Separator className="bg-zinc-800" />
              <div className="flex justify-between text-lg font-bold">
                <span className="text-zinc-300">Total ({currency})</span>
                <span className="text-white">
                  {formatCurrency(invoice.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          {invoice.payment_method && (
            <div className="mt-6 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
              <p className="mb-2 text-sm font-medium text-emerald-400">Payment Method: {invoice.payment_method}</p>
              {invoice.payment_details && (
                <p className="text-zinc-300 whitespace-pre-line">{invoice.payment_details}</p>
              )}
            </div>
          )}

          {/* Notes */}
          {invoice.notes && (
            <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-800/30 p-4">
              <p className="mb-2 text-sm font-medium text-zinc-500">Notes</p>
              <p className="text-zinc-300 whitespace-pre-line">{invoice.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment History */}
      {payments.length > 0 && (
        <Card className="border-zinc-800 bg-zinc-900/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <CheckCircle className="h-5 w-5 text-emerald-400" />
              Payment History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="text-zinc-400">Date</TableHead>
                  <TableHead className="text-zinc-400">Method</TableHead>
                  <TableHead className="text-zinc-400">Reference</TableHead>
                  <TableHead className="text-right text-zinc-400">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id} className="border-zinc-800">
                    <TableCell className="text-white">
                      {format(new Date(payment.paid_at), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="text-zinc-300 capitalize">
                      {payment.payment_method?.replace('_', ' ') || '-'}
                    </TableCell>
                    <TableCell className="text-zinc-400">
                      {payment.reference || '-'}
                    </TableCell>
                    <TableCell className="text-right font-medium text-emerald-400">
                      +{formatCurrency(payment.amount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Record Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="border-zinc-800 bg-zinc-900">
          <DialogHeader>
            <DialogTitle className="text-white">Record Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Amount ({currency})</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
                  {currencySymbol}
                </span>
                <Input
                  type="number"
                  step="0.01"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="border-zinc-700 bg-zinc-800/50 pl-7 text-white"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Payment Method</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger className="border-zinc-700 bg-zinc-800/50 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-zinc-800 bg-zinc-900">
                  <SelectItem value="bank_transfer" className="text-zinc-300">
                    Bank Transfer
                  </SelectItem>
                  <SelectItem value="credit_card" className="text-zinc-300">
                    Credit Card
                  </SelectItem>
                  <SelectItem value="cash" className="text-zinc-300">
                    Cash
                  </SelectItem>
                  <SelectItem value="check" className="text-zinc-300">
                    Check
                  </SelectItem>
                  <SelectItem value="other" className="text-zinc-300">
                    Other
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Reference (Optional)</Label>
              <Input
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                placeholder="Transaction ID, check number, etc."
                className="border-zinc-700 bg-zinc-800/50 text-white"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setShowPaymentDialog(false)}
              className="text-zinc-400 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              onClick={handleRecordPayment}
              disabled={isRecordingPayment}
              className="bg-emerald-500 text-white hover:bg-emerald-600"
            >
              {isRecordingPayment && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Record Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
