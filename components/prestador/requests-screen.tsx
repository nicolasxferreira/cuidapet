'use client'

import { useState } from 'react'
import { Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAppState } from '@/lib/store'
import { CURRENT_PROVIDER_ID } from '@/lib/format'
import type { BookingStatus } from '@/lib/types'
import { EmptyState, PageTitle } from '@/components/app/ui'
import { RequestCard } from './request-card'

const TABS: { value: BookingStatus | 'outras'; label: string }[] = [
  { value: 'pendente', label: 'Pendentes' },
  { value: 'confirmada', label: 'Confirmadas' },
  { value: 'outras', label: 'Encerradas' },
]

export function RequestsScreen() {
  const s = useAppState()!
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('pendente')
  const mine = s.bookings
    .filter((b) => b.providerId === CURRENT_PROVIDER_ID)
    .sort((a, b) => b.createdAt - a.createdAt)
  const filtered = mine.filter((b) =>
    tab === 'outras' ? b.status !== 'pendente' && b.status !== 'confirmada' : b.status === tab,
  )

  return (
    <>
      <PageTitle title="Solicitações" subtitle="Responda em até 2 horas para manter sua posição na busca." />
      <div role="tablist" className="grid grid-cols-3 gap-1 rounded-lg bg-surface-high p-1 sm:max-w-md">
        {TABS.map((t) => {
          const count = mine.filter((b) =>
            t.value === 'outras' ? b.status !== 'pendente' && b.status !== 'confirmada' : b.status === t.value,
          ).length
          return (
            <button
              key={t.value}
              role="tab"
              aria-selected={tab === t.value}
              onClick={() => setTab(t.value)}
              className={cn('min-h-10 rounded-md text-label-lg font-semibold', tab === t.value ? 'bg-card shadow-sm' : 'text-muted-foreground')}
            >
              {t.label} ({count})
            </button>
          )
        })}
      </div>
      {filtered.length === 0 ? (
        <EmptyState icon={Inbox} title="Nada por aqui" text="Novas solicitações aparecerão nesta lista." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((b) => (
            <RequestCard key={b.id} booking={b} />
          ))}
        </div>
      )}
    </>
  )
}
