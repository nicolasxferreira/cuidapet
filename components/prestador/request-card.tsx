'use client'

import Link from 'next/link'
import { Check, MessageCircle, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { actions, useAppState } from '@/lib/store'
import { formatBRL, formatRange, SERVICE_LABEL } from '@/lib/format'
import type { Booking } from '@/lib/types'
import { Avatar, Card, StatusBadge, btn } from '@/components/app/ui'
import { ResponseCountdown } from '@/components/shared/countdown'

export function RequestCard({ booking: b }: { booking: Booking }) {
  const s = useAppState()!
  const pet = s.pets.find((p) => p.id === b.petId)

  return (
    <Card className="flex flex-col gap-4 p-4">
      <div className="flex items-start gap-3">
        <Avatar name={pet?.name ?? b.tutorName} src={pet?.image} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <StatusBadge booking={b} />
          <h3 className="font-heading text-title-md font-semibold">
            {pet?.name} <span className="font-sans text-body-md font-normal text-muted-foreground">de {b.tutorName}</span>
          </h3>
          <p className="text-label-md text-muted-foreground">
            {SERVICE_LABEL[b.service]} · {formatRange(b.start, b.end)} · {b.days} {b.days === 1 ? 'dia' : 'dias'}
          </p>
        </div>
        <p className="font-heading text-title-md font-bold">{formatBRL(b.total)}</p>
      </div>
      {pet && (
        <p className="text-label-md text-muted-foreground">
          {pet.breed} · {pet.age} · {pet.weightKg.toLocaleString('pt-BR')} kg
          {pet.notes && <span className="mt-1 block text-foreground">{pet.notes}</span>}
        </p>
      )}
      {b.notes && <p className="rounded-md bg-muted p-3 text-body-md text-pretty">{`"${b.notes}"`}</p>}
      {b.status === 'pendente' && <ResponseCountdown createdAt={b.createdAt} />}
      <div className="flex flex-wrap gap-2">
        {b.status === 'pendente' ? (
          <>
            <button type="button" className={cn(btn.secondary, 'flex-1')} onClick={() => actions.setBookingStatus(b.id, 'recusada')}>
              <X className="size-4" aria-hidden="true" />
              Recusar
            </button>
            <button type="button" className={cn(btn.primary, 'flex-1')} onClick={() => actions.setBookingStatus(b.id, 'confirmada')}>
              <Check className="size-4" aria-hidden="true" />
              Aceitar
            </button>
          </>
        ) : (
          <Link href={`/prestador/mensagens/${b.id}`} className={cn(btn.secondary, 'flex-1')}>
            <MessageCircle className="size-4" aria-hidden="true" />
            Mensagem ao tutor
          </Link>
        )}
      </div>
    </Card>
  )
}
