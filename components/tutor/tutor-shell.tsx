'use client'

import { BookOpen, CalendarDays, Home, MessageCircle, Search } from 'lucide-react'
import { AppShell, type NavItem } from '@/components/app/app-shell'
import { unreadCount } from '@/lib/store'

const nav: NavItem[] = [
  { href: '/tutor', label: 'Início', icon: Home },
  { href: '/tutor/buscar', label: 'Buscar', icon: Search },
  { href: '/tutor/reservas', label: 'Reservas', icon: CalendarDays },
  { href: '/tutor/diario', label: 'Diário', icon: BookOpen },
  {
    href: '/tutor/mensagens',
    label: 'Chat',
    icon: MessageCircle,
    badge: (s) =>
      unreadCount(
        s,
        'tutor',
        s.bookings.filter((b) => b.tutorEmail === s.session?.email).map((b) => b.id),
      ),
  },
]

export function TutorShell({ children }: { children: React.ReactNode }) {
  return (
    <AppShell role="tutor" nav={nav} profileHref="/tutor/perfil">
      {children}
    </AppShell>
  )
}
