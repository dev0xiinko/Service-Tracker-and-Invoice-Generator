import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { ClientForm } from '../client-form'

export default async function NewClientPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen">
      <Header user={user} title="New Client" />
      
      <div className="p-6">
        <div className="mx-auto max-w-2xl">
          <ClientForm />
        </div>
      </div>
    </div>
  )
}
