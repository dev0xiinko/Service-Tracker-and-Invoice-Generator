import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { SettingsForm } from './settings-form'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen">
      <Header user={user} title="Settings" />
      
      <div className="p-6">
        <div className="mx-auto max-w-2xl">
          <SettingsForm user={user} />
        </div>
      </div>
    </div>
  )
}
