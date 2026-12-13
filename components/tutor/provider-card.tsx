import Link from 'next/link'
import { BadgeCheck, MapPin, Star, Zap } from 'lucide-react'
import { formatBRL, SERVICE_LABEL } from '@/lib/format'
import type { Provider } from '@/lib/types'

export function ProviderCard({ provider: p }: { provider: Provider }) {
  return (
    <Link
      href={`/tutor/prestador/${p.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border bg-card shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={p.image || '/placeholder.svg'}
          alt={`Ambiente de ${p.name}`}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-card px-2.5 py-1 text-label-sm font-semibold shadow-sm">
          {p.badge ?? SERVICE_LABEL[p.category]}
        </span>
        {p.verified && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-success-container px-2.5 py-1 text-label-sm font-semibold text-on-success-container">
            <BadgeCheck className="size-3.5" aria-hidden="true" />
            Verificado
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-heading text-title-md font-semibold">{p.name}</h3>
          <span className="inline-flex shrink-0 items-center gap-1 text-label-md font-semibold">
            <Star className="size-4 fill-primary text-primary" aria-hidden="true" />
            {p.rating.toFixed(1)}
            <span className="font-normal text-muted-foreground">({p.reviews})</span>
          </span>
        </div>
        <p className="text-body-md text-muted-foreground">{p.headline}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-label-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden="true" />
            {p.neighborhood} · {p.distanceKm.toLocaleString('pt-BR')} km
          </span>
          <span className="inline-flex items-center gap-1">
            <Zap className="size-3.5" aria-hidden="true" />
            Responde em {p.responseTime}
          </span>
        </div>
        <p className="mt-auto pt-2 font-heading text-title-md font-bold">
          {formatBRL(p.pricePerDay)}
          <span className="text-label-md font-normal text-muted-foreground"> /dia</span>
        </p>
      </div>
    </Link>
  )
}
