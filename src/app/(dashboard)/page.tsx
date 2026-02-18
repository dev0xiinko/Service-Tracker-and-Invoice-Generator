import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DollarSign, Clock, AlertTriangle, FileText } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get current month dates
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  // Fetch dashboard stats
  const [
    { data: paidInvoices },
    { data: unpaidInvoices },
    { data: overdueInvoices },
    { data: recentInvoices },
  ] = await Promise.all([
    // Total revenue this month (paid invoices)
    supabase
      .from('invoices')
      .select('total')
      .eq('status', 'paid')
      .gte('issue_date', startOfMonth.toISOString())
      .lte('issue_date', endOfMonth.toISOString()),
    // Outstanding balance (sent invoices)
    supabase
      .from('invoices')
      .select('total')
      .eq('status', 'sent'),
    // Overdue invoices
    supabase
      .from('invoices')
      .select('id')
      .eq('status', 'overdue'),
    // Recent invoices with client info
    supabase
      .from('invoices')
      .select(`
        id,
        invoice_number,
        total,
        status,
        due_date,
        created_at,
        clients (
          name
        )
      `)
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  const totalRevenue = paidInvoices?.reduce((sum, inv) => sum + Number(inv.total), 0) || 0
  const outstandingBalance = unpaidInvoices?.reduce((sum, inv) => sum + Number(inv.total), 0) || 0
  const overdueCount = overdueInvoices?.length || 0

  const stats = [
    {
      title: 'Revenue This Month',
      value: `PHP ${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'from-emerald-500 to-emerald-600',
      bgColor: 'bg-emerald-500/10',
    },
    {
      title: 'Outstanding Balance',
      value: `PHP ${outstandingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: Clock,
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-500/10',
    },
    {
      title: 'Overdue Invoices',
      value: overdueCount.toString(),
      icon: AlertTriangle,
      color: 'from-red-500 to-rose-500',
      bgColor: 'bg-red-500/10',
    },
    {
      title: 'Total Invoices',
      value: recentInvoices?.length.toString() || '0',
      icon: FileText,
      color: 'from-cyan-500 to-blue-500',
      bgColor: 'bg-cyan-500/10',
    },
  ]

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      draft: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
      sent: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      paid: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      overdue: 'bg-red-500/20 text-red-400 border-red-500/30',
    }
    return styles[status] || styles.draft
  }

  return (
    <div className="min-h-screen">
      <Header user={user} title="Dashboard" />
      
      <div className="p-6">
        {/* Stats Grid */}
        <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card
              key={stat.title}
              className="border-zinc-800 bg-zinc-900/50 backdrop-blur-sm"
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-zinc-400">
                      {stat.title}
                    </p>
                    <p className="mt-2 text-2xl font-bold tracking-tight text-white">
                      {stat.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bgColor}`}
                  >
                    <stat.icon className={`h-6 w-6 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`} style={{ color: stat.color.includes('emerald') ? '#10b981' : stat.color.includes('amber') ? '#f59e0b' : stat.color.includes('red') ? '#ef4444' : '#06b6d4' }} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Invoices */}
        <Card className="border-zinc-800 bg-zinc-900/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold text-white">
              Recent Invoices
            </CardTitle>
            <Link
              href="/invoices"
              className="text-sm font-medium text-emerald-400 transition-colors hover:text-emerald-300"
            >
              View all →
            </Link>
          </CardHeader>
          <CardContent>
            {recentInvoices && recentInvoices.length > 0 ? (
              <div className="space-y-4">
                {recentInvoices.map((invoice) => (
                  <Link
                    key={invoice.id}
                    href={`/invoices/${invoice.id}`}
                    className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-800/30 p-4 transition-colors hover:bg-zinc-800/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20">
                        <FileText className="h-5 w-5 text-emerald-400" />
                      </div>
                      <div>
                        <p className="font-medium text-white">
                          {invoice.invoice_number}
                        </p>
                        <p className="text-sm text-zinc-400">
                          {(invoice.clients as { name: string })?.name || 'Unknown Client'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-medium text-white">
                          PHP {Number(invoice.total).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </p>
                        <p className="text-sm text-zinc-400">
                          Due {format(new Date(invoice.due_date), 'MMM d, yyyy')}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={`capitalize ${getStatusBadge(invoice.status)}`}
                      >
                        {invoice.status}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-800">
                  <FileText className="h-8 w-8 text-zinc-500" />
                </div>
                <h3 className="mt-4 text-lg font-medium text-white">
                  No invoices yet
                </h3>
                <p className="mt-1 text-sm text-zinc-400">
                  Create your first invoice to get started
                </p>
                <Link
                  href="/invoices/new"
                  className="mt-4 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-sm font-medium text-zinc-950 transition-opacity hover:opacity-90"
                >
                  Create Invoice
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
