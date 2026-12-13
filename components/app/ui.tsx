import type { LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { PawPrint } from 'lucide-react'
import { cn } from '@/lib/utils'
import { initials, isActiveStay } from '@/lib/format'
import type { Booking } from '@/lib/types'

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <PawPrint className="size-5" aria-hidden="true" />
      </span>
      <span className="font-heading text-headline-md font-bold tracking-tight">CuidaPet</span>
    </span>
  )
}

export function Avatar({ name, src, size = 'md' }: { name: string; src?: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'size-9 text-label-sm', md: 'size-11 text-label-md', lg: 'size-16 text-headline-md' }
  if (src) {
    return <img src={src || '/placeholder.svg'} alt="" className={cn('shrink-0 rounded-full object-cover', sizes[size])} />
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-surface-variant font-heading font-semibold text-brand',
        sizes[size],
      )}
    >
      {initials(name)}
    </span>
  )
}

export function StatusBadge({ booking }: { booking: Booking }) {
  const active = isActiveStay(booking)
  const map = {
    ativa: ['Em andamento', 'bg-success-container text-on-success-container'],
    pendente: ['Aguardando resposta', 'bg-warning-container text-on-warning-container'],
    confirmada: ['Confirmada', 'bg-success-container text-on-success-container'],
    recusada: ['Recusada', 'bg-destructive-container text-on-destructive-container'],
    cancelada: ['Cancelada', 'bg-surface-high text-muted-foreground'],
    concluida: ['Concluída', 'bg-surface-high text-muted-foreground'],
  } as const
  const [label, cls] = map[active ? 'ativa' : booking.status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-label-sm font-semibold', cls)}>
      {active && <span className="size-1.5 animate-pulse rounded-full bg-success" aria-hidden="true" />}
      {label}
    </span>
  )
}

export function PageTitle({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-headline-lg-mobile font-bold text-balance lg:text-headline-lg">{title}</h1>
        {subtitle && <p className="text-body-md text-muted-foreground text-pretty">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function SectionTitle({ title, href, linkLabel = 'Ver tudo' }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="text-headline-md font-semibold">{title}</h2>
      {href && (
        <Link href={href} className="text-label-md font-semibold text-brand hover:underline">
          {linkLabel}
        </Link>
      )}
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
}: {
  icon: LucideIcon
  title: string
  text: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed bg-card px-6 py-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-surface-variant text-brand">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="font-heading text-title-md font-semibold">{title}</p>
        <p className="max-w-sm text-body-md text-muted-foreground text-pretty">{text}</p>
      </div>
      {action}
    </div>
  )
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-lg border bg-card shadow-sm', className)} {...props} />
}

export const btn = {
  primary:
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 font-heading text-label-lg font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
  secondary:
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border bg-card px-4 font-heading text-label-lg font-semibold text-foreground transition-colors hover:bg-muted active:scale-[0.98] disabled:opacity-50',
  ghost:
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-3 font-heading text-label-lg font-semibold text-brand transition-colors hover:bg-surface-variant',
  danger:
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-on-destructive-container/30 bg-card px-4 font-heading text-label-lg font-semibold text-on-destructive-container transition-colors hover:bg-destructive-container active:scale-[0.98]',
}

export const field =
  'min-h-11 w-full rounded-md border bg-card px-3 text-body-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'

export const label = 'text-label-md font-semibold text-foreground'
