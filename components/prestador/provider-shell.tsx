'use client'

import { BookOpen, Inbox, LayoutDashboard, MessageCircle, UserRound } from 'lucide-react'
import { AppShell, type NavItem } from '@/components/app/app-shell'
import { unreadCount } from '@/lib/store'
import { CURRENT_PROVIDER_ID } from '@/lib/format'

const nav: NavItem[] = [
  { href: '/prestador', label: 'Painel', icon: LayoutDashboard },
  {
    href: '/prestador/solicitacoes',
    label: 'Pedidos',
    icon: Inbox,
    badge: (s) => s.bookings.filter((b) => b.providerId === CURRENT_PROVIDER_ID && b.status === 'pendente').length,
  },
  { href: '/prestador/diario', label: 'Diário', icon: BookOpen },
  {
    href: '/prestador/mensagens',
    label: 'Chat',
    icon: MessageCircle,
    badge: (s) =>
      unreadCount(
        s,
        'prestador',
        s.bookings.filter((b) => b.providerId === CURRENT_PROVIDER_ID).map((b) => b.id),
      ),
  },
  { href: '/prestador/perfil', label: 'Perfil', icon: UserRound },
]

export function ProviderShell({ children }: { children: React.ReactNode }) {
  return (
    <AppShell role="prestador" nav={nav} profileHref="/prestador/perfil">
      {children}
    </AppShell>
  )
}
