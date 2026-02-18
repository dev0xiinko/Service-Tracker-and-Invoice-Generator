'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Service } from '@/types/database'
import { createServiceAction, updateServiceAction } from '@/actions/services'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

const serviceSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  default_price: z.number().min(0, 'Price must be positive'),
  billing_type: z.enum(['one_time', 'recurring']),
  interval: z.enum(['weekly', 'monthly', 'quarterly', 'yearly']).nullable(),
  active: z.boolean(),
})

type ServiceFormData = z.infer<typeof serviceSchema>

interface ServiceFormProps {
  service?: Service
}

export function ServiceForm({ service }: ServiceFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ServiceFormData>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: service?.name || '',
      description: service?.description || '',
      default_price: service?.default_price || 0,
      billing_type: service?.billing_type || 'one_time',
      interval: service?.interval || null,
      active: service?.active ?? true,
    },
  })

  const billingType = watch('billing_type')
  const interval = watch('interval')
  const active = watch('active')

  const onSubmit = async (data: ServiceFormData) => {
    setIsSubmitting(true)

    const formData = {
      ...data,
      description: data.description || null,
      interval: data.billing_type === 'recurring' ? data.interval : null,
    }

    const result = service
      ? await updateServiceAction(service.id, formData)
      : await createServiceAction(formData)

    if (result.error) {
      toast.error(result.error)
      setIsSubmitting(false)
      return
    }

    toast.success(service ? 'Service updated successfully' : 'Service created successfully')
    router.push('/services')
  }

  return (
    <Card className="border-zinc-800 bg-zinc-900/50">
      <CardHeader>
        <div className="flex items-center gap-4">
          <Link href="/services">
            <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <CardTitle className="text-white">
            {service ? 'Edit Service' : 'Add New Service'}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-zinc-300">
              Service Name *
            </Label>
            <Input
              id="name"
              {...register('name')}
              className="border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
              placeholder="e.g., Web Development, Consulting"
            />
            {errors.name && (
              <p className="text-sm text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-zinc-300">
              Description
            </Label>
            <Textarea
              id="description"
              {...register('description')}
              className="min-h-[100px] border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
              placeholder="Describe what this service includes"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="default_price" className="text-zinc-300">
                Default Price *
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
                  PHP
                </span>
                <Input
                  id="default_price"
                  type="number"
                  step="0.01"
                  {...register('default_price', { valueAsNumber: true })}
                  className="border-zinc-700 bg-zinc-800/50 pl-7 text-white focus:border-emerald-500"
                  placeholder="0.00"
                />
              </div>
              {errors.default_price && (
                <p className="text-sm text-red-400">{errors.default_price.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="billing_type" className="text-zinc-300">
                Billing Type
              </Label>
              <Select
                value={billingType}
                onValueChange={(value: 'one_time' | 'recurring') => {
                  setValue('billing_type', value)
                  if (value === 'one_time') {
                    setValue('interval', null)
                  }
                }}
              >
                <SelectTrigger className="border-zinc-700 bg-zinc-800/50 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-zinc-800 bg-zinc-900">
                  <SelectItem value="one_time" className="text-zinc-300">
                    One-time
                  </SelectItem>
                  <SelectItem value="recurring" className="text-zinc-300">
                    Recurring
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {billingType === 'recurring' && (
            <div className="space-y-2">
              <Label htmlFor="interval" className="text-zinc-300">
                Billing Interval
              </Label>
              <Select
                value={interval || ''}
                onValueChange={(value: 'weekly' | 'monthly' | 'quarterly' | 'yearly') =>
                  setValue('interval', value)
                }
              >
                <SelectTrigger className="border-zinc-700 bg-zinc-800/50 text-white">
                  <SelectValue placeholder="Select interval" />
                </SelectTrigger>
                <SelectContent className="border-zinc-800 bg-zinc-900">
                  <SelectItem value="weekly" className="text-zinc-300">
                    Weekly
                  </SelectItem>
                  <SelectItem value="monthly" className="text-zinc-300">
                    Monthly
                  </SelectItem>
                  <SelectItem value="quarterly" className="text-zinc-300">
                    Quarterly
                  </SelectItem>
                  <SelectItem value="yearly" className="text-zinc-300">
                    Yearly
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="active" className="text-zinc-300">
              Status
            </Label>
            <Select
              value={active ? 'true' : 'false'}
              onValueChange={(value) => setValue('active', value === 'true')}
            >
              <SelectTrigger className="border-zinc-700 bg-zinc-800/50 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-zinc-800 bg-zinc-900">
                <SelectItem value="true" className="text-zinc-300">
                  Active
                </SelectItem>
                <SelectItem value="false" className="text-zinc-300">
                  Inactive
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push('/services')}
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
              {service ? 'Update Service' : 'Create Service'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
