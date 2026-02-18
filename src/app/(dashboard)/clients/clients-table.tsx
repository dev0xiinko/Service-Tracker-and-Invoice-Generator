'use client'

import { useState } from 'react'
import { Client } from '@/types/database'
import { deleteClientAction } from '@/actions/clients'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { MoreHorizontal, Pencil, Trash2, Users } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { format } from 'date-fns'

interface ClientsTableProps {
  clients: Client[]
}

export function ClientsTable({ clients }: ClientsTableProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteId) return
    setIsDeleting(true)

    const result = await deleteClientAction(deleteId)
    
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Client deleted successfully')
    }

    setIsDeleting(false)
    setDeleteId(null)
  }

  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/50 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-800">
          <Users className="h-8 w-8 text-zinc-500" />
        </div>
        <h3 className="mt-4 text-lg font-medium text-white">No clients yet</h3>
        <p className="mt-1 text-sm text-zinc-400">
          Add your first client to get started
        </p>
        <Link href="/clients/new" className="mt-4">
          <Button className="bg-gradient-to-r from-emerald-500 to-cyan-500 font-medium text-zinc-950">
            Add Client
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-transparent">
              <TableHead className="text-zinc-400">Name</TableHead>
              <TableHead className="text-zinc-400">Email</TableHead>
              <TableHead className="text-zinc-400">Phone</TableHead>
              <TableHead className="text-zinc-400">Status</TableHead>
              <TableHead className="text-zinc-400">Created</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.id} className="border-zinc-800 hover:bg-zinc-800/30">
                <TableCell className="font-medium text-white">
                  {client.name}
                </TableCell>
                <TableCell className="text-zinc-300">
                  {client.email || '-'}
                </TableCell>
                <TableCell className="text-zinc-300">
                  {client.phone || '-'}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={
                      client.status === 'active'
                        ? 'border-emerald-500/30 bg-emerald-500/20 text-emerald-400'
                        : 'border-zinc-500/30 bg-zinc-500/20 text-zinc-400'
                    }
                  >
                    {client.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-zinc-400">
                  {format(new Date(client.created_at), 'MMM d, yyyy')}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-zinc-400 hover:text-white"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="border-zinc-800 bg-zinc-900"
                    >
                      <DropdownMenuItem asChild>
                        <Link
                          href={`/clients/${client.id}`}
                          className="flex cursor-pointer items-center text-zinc-300"
                        >
                          <Pencil className="mr-2 h-4 w-4" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setDeleteId(client.id)}
                        className="cursor-pointer text-red-400 focus:text-red-400"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="border-zinc-800 bg-zinc-900">
          <DialogHeader>
            <DialogTitle className="text-white">Delete Client</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Are you sure you want to delete this client? This action cannot be
              undone and will also delete all associated invoices.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setDeleteId(null)}
              className="text-zinc-400 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-500 text-white hover:bg-red-600"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
