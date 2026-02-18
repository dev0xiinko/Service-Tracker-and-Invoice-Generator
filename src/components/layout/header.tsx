'use client'

import { User } from '@supabase/supabase-js'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

interface HeaderProps {
  user: User | null
  title?: string
}

export function Header({ user, title }: HeaderProps) {
  const initials = user?.email
    ? user.email.substring(0, 2).toUpperCase()
    : 'U'

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-800 bg-zinc-950/80 px-6 backdrop-blur-sm">
      <h1 className="text-xl font-semibold text-white">{title}</h1>
      <div className="flex items-center gap-3">
        <span className="text-sm text-zinc-400">{user?.email}</span>
        <Avatar className="h-8 w-8 border border-zinc-700">
          <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-cyan-500 text-xs font-medium text-zinc-950">
            {initials}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
