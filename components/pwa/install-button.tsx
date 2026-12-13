'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { Download, Share, SquarePlus, X, Check, MoreVertical } from 'lucide-react'
import { cn } from '@/lib/utils'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: BeforeInstallPromptEvent | null = null
let installed = false
const subs = new Set<() => void>()
const notify = () => subs.forEach((s) => s())

if (typeof window !== 'undefined') {
  installed =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as BeforeInstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    installed = true
    deferred = null
    notify()
  })
}

function subscribe(cb: () => void) {
  subs.add(cb)
  return () => subs.delete(cb)
}

function usePwaStatus() {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => (installed ? 'installed' : deferred ? 'ready' : 'manual'),
    () => 'manual',
  )
  return snapshot
}

type Variant = 'pill' | 'block' | 'hero'

export function InstallButton({ variant = 'pill', className }: { variant?: Variant; className?: string }) {
  const status = usePwaStatus()
  const [open, setOpen] = useState(false)
  const [isIOS, setIsIOS] = useState(false)

  useEffect(() => {
    setIsIOS(/iphone|ipad|ipod/i.test(navigator.userAgent))
  }, [])

  if (status === 'installed') {
    if (variant === 'pill') return null
    return (
      <p className={cn('inline-flex items-center gap-2 text-label-md text-on-success-container', className)}>
        <Check className="size-4" aria-hidden="true" />
        App instalado neste dispositivo
      </p>
    )
  }

  async function handleClick() {
    if (deferred) {
      await deferred.prompt()
      const choice = await deferred.userChoice
      if (choice.outcome === 'accepted') installed = true
      deferred = null
      notify()
      return
    }
    setOpen(true)
  }

  const styles: Record<Variant, string> = {
    pill: 'min-h-10 px-3 rounded-full bg-primary text-primary-foreground text-label-md',
    block: 'w-full min-h-11 px-4 rounded-md bg-primary text-primary-foreground text-label-lg',
    hero: 'w-full min-h-12 px-4 rounded-md border-2 border-primary bg-surface-variant text-foreground text-label-lg',
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          'inline-flex items-center justify-center gap-2 font-heading font-semibold shadow-sm transition-opacity hover:opacity-90 active:scale-[0.98]',
          styles[variant],
          className,
        )}
      >
        <Download className="size-4 shrink-0" aria-hidden="true" />
        <span>{variant === 'pill' ? 'Instalar' : 'Instalar app no celular'}</span>
      </button>

      {open && <InstallHelp isIOS={isIOS} onClose={() => setOpen(false)} />}
    </>
  )
}

function InstallHelp({ isIOS, onClose }: { isIOS: boolean; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const steps = isIOS
    ? [
        { icon: Share, text: 'Toque no botão Compartilhar do Safari.' },
        { icon: SquarePlus, text: 'Escolha “Adicionar à Tela de Início”.' },
        { icon: Check, text: 'Confirme em “Adicionar”. Pronto!' },
      ]
    : [
        { icon: MoreVertical, text: 'Abra o menu do navegador (⋮).' },
        { icon: SquarePlus, text: 'Toque em “Instalar app” ou “Adicionar à tela inicial”.' },
        { icon: Check, text: 'Confirme a instalação. Pronto!' },
      ]

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-title"
        className="animate-rise flex w-full max-w-md flex-col gap-4 rounded-t-xl bg-card p-6 pb-safe sm:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/icons/icon-192.png" alt="" className="size-12 rounded-md" />
            <div>
              <h2 id="install-title" className="text-headline-md font-semibold">
                Instalar o CuidaPet
              </h2>
              <p className="text-body-md text-muted-foreground">Acesso rápido, tela cheia e funciona offline.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <ol className="flex flex-col gap-2">
          {steps.map((s, i) => (
            <li key={i} className="flex items-center gap-3 rounded-md bg-muted p-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-variant text-brand">
                <s.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="text-body-md">{s.text}</span>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-md bg-primary font-heading text-label-lg font-semibold text-primary-foreground"
        >
          Entendi
        </button>
      </div>
    </div>
  )
}
