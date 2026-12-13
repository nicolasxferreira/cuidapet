'use client'

import Link from 'next/link'
import { CalendarCheck, Inbox, PawPrint, Plus, Star, Wallet } from 'lucide-react'
import { useAppState } from '@/lib/store'
import { CURRENT_PROVIDER_ID, firstName, formatBRL, formatRange, isActiveStay, isUpcoming, todayISO } from '@/lib/format'
import { Card, EmptyState, PageTitle, SectionTitle, btn } from '@/components/app/ui'
import { RequestCard } from './request-card'

export function ProviderHome() {
  const s = useAppState()!
  const provider = s.providers.find((p) => p.id === CURRENT_PROVIDER_ID)!
  const mine = s.bookings.filter((b) => b.providerId === CURRENT_PROVIDER_ID)
  const pending = mine.filter((b) => b.status === 'pendente')
  const active = mine.filter((b) => isActiveStay(b))
  const upcoming = mine.filter((b) => isUpcoming(b)).sort((a, b) => a.start.localeCompare(b.start))
  const month = todayISO().slice(0, 7)
  const earnings = mine
    .filter((b) => (b.status === 'confirmada' || b.status === 'concluida') && b.start.startsWith(month))
    .reduce((sum, b) => sum + b.total, 0)
  const todayEntries = s.diary.filter((d) => d.date === todayISO() && active.some((b) => b.id === d.bookingId)).length

  const stats = [
    { icon: PawPrint, label: 'Hóspedes hoje', value: String(active.length) },
    { icon: Inbox, label: 'Pedidos novos', value: String(pending.length) },
    { icon: Wallet, label: 'Receita do mês', value: formatBRL(earnings) },
    { icon: Star, label: 'Avaliação', value: provider.rating.toFixed(1) },
  ]

  return (
    <>
      <PageTitle
        title={`Olá, ${firstName(s.session!.name)}`}
        subtitle={provider.available ? 'Você está recebendo novas reservas.' : 'Você está pausado para novas reservas.'}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ icon: Icon, label, value }) => (
          <Card key={label} className="flex flex-col gap-2 p-4">
            <Icon className="size-5 text-brand" aria-hidden="true" />
            <p className="font-heading text-headline-md font-bold">{value}</p>
            <p className="text-label-md text-muted-foreground">{label}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <SectionTitle title="Hóspedes agora" href="/prestador/diario" linkLabel="Abrir diário" />
          {active.length === 0 ? (
            <EmptyState icon={PawPrint} title="Nenhum hóspede hoje" text="Estadias confirmadas aparecem aqui no dia de entrada." />
          ) : (
            <div className="flex flex-col gap-3">
              {active.map((b) => {
                const pet = s.pets.find((p) => p.id === b.petId)
                const count = s.diary.filter((d) => d.bookingId === b.id && d.date === todayISO()).length
                return (
                  <Card key={b.id} className="flex items-center gap-3 p-3">
                    <img src={pet?.image || '/placeholder.svg'} alt={pet?.name ?? 'Pet'} className="size-14 rounded-md object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="font-heading text-title-md font-semibold">{pet?.name}</p>
                      <p className="text-label-md text-muted-foreground">
                        {formatRange(b.start, b.end)} · {count} {count === 1 ? 'registro' : 'registros'} hoje
                      </p>
                    </div>
                    <Link href={`/prestador/diario?b=${b.id}`} className={btn.primary} aria-label={`Registrar atividade de ${pet?.name}`}>
                      <Plus className="size-4" aria-hidden="true" />
                      <span className="hidden sm:inline">Registrar</span>
                    </Link>
                  </Card>
                )
              })}
              <p className="text-label-md text-muted-foreground">{todayEntries} atividades registradas hoje no total.</p>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <SectionTitle title="Solicitações pendentes" href="/prestador/solicitacoes" />
          {pending.length === 0 ? (
            <EmptyState icon={Inbox} title="Tudo em dia" text="Nenhuma solicitação aguardando resposta." />
          ) : (
            <div className="flex flex-col gap-3">
              {pending.slice(0, 2).map((b) => (
                <RequestCard key={b.id} booking={b} />
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="flex flex-col gap-3">
        <SectionTitle title="Próximas estadias" />
        {upcoming.length === 0 ? (
          <EmptyState icon={CalendarCheck} title="Agenda livre" text="Nenhuma estadia confirmada para os próximos dias." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {upcoming.map((b) => {
              const pet = s.pets.find((p) => p.id === b.petId)
              return (
                <Card key={b.id} className="flex items-center gap-3 p-3">
                  <img src={pet?.image || '/placeholder.svg'} alt={pet?.name ?? 'Pet'} className="size-12 rounded-md object-cover" />
                  <div className="min-w-0">
                    <p className="font-heading text-title-md font-semibold">{pet?.name}</p>
                    <p className="text-label-md text-muted-foreground">
                      {formatRange(b.start, b.end)} · {formatBRL(b.total)}
                    </p>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </section>
    </>
  )
}
