import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { notFound } from 'next/navigation'
import { InvoiceDetail } from './invoice-detail'

interface InvoicePageProps {
  params: Promise<{ id: string }>
}

export default async function InvoicePage({ params }: InvoicePageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: invoice } = await supabase
    .from('invoices')
    .select(`
      *,
      clients (*),
      invoice_items (*)
    `)
    .eq('id', id)
    .single()

  if (!invoice) {
    notFound()
  }

  const { data: payments } = await supabase
    .from('payments')
    .select('*')
    .eq('invoice_id', id)
    .order('paid_at', { ascending: false })

  return (
    <div className="min-h-screen">
      <Header user={user} title={`Invoice ${invoice.invoice_number}`} />
      
      <div className="p-6">
        <InvoiceDetail 
          invoice={invoice} 
          payments={payments || []} 
          userId={user?.id || ''}
        />
      </div>
    </div>
  )
}
