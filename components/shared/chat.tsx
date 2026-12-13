'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, MessageCircle, SendHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import { actions, useAppState } from '@/lib/store'
import { formatRange, formatTime } from '@/lib/format'
import type { Booking, Role } from '@/lib/types'
import { Avatar, EmptyState, StatusBadge } from '@/components/app/ui'

function useCounterpart(role: Role, b: Booking) {
  const s = useAppState()!
  const provider = s.providers.find((p) => p.id === b.providerId)
  const pet = s.pets.find((p) => p.id === b.petId)
  return {
    name: role === 'tutor' ? provider?.name ?? 'Prestador' : b.tutorName,
    image: role === 'tutor' ? provider?.image : undefined,
    pet,
  }
}

export function ThreadList({ role, bookings, basePath, activeId }: { role: Role; bookings: Booking[]; basePath: string; activeId?: string }) {
  const s = useAppState()!
  const other: Role = role === 'tutor' ? 'prestador' : 'tutor'

  const rows = bookings
    .map((b) => {
      const msgs = s.messages.filter((m) => m.bookingId === b.id)
      const last = msgs[msgs.length - 1]
      const unread = msgs.some((m) => m.from === other && m.at > (s.readAt[`${role}:${b.id}`] ?? 0))
      return { b, last, unread }
    })
    .filter((r) => r.last || ['confirmada', 'pendente'].includes(r.b.status))
    .sort((a, b) => (b.last?.at ?? b.b.createdAt) - (a.last?.at ?? a.b.createdAt))

  if (!rows.length) {
    return <EmptyState icon={MessageCircle} title="Nenhuma conversa" text="As conversas aparecem aqui quando houver uma reserva." />
  }

  return (
    <ul className="flex flex-col gap-2">
      {rows.map(({ b, last, unread }) => (
        <li key={b.id}>
          <ThreadRow role={role} booking={b} href={`${basePath}/${b.id}`} last={last?.text} at={last?.at} unread={unread} active={b.id === activeId} />
        </li>
      ))}
    </ul>
  )
}

function ThreadRow({
  role,
  booking,
  href,
  last,
  at,
  unread,
  active,
}: {
  role: Role
  booking: Booking
  href: string
  last?: string
  at?: number
  unread: boolean
  active: boolean
}) {
  const { name, image, pet } = useCounterpart(role, booking)
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 rounded-lg border bg-card p-3 transition-colors hover:bg-muted',
        active && 'border-primary bg-surface-variant',
      )}
    >
      <Avatar name={name} src={image} />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-2">
          <span className={cn('truncate font-heading text-title-md', unread ? 'font-bold' : 'font-semibold')}>{name}</span>
          {at && <time className="shrink-0 font-mono text-label-sm text-muted-foreground">{formatTime(at)}</time>}
        </div>
        <span className="truncate text-label-sm text-brand">
          {pet?.name} · {formatRange(booking.start, booking.end)}
        </span>
        <span className={cn('truncate text-body-md', unread ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
          {last ?? 'Inicie a conversa'}
        </span>
      </div>
      {unread && <span className="size-2.5 shrink-0 rounded-full bg-primary" aria-label="Não lida" />}
    </Link>
  )
}

export function ChatThread({ role, booking, backHref }: { role: Role; booking: Booking; backHref: string }) {
  const s = useAppState()!
  const { name, image, pet } = useCounterpart(role, booking)
  const msgs = s.messages.filter((m) => m.bookingId === booking.id)
  const [text, setText] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    actions.markRead(role, booking.id)
  }, [role, booking.id, msgs.length])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [msgs.length])

  function send(e?: React.FormEvent) {
    e?.preventDefault()
    const t = text.trim()
    if (!t) return
    actions.sendMessage(booking.id, role, t)
    setText('')
  }

  return (
    <div className="flex h-[calc(100dvh-14rem)] min-h-96 flex-col overflow-hidden rounded-lg border bg-card lg:h-[calc(100dvh-8rem)]">
      <header className="flex items-center gap-3 border-b p-3">
        <Link href={backHref} aria-label="Voltar para conversas" className="flex size-10 items-center justify-center rounded-full hover:bg-muted lg:hidden">
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
        <Avatar name={name} src={image} size="sm" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-heading text-title-md font-semibold">{name}</span>
          <span className="truncate text-label-sm text-muted-foreground">
            {pet?.name} · {formatRange(booking.start, booking.end)}
          </span>
        </div>
        <StatusBadge booking={booking} />
      </header>

      <div className="flex flex-1 flex-col gap-2 overflow-y-auto bg-muted p-4" aria-live="polite">
        {msgs.length === 0 && <p className="m-auto text-body-md text-muted-foreground">Envie a primeira mensagem.</p>}
        {msgs.map((m) => {
          const mine = m.from === role
          return (
            <div key={m.id} className={cn('flex max-w-[80%] flex-col gap-1', mine ? 'self-end items-end' : 'self-start items-start')}>
              <p
                className={cn(
                  'rounded-lg px-3 py-2 text-body-md leading-relaxed text-pretty',
                  mine ? 'rounded-br-sm bg-primary text-primary-foreground' : 'rounded-bl-sm bg-card text-foreground shadow-sm',
                )}
              >
                {m.text}
              </p>
              <time className="font-mono text-label-sm text-muted-foreground">{formatTime(m.at)}</time>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} className="flex items-end gap-2 border-t p-3">
        <label htmlFor="msg" className="sr-only">
          Mensagem
        </label>
        <textarea
          id="msg"
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              e.preventDefault()
              send()
            }
          }}
          placeholder="Escreva uma mensagem..."
          className="max-h-32 min-h-11 flex-1 resize-none rounded-md border bg-card px-3 py-2.5 text-body-lg focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          aria-label="Enviar mensagem"
          className="flex size-11 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground disabled:opacity-50"
        >
          <SendHorizontal className="size-5" aria-hidden="true" />
        </button>
      </form>
    </div>
  )
}
