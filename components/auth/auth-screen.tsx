'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Heart, Home, Loader2, ShieldCheck, Briefcase } from 'lucide-react'
import { cn } from '@/lib/utils'
import { actions, useAppState } from '@/lib/store'
import { TUTOR_EMAIL } from '@/lib/seed'
import type { Role } from '@/lib/types'
import { InstallButton } from '@/components/pwa/install-button'
import { Brand, btn, field, label } from '@/components/app/ui'

export function AuthScreen() {
  const state = useAppState()
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [role, setRole] = useState<Role>('tutor')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (state?.session) router.replace(state.session.role === 'tutor' ? '/tutor' : '/prestador')
  }, [state?.session, router])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (mode === 'signup' && name.trim().length < 3) return setError('Informe seu nome completo.')
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Informe um e-mail válido.')
    if (password.length < 6) return setError('A senha precisa ter pelo menos 6 caracteres.')
    setSubmitting(true)
    const fallbackName = role === 'tutor' ? 'Camila Souza' : 'Mariana Costa'
    actions.login({
      role,
      email: role === 'tutor' && mode === 'login' ? TUTOR_EMAIL : email.trim(),
      name: mode === 'signup' ? name.trim() : fallbackName,
    })
  }

  function demo(r: Role) {
    actions.login(
      r === 'tutor'
        ? { role: 'tutor', name: 'Camila Souza', email: TUTOR_EMAIL, phone: '(11) 98888-1234' }
        : { role: 'prestador', name: 'Mariana Costa', email: 'mariana.costa@email.com', phone: '(11) 97777-4321' },
    )
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-2">
      {/* Visual side */}
      <section className="relative hidden overflow-hidden lg:flex">
        <img src="/images/thor.jpg" alt="Thor, um bulldog francês, descansando em casa" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-foreground/45" />
        <div className="relative mt-auto flex flex-col gap-4 p-12 text-card">
          <h2 className="max-w-md text-display-lg font-bold text-balance">Cuidado, confiança e tranquilidade.</h2>
          <p className="max-w-md text-body-lg text-card/85">
            Acompanhe cada passeio, refeição e soneca do seu pet pelo diário de cuidados, em tempo real.
          </p>
        </div>
      </section>

      <section className="flex min-h-dvh flex-col px-5 py-8 sm:items-center sm:justify-center">
        <div className="flex w-full max-w-md flex-col gap-8">
          <header className="flex flex-col gap-6">
            <Brand />
            <div className="flex flex-col gap-2">
              <h1 className="text-display-lg-mobile font-bold text-balance lg:text-display-lg">
                {mode === 'login' ? 'Bem-vindo de volta' : 'Crie sua conta'}
              </h1>
              <p className="text-body-lg text-muted-foreground text-pretty">
                Cuidado, confiança e tranquilidade para o seu pet.
              </p>
            </div>
          </header>

          <div role="tablist" aria-label="Tipo de conta" className="grid grid-cols-2 gap-1 rounded-lg bg-surface-high p-1">
            {(
              [
                ['tutor', 'Sou tutor', Heart],
                ['prestador', 'Sou prestador', Briefcase],
              ] as const
            ).map(([value, text, Icon]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={role === value}
                onClick={() => setRole(value)}
                className={cn(
                  'flex min-h-11 items-center justify-center gap-2 rounded-md font-heading text-label-lg font-semibold transition-colors',
                  role === value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground',
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {text}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
            {mode === 'signup' && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="name" className={label}>
                  Nome completo
                </label>
                <input id="name" className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className={label}>
                E-mail
              </label>
              <input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="voce@email.com"
                className={field}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className={label}>
                  Senha
                </label>
                {mode === 'login' && (
                  <button type="button" className="text-label-md font-semibold text-brand hover:underline" onClick={() => setError('Enviamos um link de redefinição para o seu e-mail (demonstração).')}>
                    Esqueceu a senha?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className={cn(field, 'pr-12')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted-foreground"
                >
                  {showPass ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-md bg-warning-container px-3 py-2 text-body-md text-on-warning-container">
                {error}
              </p>
            )}

            <button type="submit" className={btn.primary} disabled={submitting}>
              {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {mode === 'login' ? 'Entrar' : 'Criar conta'}
            </button>

            <p className="text-center text-body-md text-muted-foreground">
              {mode === 'login' ? 'Ainda não tem conta?' : 'Já tem uma conta?'}{' '}
              <button
                type="button"
                className="font-semibold text-brand hover:underline"
                onClick={() => {
                  setMode(mode === 'login' ? 'signup' : 'login')
                  setError('')
                }}
              >
                {mode === 'login' ? 'Cadastre-se' : 'Entrar'}
              </button>
            </p>
          </form>

          <div className="flex flex-col gap-3 rounded-lg border bg-card p-4">
            <p className="text-label-md font-semibold">Explorar com dados de demonstração</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={btn.secondary} onClick={() => demo('tutor')}>
                <Home className="size-4" aria-hidden="true" />
                Tutor
              </button>
              <button type="button" className={btn.secondary} onClick={() => demo('prestador')}>
                <Briefcase className="size-4" aria-hidden="true" />
                Prestador
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3">
            <InstallButton variant="hero" />
            <p className="inline-flex items-center gap-1.5 text-label-sm text-muted-foreground">
              <ShieldCheck className="size-4 text-success" aria-hidden="true" />
              Prestadores verificados e pagamentos protegidos
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
