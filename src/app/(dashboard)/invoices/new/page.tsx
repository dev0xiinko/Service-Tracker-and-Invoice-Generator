import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { InvoiceForm } from '../invoice-form'
import { redirect } from 'next/navigation'

export default async function NewInvoicePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: clients }, { data: services }] = await Promise.all([
    supabase.from('clients').select('*').eq('status', 'active').order('name'),
    supabase.from('services').select('*').eq('active', true).order('name'),
  ])

  if (!clients || clients.length === 0) {
    redirect('/clients/new?message=add-client-first')
  }

  return (
    <div className="min-h-screen">
      <Header user={user} title="New Invoice" />
      
      <div className="p-6">
        <div className="mx-auto max-w-4xl">
          <InvoiceForm clients={clients} services={services || []} />
        </div>
      </div>
    </div>
  )
}
