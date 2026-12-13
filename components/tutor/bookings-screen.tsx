'use client'

import Link from 'next/link'
import { useState } from 'react'
import { CalendarDays, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { actions, useAppState } from '@/lib/store'
import { formatBRL, formatRange, isActiveStay, SERVICE_LABEL, todayISO } from '@/lib/format'
import { Avatar, Card, EmptyState, PageTitle, StatusBadge, btn } from '@/components/app/ui'
import { ResponseCountdown } from '@/components/shared/countdown'

type Tab = 'ativas' | 'historico'

export function BookingsScreen({ justCreated }: { justCreated: boolean }) {
  const s = useAppState()!
  const [tab, setTab] = useState<Tab>('ativas')
  const today = todayISO()
  const mine = s.bookings.filter((b) => b.tutorEmail === s.session!.email)
  const current = mine.filter((b) => (b.status === 'pendente' || b.status === 'confirmada') && b.end >= today)
  const past = mine.filter((b) => !current.includes(b))
  const list = tab === 'ativas' ? current : past

  return (
    <>
      <PageTitle
        title="Minhas reservas"
        subtitle="Acompanhe solicitações, estadias e histórico."
        action={
          <Link href="/tutor/buscar" className={cn(btn.primary, 'hidden sm:inline-flex')}>
            Nova reserva
          </Link>
        }
      />

      {justCreated && (
        <p role="status" className="flex items-center gap-3 rounded-lg bg-success-container p-4 text-body-md text-on-success-container">
          <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
          Solicitação enviada! O prestador tem até 2 horas para responder.
        </p>
      )}

      <div role="tablist" className="grid grid-cols-2 gap-1 rounded-lg bg-surface-high p-1 sm:max-w-sm">
        {(
          [
            ['ativas', `Em aberto (${current.length})`],
            ['historico', `Histórico (${past.length})`],
          ] as const
        ).map(([v, t]) => (
          <button
            key={v}
            role="tab"
            aria-selected={tab === v}
            onClick={() => setTab(v)}
            className={cn('min-h-10 rounded-md text-label-lg font-semibold', tab === v ? 'bg-card shadow-sm' : 'text-muted-foreground')}
          >
            {t}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={tab === 'ativas' ? 'Nenhuma reserva em aberto' : 'Sem histórico ainda'}
          text="Encontre um cuidador de confiança e faça sua primeira reserva."
          action={<Link href="/tutor/buscar" className={btn.primary}>Buscar cuidadores</Link>}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {list.map((b) => {
            const provider = s.providers.find((p) => p.id === b.providerId)
            const pet = s.pets.find((p) => p.id === b.petId)
            return (
              <Card key={b.id} className="flex flex-col gap-4 p-4">
                <div className="flex items-start gap-3">
                  <Avatar name={provider?.name ?? ''} src={provider?.image} size="lg" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <StatusBadge booking={b} />
                    <h2 className="font-heading text-title-md font-semibold">{provider?.name}</h2>
                    <p className="text-label-md text-muted-foreground">
                      {SERVICE_LABEL[b.service]} · {pet?.name} · {formatRange(b.start, b.end)}
                    </p>
                  </div>
                  <p className="font-heading text-title-md font-bold">{formatBRL(b.total)}</p>
                </div>
                {b.status === 'pendente' && <ResponseCountdown createdAt={b.createdAt} label="Prestador responde em" />}
                <div className="flex flex-wrap gap-2">
                  {isActiveStay(b) && (
                    <Link href={`/tutor/diario?b=${b.id}`} className={cn(btn.primary, 'flex-1')}>
                      Ver diário
                    </Link>
                  )}
                  {(b.status === 'pendente' || b.status === 'confirmada') && (
                    <Link href={`/tutor/mensagens/${b.id}`} className={cn(btn.secondary, 'flex-1')}>
                      Mensagem
                    </Link>
                  )}
                  {(b.status === 'pendente' || (b.status === 'confirmada' && b.start > today)) && (
                    <button
                      type="button"
                      className={cn(btn.danger, 'flex-1')}
                      onClick={() => confirm('Cancelar esta reserva?') && actions.setBookingStatus(b.id, 'cancelada')}
                    >
                      Cancelar
                    </button>
                  )}
                  {b.status === 'concluida' && (
                    <Link href={`/tutor/prestador/${b.providerId}`} className={cn(btn.secondary, 'flex-1')}>
                      Reservar novamente
                    </Link>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </>
  )
}
