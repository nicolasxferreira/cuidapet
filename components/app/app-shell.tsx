'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import type { LucideIcon } from 'lucide-react'
import { CircleHelp, Loader2, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { actions, useAppState } from '@/lib/store'
import type { AppState, Role } from '@/lib/types'
import { InstallButton } from '@/components/pwa/install-button'
import { Avatar, Brand } from './ui'

export type NavItem = { href: string; label: string; icon: LucideIcon; badge?: (s: AppState) => number }

export function AppShell({
  role,
  nav,
  profileHref,
  children,
}: {
  role: Role
  nav: NavItem[]
  profileHref: string
  children: React.ReactNode
}) {
  const state = useAppState()
  const router = useRouter()
  const pathname = usePathname()
  const session = state?.session

  useEffect(() => {
    if (!state) return
    if (!session) router.replace('/')
    else if (session.role !== role) router.replace(session.role === 'tutor' ? '/tutor' : '/prestador')
  }, [state, session, role, router])

  if (!state || !session || session.role !== role) {
    return (
      <div className="flex min-h-dvh items-center justify-center" role="status">
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
        <span className="sr-only">Carregando</span>
      </div>
    )
  }

  const root = nav[0].href
  const isActive = (href: string) => (href === root ? pathname === href : pathname.startsWith(href))

  return (
    <div className="min-h-dvh lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 border-r bg-card px-4 py-6 lg:flex">
        <Link href={root} className="px-2" aria-label="CuidaPet, início">
          <Brand />
        </Link>
        <p className="px-2 text-label-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {role === 'tutor' ? 'Área do tutor' : 'Área do prestador'}
        </p>
        <nav aria-label="Principal" className="flex flex-col gap-1">
          {nav.map((item) => {
            const active = isActive(item.href)
            const count = item.badge?.(state) ?? 0
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-md px-3 font-heading text-label-lg font-medium transition-colors',
                  active ? 'bg-surface-variant text-brand' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <item.icon className="size-5" aria-hidden="true" />
                <span className="flex-1">{item.label}</span>
                {count > 0 && (
                  <span className="rounded-full bg-primary px-2 text-label-sm font-bold text-primary-foreground">
                    {count}
                  </span>
                )}
              </Link>
            )
          })}
          <Link
            href="/suporte"
            className="flex min-h-11 items-center gap-3 rounded-md px-3 font-heading text-label-lg font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <CircleHelp className="size-5" aria-hidden="true" />
            Suporte
          </Link>
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          <InstallButton variant="block" />
          <div className="flex items-center gap-3 rounded-md bg-muted p-2">
            <Link href={profileHref} className="flex min-w-0 flex-1 items-center gap-3">
              <Avatar name={session.name} size="sm" />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-label-md font-semibold">{session.name}</span>
                <span className="truncate text-label-sm text-muted-foreground">{session.email}</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => {
                actions.logout()
                router.replace('/')
              }}
              aria-label="Sair"
              className="flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-card"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b bg-card/95 px-4 py-2 backdrop-blur lg:hidden">
          <Link href={root} aria-label="CuidaPet, início">
            <Brand />
          </Link>
          <div className="flex items-center gap-1">
            <InstallButton variant="pill" />
            <Link
              href="/suporte"
              aria-label="Suporte"
              className="flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <CircleHelp className="size-5" aria-hidden="true" />
            </Link>
            <Link href={profileHref} aria-label="Meu perfil">
              <Avatar name={session.name} size="sm" />
            </Link>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 pt-5 pb-28 md:px-6 lg:px-10 lg:pt-10 lg:pb-12">
          {children}
        </main>

        {/* Mobile bottom nav */}
        <nav
          aria-label="Principal"
          className="fixed inset-x-0 bottom-0 z-30 grid border-t bg-card pb-safe lg:hidden"
          style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))` }}
        >
          {nav.map((item) => {
            const active = isActive(item.href)
            const count = item.badge?.(state) ?? 0
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className="flex min-h-14 flex-col items-center justify-center gap-0.5 pt-2"
              >
                <span
                  className={cn(
                    'relative flex h-8 w-14 items-center justify-center rounded-full transition-colors',
                    active ? 'bg-surface-variant text-brand' : 'text-muted-foreground',
                  )}
                >
                  <item.icon className="size-5" aria-hidden="true" />
                  {count > 0 && (
                    <span className="absolute -top-0.5 right-2 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      {count}
                    </span>
                  )}
                </span>
                <span className={cn('text-label-sm', active ? 'font-semibold text-brand' : 'text-muted-foreground')}>
                  {item.label}
                </span>
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
