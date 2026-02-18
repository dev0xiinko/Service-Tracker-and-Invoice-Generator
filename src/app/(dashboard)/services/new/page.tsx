import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { ServiceForm } from '../service-form'

export default async function NewServicePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen">
      <Header user={user} title="New Service" />
      
      <div className="p-6">
        <div className="mx-auto max-w-2xl">
          <ServiceForm />
        </div>
      </div>
    </div>
  )
}
