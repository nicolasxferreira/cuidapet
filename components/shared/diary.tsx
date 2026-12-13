'use client'

import type { LucideIcon } from 'lucide-react'
import {
  Bath,
  Droplets,
  Footprints,
  HeartPulse,
  Moon,
  Pill,
  Smile,
  ToyBrick,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { DIARY_LABEL, formatDay, todayISO } from '@/lib/format'
import type { DiaryCategory, DiaryEntry } from '@/lib/types'

export const DIARY_ICON: Record<DiaryCategory, LucideIcon> = {
  passeio: Footprints,
  alimentacao: UtensilsCrossed,
  hidratacao: Droplets,
  medicacao: Pill,
  brincadeira: ToyBrick,
  descanso: Moon,
  higiene: Bath,
  comportamento: HeartPulse,
}

export function DiarySummary({ entries }: { entries: DiaryEntry[] }) {
  const today = entries.filter((e) => e.date === todayISO())
  const meals = today.filter((e) => e.category === 'alimentacao').length
  const water = today.some((e) => e.category === 'hidratacao' || /água/i.test(e.text))
  const walkMin = today.filter((e) => e.category === 'passeio').reduce((s, e) => s + (e.minutes ?? 0), 0)
  const mood = [...today].reverse().find((e) => e.mood)?.mood

  const items: { icon: LucideIcon; label: string; value: string }[] = [
    { icon: UtensilsCrossed, label: 'Refeições', value: `${meals}/2` },
    { icon: Droplets, label: 'Água', value: water ? 'Normal' : '—' },
    { icon: Footprints, label: 'Passeios', value: walkMin ? `${walkMin} min` : '—' },
    { icon: Smile, label: 'Humor', value: mood ?? '—' },
  ]

  return (
    <dl className="grid grid-cols-4 gap-2">
      {items.map((it) => (
        <div key={it.label} className="flex flex-col items-center gap-1 rounded-md bg-card p-3 text-center shadow-sm">
          <it.icon className="size-5 text-brand" aria-hidden="true" />
          <dt className="text-label-sm text-muted-foreground">{it.label}</dt>
          <dd className="font-heading text-label-md font-semibold">{it.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function DiaryTimeline({
  entries,
  onDelete,
}: {
  entries: DiaryEntry[]
  onDelete?: (id: string) => void
}) {
  const byDate = new Map<string, DiaryEntry[]>()
  ;[...entries]
    .sort((a, b) => (a.date === b.date ? b.time.localeCompare(a.time) : b.date.localeCompare(a.date)))
    .forEach((e) => byDate.set(e.date, [...(byDate.get(e.date) ?? []), e]))

  const today = todayISO()

  return (
    <div className="flex flex-col gap-6">
      {[...byDate.entries()].map(([date, list]) => (
        <section key={date} className="flex flex-col gap-3" aria-label={date === today ? 'Hoje' : formatDay(date)}>
          <h3 className="text-label-md font-semibold uppercase tracking-wider text-muted-foreground">
            {date === today ? 'Hoje' : formatDay(date)}
          </h3>
          <ol className="relative flex flex-col gap-4 border-l-2 border-surface-variant pl-6">
            {list.map((e, i) => {
              const Icon = DIARY_ICON[e.category]
              return (
                <li key={e.id} className="animate-rise relative" style={{ animationDelay: `${i * 40}ms` }}>
                  <span
                    className={cn(
                      'absolute -left-[37px] top-0 flex size-6 items-center justify-center rounded-full border-2 border-background',
                      i === 0 && date === today ? 'bg-primary text-primary-foreground' : 'bg-surface-variant text-brand',
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>
                  <article className="flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-sm">
                    <header className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <time className="font-mono text-label-md font-semibold text-brand">{e.time}</time>
                        <span className="font-heading text-title-md font-semibold">{DIARY_LABEL[e.category]}</span>
                      </div>
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(e.id)}
                          aria-label={`Excluir registro de ${DIARY_LABEL[e.category]} às ${e.time}`}
                          className="flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive-container hover:text-on-destructive-container"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      )}
                    </header>
                    <p className="text-body-md leading-relaxed text-pretty">{e.text}</p>
                    {e.image && (
                      <img
                        src={e.image || '/placeholder.svg'}
                        alt={`Foto do registro de ${DIARY_LABEL[e.category].toLowerCase()}`}
                        className="aspect-video w-full rounded-md object-cover"
                      />
                    )}
                    <footer className="flex flex-wrap items-center gap-2 text-label-sm text-muted-foreground">
                      <span>por {e.author}</span>
                      {e.minutes ? <span className="rounded-full bg-muted px-2 py-0.5">{e.minutes} min</span> : null}
                      {e.mood && <span className="rounded-full bg-surface-variant px-2 py-0.5 text-brand">Humor: {e.mood}</span>}
                    </footer>
                  </article>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}
