'use client'

import Link from 'next/link'
import { BookOpen, CalendarClock, Dog, Footprints, Home, Hotel, Plus, Search, Sun } from 'lucide-react'
import { useAppState } from '@/lib/store'
import { DIARY_LABEL, firstName, formatRange, isActiveStay, isUpcoming, SERVICE_LABEL } from '@/lib/format'
import type { ServiceCategory } from '@/lib/types'
import { Avatar, Card, SectionTitle, StatusBadge } from '@/components/app/ui'
import { ProviderCard } from './provider-card'

const CATEGORIES: { value: ServiceCategory; icon: typeof Home }[] = [
  { value: 'hospedagem', icon: Hotel },
  { value: 'creche', icon: Sun },
  { value: 'cuidador', icon: Footprints },
  { value: 'petsitter', icon: Home },
]

export function TutorHome() {
  const s = useAppState()!
  const me = s.session!
  const mine = s.bookings.filter((b) => b.tutorEmail === me.email)
  const active = mine.filter((b) => isActiveStay(b))
  const upcoming = mine.filter((b) => isUpcoming(b) || b.status === 'pendente')
  const pets = s.pets.filter((p) => p.ownerEmail === me.email)
  const recommended = [...s.providers].sort((a, b) => b.rating - a.rating).slice(0, 3)

  return (
    <>
      <div className="flex flex-col gap-1">
        <p className="text-body-md text-muted-foreground">Olá, {firstName(me.name)}</p>
        <h1 className="text-headline-lg-mobile font-bold text-balance lg:text-headline-lg">
          {active.length ? 'Seu pet está em boas mãos hoje' : 'Encontre o cuidado ideal para o seu pet'}
        </h1>
      </div>

      <Link
        href="/tutor/buscar"
        className="flex min-h-12 items-center gap-3 rounded-lg border bg-card px-4 text-body-lg text-muted-foreground shadow-sm hover:border-primary"
      >
        <Search className="size-5 text-brand" aria-hidden="true" />
        Buscar hospedagem, creche ou passeios
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          {active.map((b) => {
            const pet = s.pets.find((p) => p.id === b.petId)
            const provider = s.providers.find((p) => p.id === b.providerId)
            const last = s.diary.filter((d) => d.bookingId === b.id).sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time)).pop()
            return (
              <Card key={b.id} className="overflow-hidden">
                <div className="flex gap-4 p-4">
                  <img src={pet?.image || '/placeholder.svg'} alt={pet?.name ?? 'Pet'} className="size-20 shrink-0 rounded-md object-cover" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <StatusBadge booking={b} />
                    <p className="font-heading text-headline-md font-semibold">{pet?.name} com {provider?.name}</p>
                    <p className="text-label-md text-muted-foreground">
                      {SERVICE_LABEL[b.service]} · {formatRange(b.start, b.end)}
                    </p>
                  </div>
                </div>
                {last && (
                  <div className="mx-4 flex items-start gap-3 rounded-md bg-muted p-3">
                    <BookOpen className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                    <p className="text-body-md text-pretty">
                      <span className="font-mono font-semibold text-brand">{last.time}</span>{' '}
                      <span className="font-semibold">{DIARY_LABEL[last.category]}:</span> {last.text}
                    </p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2 p-4">
                  <Link href={`/tutor/diario?b=${b.id}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary font-heading text-label-lg font-semibold text-primary-foreground">
                    Ver diário
                  </Link>
                  <Link href={`/tutor/mensagens/${b.id}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border bg-card font-heading text-label-lg font-semibold">
                    Mensagem
                  </Link>
                </div>
              </Card>
            )
          })}

          <section className="flex flex-col gap-3">
            <SectionTitle title="Serviços" />
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map((c) => (
                <Link
                  key={c.value}
                  href={`/tutor/buscar?categoria=${c.value}`}
                  className="flex flex-col items-center gap-2 rounded-lg border bg-card p-3 text-center hover:border-primary"
                >
                  <span className="flex size-11 items-center justify-center rounded-full bg-surface-variant text-brand">
                    <c.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-label-sm font-semibold leading-tight">{SERVICE_LABEL[c.value]}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <SectionTitle title="Bem avaliados perto de você" href="/tutor/buscar" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {recommended.map((p) => (
                <ProviderCard key={p.id} provider={p} />
              ))}
            </div>
          </section>
        </div>

        <aside className="flex flex-col gap-6">
          <section className="flex flex-col gap-3">
            <SectionTitle title="Próximas reservas" href="/tutor/reservas" />
            {upcoming.length === 0 ? (
              <Card className="flex items-center gap-3 p-4 text-body-md text-muted-foreground">
                <CalendarClock className="size-5 text-brand" aria-hidden="true" />
                Nenhuma reserva futura.
              </Card>
            ) : (
              upcoming.slice(0, 3).map((b) => {
                const provider = s.providers.find((p) => p.id === b.providerId)
                const pet = s.pets.find((p) => p.id === b.petId)
                return (
                  <Link key={b.id} href="/tutor/reservas" className="flex items-center gap-3 rounded-lg border bg-card p-3 hover:bg-muted">
                    <Avatar name={provider?.name ?? ''} src={provider?.image} />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate font-heading text-title-md font-semibold">{provider?.name}</span>
                      <span className="text-label-sm text-muted-foreground">
                        {pet?.name} · {formatRange(b.start, b.end)}
                      </span>
                    </div>
                    <StatusBadge booking={b} />
                  </Link>
                )
              })
            )}
          </section>

          <section className="flex flex-col gap-3">
            <SectionTitle title="Meus pets" href="/tutor/pets" linkLabel="Gerenciar" />
            <div className="flex flex-col gap-2">
              {pets.map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-lg border bg-card p-3">
                  {p.image ? (
                    <img src={p.image || '/placeholder.svg'} alt="" className="size-11 rounded-full object-cover" />
                  ) : (
                    <span className="flex size-11 items-center justify-center rounded-full bg-surface-variant text-brand">
                      <Dog className="size-5" aria-hidden="true" />
                    </span>
                  )}
                  <div className="flex flex-col">
                    <span className="font-heading text-title-md font-semibold">{p.name}</span>
                    <span className="text-label-sm text-muted-foreground">
                      {p.breed} · {p.age}
                    </span>
                  </div>
                </div>
              ))}
              <Link href="/tutor/pets" className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-dashed text-label-lg font-semibold text-brand hover:bg-surface-variant">
                <Plus className="size-4" aria-hidden="true" />
                Adicionar pet
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </>
  )
}
