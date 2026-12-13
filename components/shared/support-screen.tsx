'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, CheckCircle2, Mail, Phone } from 'lucide-react'
import { actions, useAppState } from '@/lib/store'
import { Brand, Card, btn, field, label } from '@/components/app/ui'

const FAQ = [
  ['Como funciona o pagamento?', 'Você solicita a reserva e só é cobrado depois que o prestador confirma. O valor fica protegido até o fim da estadia.'],
  ['Em quanto tempo o prestador responde?', 'Prestadores têm até 2 horas para aceitar ou recusar uma solicitação. Depois disso, ela expira automaticamente.'],
  ['Posso cancelar uma reserva?', 'Sim. Reservas pendentes ou confirmadas que ainda não começaram podem ser canceladas na tela de Reservas.'],
  ['Como acompanho meu pet?', 'Durante a estadia, o prestador registra passeios, refeições, medicações e fotos no Diário, que você vê em tempo real.'],
  ['Como instalo o aplicativo?', 'Toque em "Instalar app" no topo da tela. No iPhone, use o botão Compartilhar do Safari e escolha "Adicionar à Tela de Início".'],
]

export function SupportScreen() {
  const s = useAppState()
  const [sent, setSent] = useState(false)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const home = s?.session ? (s.session.role === 'tutor' ? '/tutor' : '/prestador') : '/'

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!subject.trim() || message.trim().length < 10) return setError('Preencha o assunto e descreva o problema (mín. 10 caracteres).')
    actions.addTicket(subject.trim(), message.trim())
    setSent(true)
    setSubject('')
    setMessage('')
    setError('')
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-6 px-4 pb-10 pt-6 lg:px-8">
      <header className="flex items-center justify-between">
        <Link href={home} className="inline-flex min-h-11 items-center gap-2 text-label-lg font-semibold text-brand">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar
        </Link>
        <Brand />
      </header>
      <div>
        <h1 className="text-display-lg-mobile font-bold text-balance lg:text-display-lg">Central de ajuda</h1>
        <p className="text-body-lg text-muted-foreground">Respostas rápidas e contato com nosso time.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="flex flex-col gap-2 lg:col-span-3" aria-label="Perguntas frequentes">
          <h2 className="text-headline-md font-semibold">Perguntas frequentes</h2>
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-lg bg-card p-4 shadow-sm">
              <summary className="cursor-pointer list-none font-heading text-title-md font-semibold marker:hidden">
                {q}
              </summary>
              <p className="pt-2 text-body-md leading-relaxed text-muted-foreground text-pretty">{a}</p>
            </details>
          ))}
        </section>

        <aside className="flex flex-col gap-4 lg:col-span-2">
          <Card className="p-4 lg:p-5">
            {sent ? (
              <div role="status" className="flex flex-col items-center gap-3 py-6 text-center">
                <CheckCircle2 className="size-10 text-on-success-container" aria-hidden="true" />
                <p className="font-heading text-title-md font-semibold">Mensagem enviada</p>
                <p className="text-body-md text-muted-foreground">Respondemos em até 24 horas pelo seu e-mail.</p>
                <button type="button" className={btn.secondary} onClick={() => setSent(false)}>
                  Enviar outra
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
                <h2 className="text-headline-md font-semibold">Fale com a gente</h2>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="sp-subject" className={label}>
                    Assunto
                  </label>
                  <input id="sp-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={field} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="sp-msg" className={label}>
                    Mensagem
                  </label>
                  <textarea id="sp-msg" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className={`${field} py-2.5`} />
                </div>
                {error && (
                  <p role="alert" className="rounded-md bg-destructive-container p-3 text-body-md text-on-destructive-container">
                    {error}
                  </p>
                )}
                <button type="submit" className={btn.primary}>
                  Enviar mensagem
                </button>
              </form>
            )}
          </Card>
          <Card className="flex flex-col gap-2 p-4">
            <a href="mailto:ajuda@petcare.app" className="flex min-h-11 items-center gap-3 text-body-md">
              <Mail className="size-5 text-brand" aria-hidden="true" />
              ajuda@petcare.app
            </a>
            <a href="tel:+551140000000" className="flex min-h-11 items-center gap-3 text-body-md">
              <Phone className="size-5 text-brand" aria-hidden="true" />
              (11) 4000-0000 · emergências 24h
            </a>
          </Card>
        </aside>
      </div>
    </main>
  )
}
