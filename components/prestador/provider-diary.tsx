'use client'

import { useState } from 'react'
import { BookOpen, Camera, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { actions, useAppState } from '@/lib/store'
import { CURRENT_PROVIDER_ID, DIARY_LABEL, formatRange, isActiveStay, nowTime } from '@/lib/format'
import type { DiaryCategory, Mood } from '@/lib/types'
import { readImage } from '@/lib/image'
import { Card, EmptyState, PageTitle, btn, field, label } from '@/components/app/ui'
import { DIARY_ICON, DiarySummary, DiaryTimeline } from '@/components/shared/diary'

const MOODS: Mood[] = ['Alegre', 'Calmo', 'Agitado', 'Ansioso']
const TIMED: DiaryCategory[] = ['passeio', 'brincadeira', 'descanso']

export function ProviderDiary({ initialId }: { initialId?: string }) {
  const s = useAppState()!
  const active = s.bookings.filter((b) => b.providerId === CURRENT_PROVIDER_ID && isActiveStay(b))
  const [selected, setSelected] = useState(initialId && active.some((b) => b.id === initialId) ? initialId : active[0]?.id)
  const booking = active.find((b) => b.id === selected)

  if (!booking) {
    return (
      <>
        <PageTitle title="Diário de cuidados" />
        <EmptyState icon={BookOpen} title="Nenhum hóspede ativo" text="Quando uma estadia começar, você poderá registrar as atividades aqui." />
      </>
    )
  }

  const pet = s.pets.find((p) => p.id === booking.petId)
  const entries = s.diary.filter((d) => d.bookingId === booking.id)

  return (
    <>
      <PageTitle title="Diário de cuidados" subtitle="Cada registro chega na hora para o tutor." />
      {active.length > 1 && (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0" role="tablist" aria-label="Hóspedes">
          {active.map((b) => {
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
                {pt?.name}
              </button>
            )
          })}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="flex flex-col gap-4 lg:col-span-2 lg:sticky lg:top-10 lg:self-start">
          <Card className="flex items-center gap-3 p-3">
            <img src={pet?.image || '/placeholder.svg'} alt={pet?.name ?? 'Pet'} className="size-14 rounded-md object-cover" />
            <div className="min-w-0">
              <p className="font-heading text-title-md font-semibold">{pet?.name}</p>
              <p className="text-label-md text-muted-foreground">
                {pet?.breed} · {formatRange(booking.start, booking.end)}
              </p>
              {pet?.notes && <p className="mt-1 text-label-md text-on-warning-container">{pet.notes}</p>}
            </div>
          </Card>
          <EntryForm key={booking.id} bookingId={booking.id} petName={pet?.name ?? 'pet'} />
          <DiarySummary entries={entries} />
        </div>
        <section className="lg:col-span-3" aria-label="Registros">
          {entries.length === 0 ? (
            <EmptyState icon={BookOpen} title="Sem registros ainda" text="Comece registrando a primeira atividade do dia." />
          ) : (
            <DiaryTimeline entries={entries} onDelete={(id) => confirm('Excluir este registro?') && actions.removeDiaryEntry(id)} />
          )}
        </section>
      </div>
    </>
  )
}

function EntryForm({ bookingId, petName }: { bookingId: string; petName: string }) {
  const s = useAppState()!
  const [category, setCategory] = useState<DiaryCategory>('passeio')
  const [text, setText] = useState('')
  const [minutes, setMinutes] = useState('30')
  const [mood, setMood] = useState<Mood>('Alegre')
  const [time, setTime] = useState(nowTime())
  const [image, setImage] = useState<string>()
  const [ok, setOk] = useState(false)
  const [error, setError] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const m = Number(minutes)
    if (TIMED.includes(category) && (!m || m <= 0 || m > 600)) return setError('Informe a duração em minutos.')
    actions.addDiaryEntry({
      bookingId,
      category,
      text: text.trim() || `${DIARY_LABEL[category]} de ${petName}`,
      author: s.session!.name,
      minutes: TIMED.includes(category) ? m : undefined,
      mood,
      image,
      time,
    })
    setText('')
    setImage(undefined)
    setTime(nowTime())
    setError('')
    setOk(true)
    setTimeout(() => setOk(false), 2000)
  }

  return (
    <Card className="p-4">
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <h2 className="text-headline-md font-semibold">Novo registro</h2>
        <fieldset className="flex flex-col gap-2">
          <legend className={cn(label, 'mb-2')}>Atividade</legend>
          <div className="grid grid-cols-4 gap-2">
            {(Object.keys(DIARY_LABEL) as DiaryCategory[]).map((c) => {
              const Icon = DIARY_ICON[c]
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                  className={cn(
                    'flex min-h-16 flex-col items-center justify-center gap-1 rounded-md border p-1 text-label-sm font-semibold',
                    category === c ? 'border-primary bg-surface-variant text-brand' : 'bg-card text-muted-foreground',
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  <span className="truncate">{DIARY_LABEL[c]}</span>
                </button>
              )
            })}
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="en-time" className={label}>
              Horário
            </label>
            <input id="en-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className={field} />
          </div>
          {TIMED.includes(category) ? (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="en-min" className={label}>
                Duração (min)
              </label>
              <input id="en-min" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/\D/g, ''))} className={field} />
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="en-mood" className={label}>
                Humor
              </label>
              <select id="en-mood" value={mood} onChange={(e) => setMood(e.target.value as Mood)} className={field}>
                {MOODS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="en-text" className={label}>
            Observação
          </label>
          <textarea
            id="en-text"
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Como foi para ${petName}?`}
            className={`${field} py-2.5`}
          />
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-dashed p-3 text-body-md hover:bg-muted">
          {image ? (
            <img src={image || '/placeholder.svg'} alt="Pré-visualização" className="size-12 rounded-md object-cover" />
          ) : (
            <Camera className="size-5 text-brand" aria-hidden="true" />
          )}
          {image ? 'Trocar foto' : 'Anexar foto'}
          <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={async (e) => setImage(await readImage(e.target.files?.[0]))} />
        </label>
        {error && (
          <p role="alert" className="rounded-md bg-destructive-container p-3 text-body-md text-on-destructive-container">
            {error}
          </p>
        )}
        <button type="submit" className={btn.primary}>
          {ok ? <CheckCircle2 className="size-4" aria-hidden="true" /> : null}
          {ok ? 'Registrado!' : 'Registrar atividade'}
        </button>
      </form>
    </Card>
  )
}
