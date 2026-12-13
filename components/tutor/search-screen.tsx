'use client'

import { useMemo, useState } from 'react'
import { Search, SearchX } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAppState } from '@/lib/store'
import { SERVICE_LABEL } from '@/lib/format'
import type { ServiceCategory } from '@/lib/types'
import { EmptyState, PageTitle, field } from '@/components/app/ui'
import { ProviderCard } from './provider-card'

type Sort = 'relevancia' | 'preco' | 'distancia' | 'avaliacao'

export function SearchScreen({ initialCategory }: { initialCategory?: ServiceCategory }) {
  const s = useAppState()!
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<ServiceCategory | 'todos'>(initialCategory ?? 'todos')
  const [sort, setSort] = useState<Sort>('relevancia')
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [maxPrice, setMaxPrice] = useState(200)

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    const list = s.providers.filter(
      (p) =>
        (cat === 'todos' || p.category === cat) &&
        (!verifiedOnly || p.verified) &&
        p.pricePerDay <= maxPrice &&
        (!term || `${p.name} ${p.neighborhood} ${p.headline}`.toLowerCase().includes(term)),
    )
    const sorters: Record<Sort, (a: (typeof list)[0], b: (typeof list)[0]) => number> = {
      relevancia: (a, b) => b.rating * Math.log(b.reviews + 1) - a.rating * Math.log(a.reviews + 1),
      preco: (a, b) => a.pricePerDay - b.pricePerDay,
      distancia: (a, b) => a.distanceKm - b.distanceKm,
      avaliacao: (a, b) => b.rating - a.rating,
    }
    return list.sort(sorters[sort])
  }, [s.providers, q, cat, sort, verifiedOnly, maxPrice])

  const chips: (ServiceCategory | 'todos')[] = ['todos', 'hospedagem', 'creche', 'cuidador', 'petsitter']

  return (
    <>
      <PageTitle title="Buscar cuidadores" subtitle="Prestadores verificados perto de você." />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="flex flex-col gap-4 lg:sticky lg:top-10 lg:w-72 lg:shrink-0 lg:rounded-lg lg:border lg:bg-card lg:p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <label htmlFor="q" className="sr-only">
              Buscar por nome ou bairro
            </label>
            <input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome ou bairro" className={cn(field, 'pl-10')} />
          </div>

          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label="Categoria">
            {chips.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
                className={cn(
                  'min-h-9 shrink-0 rounded-full border px-4 text-label-md font-semibold transition-colors',
                  cat === c ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-foreground hover:bg-muted',
                )}
              >
                {c === 'todos' ? 'Todos' : SERVICE_LABEL[c]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="sort" className="text-label-md font-semibold">
                Ordenar por
              </label>
              <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={field}>
                <option value="relevancia">Relevância</option>
                <option value="avaliacao">Melhor avaliação</option>
                <option value="preco">Menor preço</option>
                <option value="distancia">Mais perto</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="price" className="text-label-md font-semibold">
                Até R$ {maxPrice}/dia
              </label>
              <input
                id="price"
                type="range"
                min={30}
                max={200}
                step={10}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="h-11 accent-[var(--primary)]"
              />
            </div>
          </div>

          <label className="flex min-h-11 items-center gap-3 text-body-md">
            <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="size-5 accent-[var(--primary)]" />
            Somente verificados
          </label>
        </div>

        <section className="flex flex-1 flex-col gap-3" aria-live="polite">
          <p className="text-label-md text-muted-foreground">
            {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
          </p>
          {results.length === 0 ? (
            <EmptyState icon={SearchX} title="Nada encontrado" text="Tente outra categoria, aumente o preço máximo ou limpe a busca." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((p) => (
                <ProviderCard key={p.id} provider={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  )
}
