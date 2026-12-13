'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ChevronRight, LifeBuoy, LogOut, RotateCcw } from 'lucide-react'
import { actions, useAppState } from '@/lib/store'
import { CURRENT_PROVIDER_ID, SERVICE_LABEL } from '@/lib/format'
import type { Role, ServiceCategory } from '@/lib/types'
import { Avatar, Card, PageTitle, btn, field, label } from '@/components/app/ui'
import { InstallButton } from '@/components/pwa/install-button'

export function ProfileScreen({ role }: { role: Role }) {
  const s = useAppState()!
  const router = useRouter()
  const session = s.session!
  const provider = role === 'prestador' ? s.providers.find((p) => p.id === CURRENT_PROVIDER_ID) : undefined
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({
    name: session.name,
    phone: session.phone ?? '',
    headline: provider?.headline ?? '',
    neighborhood: provider?.neighborhood ?? '',
    pricePerDay: String(provider?.pricePerDay ?? ''),
    about: provider?.about ?? '',
    category: (provider?.category ?? 'hospedagem') as ServiceCategory,
    available: provider?.available ?? true,
  })
  const [error, setError] = useState('')

  function save(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (form.name.trim().length < 2) return setError('Informe seu nome.')
    actions.updateSession({ name: form.name.trim(), phone: form.phone.trim() })
    if (provider) {
      const price = Number(form.pricePerDay.replace(',', '.'))
      if (!price || price < 10 || price > 2000) return setError('Informe um preço por dia entre R$ 10 e R$ 2.000.')
      actions.updateProvider(provider.id, {
        name: form.name.trim(),
        headline: form.headline.trim(),
        neighborhood: form.neighborhood.trim(),
        pricePerDay: Math.round(price),
        about: form.about.trim(),
        category: form.category,
        available: form.available,
      })
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const set = (k: 'name' | 'phone' | 'headline' | 'neighborhood' | 'pricePerDay' | 'about') =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <>
      <PageTitle title="Meu perfil" subtitle={role === 'tutor' ? 'Seus dados e preferências.' : 'Como os tutores veem seu serviço.'} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-4">
          <Card className="flex items-center gap-4 p-4">
            <Avatar name={session.name} src={provider?.image} size="lg" />
            <div className="min-w-0">
              <p className="truncate font-heading text-title-md font-semibold">{session.name}</p>
              <p className="truncate text-body-md text-muted-foreground">{session.email}</p>
            </div>
          </Card>
          <Card className="flex flex-col gap-3 p-4">
            <p className="text-label-md font-semibold text-muted-foreground">Aplicativo</p>
            <InstallButton variant="block" />
            <Link href="/suporte" className="flex min-h-11 items-center gap-3 rounded-md px-2 text-body-md hover:bg-muted">
              <LifeBuoy className="size-5 text-brand" aria-hidden="true" />
              <span className="flex-1">Central de ajuda</span>
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => confirm('Restaurar os dados de demonstração? Suas alterações serão perdidas.') && actions.resetDemo()}
              className="flex min-h-11 items-center gap-3 rounded-md px-2 text-left text-body-md hover:bg-muted"
            >
              <RotateCcw className="size-5 text-brand" aria-hidden="true" />
              Restaurar dados de demonstração
            </button>
            <button
              type="button"
              onClick={() => {
                actions.logout()
                router.replace('/')
              }}
              className={btn.danger}
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sair da conta
            </button>
          </Card>
        </div>

        <Card className="p-4 lg:col-span-2 lg:p-6">
          <form onSubmit={save} className="flex flex-col gap-4" noValidate>
            <h2 className="text-headline-md font-semibold">Dados pessoais</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pf-name" className={label}>
                  Nome
                </label>
                <input id="pf-name" value={form.name} onChange={set('name')} autoComplete="name" className={field} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pf-phone" className={label}>
                  Telefone
                </label>
                <input id="pf-phone" type="tel" value={form.phone} onChange={set('phone')} placeholder="(11) 90000-0000" autoComplete="tel" className={field} />
              </div>
            </div>

            {provider && (
              <>
                <h2 className="mt-2 text-headline-md font-semibold">Seu serviço</h2>
                <label className="flex min-h-11 items-center justify-between gap-3 rounded-md bg-muted p-3">
                  <span>
                    <span className="block text-label-lg font-semibold">Aceitando novas reservas</span>
                    <span className="text-label-sm text-muted-foreground">Desative quando estiver sem vagas.</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={form.available}
                    onChange={(e) => setForm((f) => ({ ...f, available: e.target.checked }))}
                    className="size-5 accent-primary"
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="pf-cat" className={label}>
                      Tipo de serviço
                    </label>
                    <select
                      id="pf-cat"
                      value={form.category}
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as ServiceCategory }))}
                      className={field}
                    >
                      {Object.entries(SERVICE_LABEL).map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="pf-price" className={label}>
                      Preço por dia (R$)
                    </label>
                    <input id="pf-price" inputMode="decimal" value={form.pricePerDay} onChange={set('pricePerDay')} className={field} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="pf-head" className={label}>
                      Título
                    </label>
                    <input id="pf-head" value={form.headline} onChange={set('headline')} className={field} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="pf-hood" className={label}>
                      Bairro
                    </label>
                    <input id="pf-hood" value={form.neighborhood} onChange={set('neighborhood')} className={field} />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="pf-about" className={label}>
                    Sobre você
                  </label>
                  <textarea id="pf-about" rows={4} value={form.about} onChange={set('about')} className={`${field} py-2.5`} />
                </div>
              </>
            )}

            {error && (
              <p role="alert" className="rounded-md bg-destructive-container p-3 text-body-md text-on-destructive-container">
                {error}
              </p>
            )}
            <div className="flex items-center gap-3 sm:justify-end">
              <p role="status" className="text-label-md font-semibold text-on-success-container">
                {saved ? 'Alterações salvas' : ''}
              </p>
              <button type="submit" className={`${btn.primary} flex-1 sm:flex-none`}>
                Salvar alterações
              </button>
            </div>
          </form>
        </Card>
      </div>
    </>
  )
}
