import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { ServicesTable } from './services-table'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import Link from 'next/link'

export default async function ServicesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: services } = await supabase
    .from('services')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen">
      <Header user={user} title="Services" />
      
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">All Services</h2>
            <p className="text-sm text-zinc-400">
              Manage your service offerings and pricing
            </p>
          </div>
          <Link href="/services/new">
            <Button className="bg-gradient-to-r from-emerald-500 to-cyan-500 font-medium text-zinc-950 hover:from-emerald-600 hover:to-cyan-600">
              <Plus className="mr-2 h-4 w-4" />
              Add Service
            </Button>
          </Link>
        </div>

        <ServicesTable services={services || []} />
      </div>
    </div>
  )
}
