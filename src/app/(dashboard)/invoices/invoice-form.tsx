'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Client, Service } from '@/types/database'
import { createInvoiceAction } from '@/actions/invoices'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { Loader2, ArrowLeft, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { format, addDays } from 'date-fns'

const paymentMethods = [
  {
    id: 'gotyme',
    name: 'GoTyme Bank',
    details: 'Bank: GoTyme Bank\nAccount No.: 011345753853\nName: Adrian Alquizar',
  },
  {
    id: 'gcash',
    name: 'GCash',
    details: 'GCash Number: 09XX-XXX-XXXX\nName: Adrian Alquizar',
  },
  {
    id: 'maya',
    name: 'Maya',
    details: 'Maya Number: 09XX-XXX-XXXX\nName: Adrian Alquizar',
  },
  {
    id: 'bank_transfer',
    name: 'Bank Transfer (Other)',
    details: '',
  },
  {
    id: 'cash',
    name: 'Cash',
    details: '',
  },
]

const currencies = [
  { code: 'PHP', symbol: 'PHP', name: 'Philippine Peso' },
  { code: 'USD', symbol: 'USD', name: 'US Dollar' },
  { code: 'EUR', symbol: 'EUR', name: 'Euro' },
  { code: 'GBP', symbol: 'GBP', name: 'British Pound' },
  { code: 'CAD', symbol: 'CAD', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'AUD', name: 'Australian Dollar' },
  { code: 'JPY', symbol: 'JPY', name: 'Japanese Yen' },
  { code: 'INR', symbol: 'INR', name: 'Indian Rupee' },
  { code: 'SGD', symbol: 'SGD', name: 'Singapore Dollar' },
  { code: 'MYR', symbol: 'MYR', name: 'Malaysian Ringgit' },
]

const invoiceItemSchema = z.object({
  service_id: z.string().optional(),
  description: z.string().min(1, 'Description is required'),
  quantity: z.number().min(0.01, 'Quantity must be greater than 0'),
  unit_price: z.number().min(0, 'Price must be positive'),
})

const invoiceSchema = z.object({
  client_id: z.string().min(1, 'Client is required'),
  currency: z.string().min(1, 'Currency is required'),
  issue_date: z.string().min(1, 'Issue date is required'),
  due_date: z.string().min(1, 'Due date is required'),
  service_date_from: z.string().optional(),
  service_date_to: z.string().optional(),
  tax_rate: z.number().min(0, 'Tax rate must be positive').max(100, 'Tax rate cannot exceed 100%'),
  discount: z.number().min(0, 'Discount must be positive'),
  discount_type: z.enum(['fixed', 'percentage']),
  payment_method: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, 'At least one item is required'),
})

type InvoiceFormData = z.infer<typeof invoiceSchema>

interface InvoiceFormProps {
  clients: Client[]
  services: Service[]
}

export function InvoiceForm({ clients, services }: InvoiceFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      client_id: '',
      currency: 'PHP',
      issue_date: format(new Date(), 'yyyy-MM-dd'),
      due_date: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
      service_date_from: '',
      service_date_to: '',
      tax_rate: 0,
      discount: 0,
      discount_type: 'fixed',
      payment_method: 'gotyme',
      notes: '',
      items: [{ description: '', quantity: 1, unit_price: 0 }],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  })

  const watchItems = watch('items')
  const watchTaxRate = watch('tax_rate')
  const watchDiscount = watch('discount')
  const watchDiscountType = watch('discount_type')
  const watchCurrency = watch('currency')
  const watchPaymentMethod = watch('payment_method')

  const selectedCurrency = currencies.find(c => c.code === watchCurrency) || currencies[0]
  const selectedPaymentMethod = paymentMethods.find(p => p.id === watchPaymentMethod)

  // Calculate totals
  const subtotal = watchItems.reduce(
    (sum, item) => sum + (item.quantity || 0) * (item.unit_price || 0),
    0
  )
  
  const discountAmount = watchDiscountType === 'percentage' 
    ? (subtotal * (watchDiscount || 0)) / 100
    : (watchDiscount || 0)
  
  const afterDiscount = subtotal - discountAmount
  const taxAmount = (afterDiscount * (watchTaxRate || 0)) / 100
  const total = afterDiscount + taxAmount

  const handleServiceSelect = (index: number, serviceId: string) => {
    const service = services.find((s) => s.id === serviceId)
    if (service) {
      setValue(`items.${index}.service_id`, serviceId)
      setValue(`items.${index}.description`, service.name)
      setValue(`items.${index}.unit_price`, Number(service.default_price))
    }
  }

  const onSubmit = async (data: InvoiceFormData) => {
    setIsSubmitting(true)

    const selectedMethod = paymentMethods.find(p => p.id === data.payment_method)
    
    const invoiceData = {
      client_id: data.client_id,
      currency: data.currency,
      issue_date: data.issue_date,
      due_date: data.due_date,
      service_date_from: data.service_date_from || null,
      service_date_to: data.service_date_to || null,
      tax_rate: data.tax_rate,
      tax: taxAmount,
      discount: data.discount,
      discount_type: data.discount_type,
      payment_method: selectedMethod?.name || null,
      payment_details: selectedMethod?.details || null,
      notes: data.notes || null,
    }

    const items = data.items.map((item) => ({
      service_id: item.service_id || null,
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unit_price,
    }))

    const result = await createInvoiceAction(invoiceData, items)

    if (result.error) {
      toast.error(result.error)
      setIsSubmitting(false)
      return
    }

    toast.success('Invoice created successfully')
    router.push(`/invoices/${result.data?.id}`)
  }

  const formatCurrency = (amount: number) => {
    return `${selectedCurrency.symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  return (
    <Card className="border-zinc-800 bg-zinc-900/50">
      <CardHeader>
        <div className="flex items-center gap-4">
          <Link href="/invoices">
            <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <CardTitle className="text-white">Create New Invoice</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Client & Currency */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-zinc-300">Client *</Label>
              <Select
                value={watch('client_id')}
                onValueChange={(value) => setValue('client_id', value)}
              >
                <SelectTrigger className="border-zinc-700 bg-zinc-800/50 text-white">
                  <SelectValue placeholder="Select client" />
                </SelectTrigger>
                <SelectContent className="border-zinc-800 bg-zinc-900">
                  {clients.map((client) => (
                    <SelectItem
                      key={client.id}
                      value={client.id}
                      className="text-zinc-300"
                    >
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.client_id && (
                <p className="text-sm text-red-400">{errors.client_id.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-300">Currency *</Label>
              <Select
                value={watch('currency')}
                onValueChange={(value) => setValue('currency', value)}
              >
                <SelectTrigger className="border-zinc-700 bg-zinc-800/50 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-zinc-800 bg-zinc-900">
                  {currencies.map((currency) => (
                    <SelectItem
                      key={currency.code}
                      value={currency.code}
                      className="text-zinc-300"
                    >
                      {currency.symbol} {currency.code} - {currency.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Invoice Dates */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-zinc-300">Issue Date *</Label>
              <Input
                type="date"
                {...register('issue_date')}
                className="border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-300">Due Date *</Label>
              <Input
                type="date"
                {...register('due_date')}
                className="border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Service Period */}
          <div className="rounded-lg border border-zinc-800 bg-zinc-800/20 p-4">
            <Label className="mb-3 block text-sm font-medium text-zinc-400">
              Service Period (Optional)
            </Label>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-zinc-300">From</Label>
                <Input
                  type="date"
                  {...register('service_date_from')}
                  className="border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">To</Label>
                <Input
                  type="date"
                  {...register('service_date_to')}
                  className="border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-zinc-300">Line Items</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  append({ description: '', quantity: 1, unit_price: 0 })
                }
                className="text-emerald-400 hover:text-emerald-300"
              >
                <Plus className="mr-1 h-4 w-4" />
                Add Item
              </Button>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-800/30 p-4">
              <div className="mb-3 hidden grid-cols-12 gap-3 text-sm font-medium text-zinc-400 md:grid">
                <div className="col-span-4">Description</div>
                <div className="col-span-2">Service</div>
                <div className="col-span-2">Quantity</div>
                <div className="col-span-2">Unit Price</div>
                <div className="col-span-1">Total</div>
                <div className="col-span-1"></div>
              </div>

              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="mb-3 grid grid-cols-12 items-start gap-3"
                >
                  <div className="col-span-12 md:col-span-4">
                    <Input
                      {...register(`items.${index}.description`)}
                      placeholder="Description"
                      className="border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
                    />
                    {errors.items?.[index]?.description && (
                      <p className="mt-1 text-xs text-red-400">
                        {errors.items[index]?.description?.message}
                      </p>
                    )}
                  </div>
                  <div className="col-span-6 md:col-span-2">
                    <Select
                      onValueChange={(value) => handleServiceSelect(index, value)}
                    >
                      <SelectTrigger className="border-zinc-700 bg-zinc-800/50 text-white">
                        <SelectValue placeholder="Service" />
                      </SelectTrigger>
                      <SelectContent className="border-zinc-800 bg-zinc-900">
                        {services.map((service) => (
                          <SelectItem
                            key={service.id}
                            value={service.id}
                            className="text-zinc-300"
                          >
                            {service.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-3 md:col-span-2">
                    <Input
                      type="number"
                      step="0.01"
                      {...register(`items.${index}.quantity`, {
                        valueAsNumber: true,
                      })}
                      placeholder="Qty"
                      className="border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
                    />
                  </div>
                  <div className="col-span-3 md:col-span-2">
                    <Input
                      type="number"
                      step="0.01"
                      {...register(`items.${index}.unit_price`, {
                        valueAsNumber: true,
                      })}
                      placeholder="Price"
                      className="border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
                    />
                  </div>
                  <div className="col-span-4 flex items-center text-white md:col-span-1">
                    {formatCurrency(
                      (watchItems[index]?.quantity || 0) *
                      (watchItems[index]?.unit_price || 0)
                    )}
                  </div>
                  <div className="col-span-2 flex justify-end md:col-span-1">
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(index)}
                        className="h-8 w-8 text-zinc-400 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator className="bg-zinc-800" />

          {/* Tax & Discount */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Discount */}
            <div className="rounded-lg border border-zinc-800 bg-zinc-800/20 p-4">
              <Label className="mb-3 block text-sm font-medium text-zinc-400">
                Discount
              </Label>
              <div className="flex gap-3">
                <div className="flex-1">
                  <Input
                    type="number"
                    step="0.01"
                    {...register('discount', { valueAsNumber: true })}
                    className="border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
                    placeholder="0.00"
                  />
                </div>
                <Select
                  value={watch('discount_type')}
                  onValueChange={(value: 'fixed' | 'percentage') => setValue('discount_type', value)}
                >
                  <SelectTrigger className="w-32 border-zinc-700 bg-zinc-800/50 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-zinc-800 bg-zinc-900">
                    <SelectItem value="fixed" className="text-zinc-300">
                      {selectedCurrency.symbol} Fixed
                    </SelectItem>
                    <SelectItem value="percentage" className="text-zinc-300">
                      % Percent
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Tax */}
            <div className="rounded-lg border border-zinc-800 bg-zinc-800/20 p-4">
              <Label className="mb-3 block text-sm font-medium text-zinc-400">
                Tax Rate (%)
              </Label>
              <div className="relative">
                <Input
                  type="number"
                  step="0.01"
                  {...register('tax_rate', { valueAsNumber: true })}
                  className="border-zinc-700 bg-zinc-800/50 pr-8 text-white focus:border-emerald-500"
                  placeholder="0"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400">
                  %
                </span>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-lg border border-zinc-800 bg-zinc-800/20 p-4">
            <Label className="mb-3 block text-sm font-medium text-zinc-400">
              Payment Method
            </Label>
            <Select
              value={watchPaymentMethod}
              onValueChange={(value) => setValue('payment_method', value)}
            >
              <SelectTrigger className="border-zinc-700 bg-zinc-800/50 text-white">
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent className="border-zinc-800 bg-zinc-900">
                {paymentMethods.map((method) => (
                  <SelectItem
                    key={method.id}
                    value={method.id}
                    className="text-zinc-300"
                  >
                    {method.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {selectedPaymentMethod?.details && (
              <div className="mt-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                <p className="text-xs font-medium text-emerald-400 mb-1">Payment Details:</p>
                <p className="text-sm text-zinc-300 whitespace-pre-line">
                  {selectedPaymentMethod.details}
                </p>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label className="text-zinc-300">Notes (Optional)</Label>
            <Textarea
              {...register('notes')}
              placeholder="Additional notes or payment instructions..."
              className="min-h-[80px] border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
            />
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-3 rounded-lg border border-zinc-800 bg-zinc-800/30 p-4">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span className="text-white">{formatCurrency(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-zinc-400">
                  <span>Discount {watchDiscountType === 'percentage' ? `(${watchDiscount}%)` : ''}</span>
                  <span className="text-red-400">-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              {taxAmount > 0 && (
                <div className="flex justify-between text-zinc-400">
                  <span>Tax ({watchTaxRate}%)</span>
                  <span className="text-white">{formatCurrency(taxAmount)}</span>
                </div>
              )}
              <Separator className="bg-zinc-700" />
              <div className="flex justify-between text-lg font-bold">
                <span className="text-zinc-300">Total ({watchCurrency})</span>
                <span className="text-white">{formatCurrency(total)}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push('/invoices')}
              className="text-zinc-400 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-gradient-to-r from-emerald-500 to-cyan-500 font-medium text-zinc-950 hover:from-emerald-600 hover:to-cyan-600"
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Invoice
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
