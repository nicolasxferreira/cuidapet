'use client'

import Link from 'next/link'
import { useState } from 'react'
import { BookOpen, MessageCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAppState } from '@/lib/store'
import { formatRange, isActiveStay, SERVICE_LABEL } from '@/lib/format'
import { Card, EmptyState, PageTitle, StatusBadge, btn } from '@/components/app/ui'
import { DiarySummary, DiaryTimeline } from '@/components/shared/diary'

export function TutorDiary({ initialId }: { initialId?: string }) {
  const s = useAppState()!
  const mine = s.bookings.filter((b) => b.tutorEmail === s.session!.email)
  const withDiary = mine.filter((b) => isActiveStay(b) || s.diary.some((d) => d.bookingId === b.id))
  const [selected, setSelected] = useState(initialId && withDiary.some((b) => b.id === initialId) ? initialId : withDiary[0]?.id)
  const booking = withDiary.find((b) => b.id === selected)

  if (!booking) {
    return (
      <>
        <PageTitle title="Diário de cuidados" />
        <EmptyState
          icon={BookOpen}
          title="Nenhum diário ativo"
          text="Durante uma estadia, o prestador registra passeios, refeições e fotos aqui em tempo real."
          action={<Link href="/tutor/buscar" className={btn.primary}>Encontrar cuidador</Link>}
        />
      </>
    )
  }

  const pet = s.pets.find((p) => p.id === booking.petId)
  const provider = s.providers.find((p) => p.id === booking.providerId)
  const entries = s.diary.filter((d) => d.bookingId === booking.id)

  return (
    <>
      <PageTitle title="Diário de cuidados" subtitle="Atualizado em tempo real pelo prestador." />

      {withDiary.length > 1 && (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0" role="tablist" aria-label="Estadias">
          {withDiary.map((b) => {
            const pt = s.pets.find((p) => p.id === b.petId)
            return (
              <button
                key={b.id}
                role="tab"
                aria-selected={b.id === selected}
                onClick={() => setSelected(b.id)}
                className={cn(
                  'flex shrink-0 items-center gap-2 rounded-full border py-1 pl-1 pr-4 text-label-md font-semibold',
                  b.id === selected ? 'border-primary bg-surface-variant text-brand' : 'bg-card',
                )}
              >
                <img src={pt?.image || '/placeholder.svg'} alt="" className="size-8 rounded-full object-cover" />
                {pt?.name} · {formatRange(b.start, b.end)}
              </button>
            )
          })}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <aside className="flex flex-col gap-4 lg:sticky lg:top-10 lg:self-start">
          <Card className="overflow-hidden">
            <img src={pet?.image || '/placeholder.svg'} alt={pet?.name ?? 'Pet'} className="aspect-[4/3] w-full object-cover" />
            <div className="flex flex-col gap-2 p-4">
              <StatusBadge booking={booking} />
              <h2 className="font-heading text-headline-md font-bold">{pet?.name}</h2>
              <p className="text-body-md text-muted-foreground">
                {SERVICE_LABEL[booking.service]} com {provider?.name} · {formatRange(booking.start, booking.end)}
              </p>
              <Link href={`/tutor/mensagens/${booking.id}`} className={cn(btn.secondary, 'mt-2')}>
                <MessageCircle className="size-4" aria-hidden="true" />
                Falar com {provider?.name.split(' ')[0]}
              </Link>
            </div>
          </Card>
          <DiarySummary entries={entries} />
        </aside>

        <section className="lg:col-span-2" aria-label="Linha do tempo">
          {entries.length === 0 ? (
            <EmptyState icon={BookOpen} title="Ainda sem registros" text="Os primeiros registros do dia aparecerão aqui." />
          ) : (
            <DiaryTimeline entries={entries} />
          )}
        </section>
      </div>
    </>
  )
}
