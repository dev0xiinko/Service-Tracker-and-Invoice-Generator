import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { ClientForm } from '../client-form'
import { notFound } from 'next/navigation'

interface EditClientPageProps {
  params: Promise<{ id: string }>
}

export default async function EditClientPage({ params }: EditClientPageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: client } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .single()

  if (!client) {
    notFound()
  }

  return (
    <div className="min-h-screen">
      <Header user={user} title="Edit Client" />
      
      <div className="p-6">
        <div className="mx-auto max-w-2xl">
          <ClientForm client={client} />
        </div>
      </div>
    </div>
  )
}
