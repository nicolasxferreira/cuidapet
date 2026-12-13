'use client'

import { MessageCircle, SearchX } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAppState } from '@/lib/store'
import { CURRENT_PROVIDER_ID } from '@/lib/format'
import type { Role } from '@/lib/types'
import { EmptyState, PageTitle } from '@/components/app/ui'
import { ChatThread, ThreadList } from './chat'

export function MessagesScreen({ role, bookingId }: { role: Role; bookingId?: string }) {
  const s = useAppState()!
  const basePath = role === 'tutor' ? '/tutor/mensagens' : '/prestador/mensagens'
  const bookings = s.bookings.filter((b) =>
    role === 'tutor' ? b.tutorEmail === s.session!.email : b.providerId === CURRENT_PROVIDER_ID,
  )
  const booking = bookingId ? bookings.find((b) => b.id === bookingId) : undefined

  return (
    <>
      <div className={cn(bookingId && 'hidden lg:block')}>
        <PageTitle title="Mensagens" subtitle="Converse sobre cada reserva em um só lugar." />
      </div>
      <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
        <div className={cn(bookingId && 'hidden lg:block')}>
          <ThreadList role={role} bookings={bookings} basePath={basePath} activeId={bookingId} />
        </div>
        <div className={cn(!bookingId && 'hidden lg:block')}>
          {booking ? (
            <ChatThread key={booking.id} role={role} booking={booking} backHref={basePath} />
          ) : bookingId ? (
            <EmptyState icon={SearchX} title="Conversa não encontrada" text="Selecione outra conversa na lista." />
          ) : (
            <EmptyState icon={MessageCircle} title="Selecione uma conversa" text="Escolha uma reserva à esquerda para ver as mensagens." />
          )}
        </div>
      </div>
    </>
  )
}
