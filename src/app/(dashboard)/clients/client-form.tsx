'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Client } from '@/types/database'
import { createClientAction, updateClientAction } from '@/actions/clients'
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

const clientSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  billing_address: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(['active', 'inactive']),
})

type ClientFormData = z.infer<typeof clientSchema>

interface ClientFormProps {
  client?: Client
}

export function ClientForm({ client }: ClientFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: client?.name || '',
      email: client?.email || '',
      phone: client?.phone || '',
      billing_address: client?.billing_address || '',
      notes: client?.notes || '',
      status: client?.status || 'active',
    },
  })

  const status = watch('status')

  const onSubmit = async (data: ClientFormData) => {
    setIsSubmitting(true)

    const formData = {
      ...data,
      email: data.email || null,
      phone: data.phone || null,
      billing_address: data.billing_address || null,
      notes: data.notes || null,
    }

    const result = client
      ? await updateClientAction(client.id, formData)
      : await createClientAction(formData)

    if (result.error) {
      toast.error(result.error)
      setIsSubmitting(false)
      return
    }

    toast.success(client ? 'Client updated successfully' : 'Client created successfully')
    router.push('/clients')
  }

  return (
    <Card className="border-zinc-800 bg-zinc-900/50">
      <CardHeader>
        <div className="flex items-center gap-4">
          <Link href="/clients">
            <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <CardTitle className="text-white">
            {client ? 'Edit Client' : 'Add New Client'}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-zinc-300">
              Name *
            </Label>
            <Input
              id="name"
              {...register('name')}
              className="border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
              placeholder="Client name"
            />
            {errors.name && (
              <p className="text-sm text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-zinc-300">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                className="border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
                placeholder="client@example.com"
              />
              {errors.email && (
                <p className="text-sm text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-zinc-300">
                Phone
              </Label>
              <Input
                id="phone"
                {...register('phone')}
                className="border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
                placeholder="+1 (555) 000-0000"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="billing_address" className="text-zinc-300">
              Billing Address
            </Label>
            <Textarea
              id="billing_address"
              {...register('billing_address')}
              className="min-h-[100px] border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
              placeholder="Street address, city, state, zip code"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-zinc-300">
              Notes
            </Label>
            <Textarea
              id="notes"
              {...register('notes')}
              className="min-h-[100px] border-zinc-700 bg-zinc-800/50 text-white focus:border-emerald-500"
              placeholder="Additional notes about this client"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status" className="text-zinc-300">
              Status
            </Label>
            <Select
              value={status}
              onValueChange={(value: 'active' | 'inactive') => setValue('status', value)}
            >
              <SelectTrigger className="border-zinc-700 bg-zinc-800/50 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-zinc-800 bg-zinc-900">
                <SelectItem value="active" className="text-zinc-300">
                  Active
                </SelectItem>
                <SelectItem value="inactive" className="text-zinc-300">
                  Inactive
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push('/clients')}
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
              {client ? 'Update Client' : 'Create Client'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
