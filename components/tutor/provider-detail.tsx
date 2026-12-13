'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ArrowLeft, BadgeCheck, Check, MapPin, SearchX, Star, Zap } from 'lucide-react'
import { actions, useAppState } from '@/lib/store'
import { addDays, daysBetween, formatBRL, SERVICE_LABEL, todayISO } from '@/lib/format'
import { Card, EmptyState, btn, field, label } from '@/components/app/ui'

export function ProviderDetail({ id }: { id: string }) {
  const s = useAppState()!
  const router = useRouter()
  const p = s.providers.find((x) => x.id === id)
  const pets = s.pets.filter((x) => x.ownerEmail === s.session!.email)
  const [petId, setPetId] = useState(pets[0]?.id ?? '')
  const [start, setStart] = useState(addDays(todayISO(), 1))
  const [end, setEnd] = useState(addDays(todayISO(), 4))
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  if (!p) {
    return (
      <EmptyState
        icon={SearchX}
        title="Prestador não encontrado"
        text="Esse perfil pode ter sido removido."
        action={<Link href="/tutor/buscar" className={btn.primary}>Voltar à busca</Link>}
      />
    )
  }

  const days = end > start ? daysBetween(start, end) : 0
  const subtotal = days * p.pricePerDay
  const fee = Math.round(subtotal * 0.08)

  function book(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!petId) return setError('Cadastre um pet antes de reservar.')
    if (start < todayISO()) return setError('A data de entrada não pode estar no passado.')
    if (end <= start) return setError('A data de saída deve ser depois da entrada.')
    const pet = pets.find((x) => x.id === petId)!
    actions.createBooking({
      providerId: p!.id,
      petId,
      tutorName: s.session!.name,
      tutorEmail: s.session!.email,
      service: p!.category,
      start,
      end,
      days,
      total: subtotal + fee,
      notes: notes.trim() || `Olá! Gostaria de reservar para ${pet.name}.`,
    })
    router.push('/tutor/reservas?nova=1')
  }

  return (
    <>
      <button type="button" onClick={() => router.back()} className="inline-flex items-center gap-2 self-start text-label-lg font-semibold text-brand">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Voltar
      </button>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="overflow-hidden rounded-lg">
            <img src={p.image || '/placeholder.svg'} alt={`Ambiente de ${p.name}`} className="aspect-[16/9] w-full object-cover" />
          </div>
          <header className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-surface-variant px-2.5 py-1 text-label-sm font-semibold text-brand">{SERVICE_LABEL[p.category]}</span>
              {p.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-success-container px-2.5 py-1 text-label-sm font-semibold text-on-success-container">
                  <BadgeCheck className="size-3.5" aria-hidden="true" />
                  Verificado
                </span>
              )}
            </div>
            <h1 className="text-display-lg-mobile font-bold text-balance lg:text-display-lg">{p.name}</h1>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-body-md text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                <Star className="size-4 fill-primary text-primary" aria-hidden="true" />
                {p.rating.toFixed(1)} ({p.reviews} avaliações)
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-4" aria-hidden="true" />
                {p.neighborhood} · {p.distanceKm.toLocaleString('pt-BR')} km
              </span>
              <span className="inline-flex items-center gap-1">
                <Zap className="size-4" aria-hidden="true" />
                Responde em {p.responseTime}
              </span>
            </div>
          </header>

          <section className="flex flex-col gap-2">
            <h2 className="text-headline-md font-semibold">Sobre</h2>
            <p className="text-body-lg leading-relaxed text-pretty">{p.about}</p>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-headline-md font-semibold">Destaques</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {p.highlights.map((h) => (
                <li key={h} className="flex items-center gap-3 rounded-md bg-card p-3 text-body-md shadow-sm">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-success-container text-on-success-container">
                    <Check className="size-4" aria-hidden="true" />
                  </span>
                  {h}
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-headline-md font-semibold">O que os tutores dizem</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {p.testimonials.map((t) => (
                <Card key={t.author} className="flex flex-col gap-2 p-4">
                  <div className="flex gap-0.5" aria-label={`${t.rating} de 5 estrelas`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={i < t.rating ? 'size-4 fill-primary text-primary' : 'size-4 text-border'} aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-body-md leading-relaxed text-pretty">{`"${t.text}"`}</p>
                  <p className="text-label-md font-semibold text-muted-foreground">{t.author}</p>
                </Card>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-10 lg:self-start">
          <Card className="flex flex-col gap-4 p-5">
            <p className="font-heading text-headline-lg font-bold">
              {formatBRL(p.pricePerDay)}
              <span className="text-body-md font-normal text-muted-foreground"> /dia</span>
            </p>
            {!p.available ? (
              <p className="rounded-md bg-warning-container p-3 text-body-md text-on-warning-container">
                Este prestador está sem vagas no momento.
              </p>
            ) : (
              <form onSubmit={book} className="flex flex-col gap-4" noValidate>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="pet" className={label}>
                    Pet
                  </label>
                  {pets.length ? (
                    <select id="pet" value={petId} onChange={(e) => setPetId(e.target.value)} className={field}>
                      {pets.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.name} ({x.breed})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Link href="/tutor/pets" className={btn.secondary}>Cadastrar um pet</Link>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="start" className={label}>
                      Entrada
                    </label>
                    <input id="start" type="date" min={todayISO()} value={start} onChange={(e) => setStart(e.target.value)} className={field} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="end" className={label}>
                      Saída
                    </label>
                    <input id="end" type="date" min={start} value={end} onChange={(e) => setEnd(e.target.value)} className={field} />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="notes" className={label}>
                    Mensagem ao prestador
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Rotina, alimentação, medicamentos..."
                    className={`${field} py-2.5`}
                  />
                </div>
                {days > 0 && (
                  <dl className="flex flex-col gap-1.5 border-t pt-3 text-body-md">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">
                        {formatBRL(p.pricePerDay)} × {days} {days === 1 ? 'diária' : 'diárias'}
                      </dt>
                      <dd>{formatBRL(subtotal)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Taxa de proteção</dt>
                      <dd>{formatBRL(fee)}</dd>
                    </div>
                    <div className="flex justify-between font-heading text-title-md font-bold">
                      <dt>Total</dt>
                      <dd>{formatBRL(subtotal + fee)}</dd>
                    </div>
                  </dl>
                )}
                {error && (
                  <p role="alert" className="rounded-md bg-destructive-container p-3 text-body-md text-on-destructive-container">
                    {error}
                  </p>
                )}
                <button type="submit" className={btn.primary} disabled={!pets.length}>
                  Solicitar reserva
                </button>
                <p className="text-center text-label-sm text-muted-foreground">Você só paga após a confirmação do prestador.</p>
              </form>
            )}
          </Card>
        </aside>
      </div>
    </>
  )
}
