import type { Booking, DiaryCategory, ServiceCategory } from './types'

export const CURRENT_PROVIDER_ID = 'mariana'
export const RESPONSE_WINDOW_MS = 2 * 60 * 60 * 1000

export function toISODate(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(iso: string, n: number) {
  const d = parseISO(iso)
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

export function parseISO(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function todayISO() {
  return toISODate(new Date())
}

export function daysBetween(start: string, end: string) {
  const ms = parseISO(end).getTime() - parseISO(start).getTime()
  return Math.max(1, Math.round(ms / 86_400_000))
}

const shortMonth = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })

export function formatDay(iso: string) {
  return shortMonth.format(parseISO(iso)).replace('.', '')
}

export function formatRange(start: string, end: string) {
  const s = parseISO(start)
  const e = parseISO(end)
  if (s.getMonth() === e.getMonth()) {
    return `${s.getDate()} a ${formatDay(end)}`
  }
  return `${formatDay(start)} a ${formatDay(end)}`
}

export function formatBRL(value: number) {
  return `R$ ${value.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`
}

export function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

export function nowTime() {
  return formatTime(Date.now())
}

export function formatCountdown(ms: number) {
  if (ms <= 0) return '00:00:00'
  const h = Math.floor(ms / 3_600_000)
  const m = Math.floor((ms % 3_600_000) / 60_000)
  const s = Math.floor((ms % 60_000) / 1000)
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':')
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export function firstName(name: string) {
  return name.split(' ')[0] ?? name
}

export function isActiveStay(b: Booking, today = todayISO()) {
  return b.status === 'confirmada' && b.start <= today && b.end >= today
}

export function isUpcoming(b: Booking, today = todayISO()) {
  return b.status === 'confirmada' && b.start > today
}

export const SERVICE_LABEL: Record<ServiceCategory, string> = {
  hospedagem: 'Hospedagem',
  creche: 'Creche diária',
  cuidador: 'Passeios',
  petsitter: 'Pet sitter',
}

export const DIARY_LABEL: Record<DiaryCategory, string> = {
  passeio: 'Passeio',
  alimentacao: 'Alimentação',
  hidratacao: 'Hidratação',
  medicacao: 'Medicação',
  brincadeira: 'Brincadeiras',
  descanso: 'Descanso',
  higiene: 'Higiene',
  comportamento: 'Comportamento',
}

export function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`
}
