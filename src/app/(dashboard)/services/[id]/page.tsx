import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { ServiceForm } from '../service-form'
import { notFound } from 'next/navigation'

interface EditServicePageProps {
  params: Promise<{ id: string }>
}

export default async function EditServicePage({ params }: EditServicePageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: service } = await supabase
    .from('services')
    .select('*')
    .eq('id', id)
    .single()

  if (!service) {
    notFound()
  }

  return (
    <div className="min-h-screen">
      <Header user={user} title="Edit Service" />
      
      <div className="p-6">
        <div className="mx-auto max-w-2xl">
          <ServiceForm service={service} />
        </div>
      </div>
    </div>
  )
}
