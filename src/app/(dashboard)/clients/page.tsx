import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { ClientsTable } from './clients-table'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import Link from 'next/link'

export default async function ClientsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: clients } = await supabase
    .from('clients')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen">
      <Header user={user} title="Clients" />
      
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">All Clients</h2>
            <p className="text-sm text-zinc-400">
              Manage your client list and their information
            </p>
          </div>
          <Link href="/clients/new">
            <Button className="bg-gradient-to-r from-emerald-500 to-cyan-500 font-medium text-zinc-950 hover:from-emerald-600 hover:to-cyan-600">
              <Plus className="mr-2 h-4 w-4" />
              Add Client
            </Button>
          </Link>
        </div>

        <ClientsTable clients={clients || []} />
      </div>
    </div>
  )
}
