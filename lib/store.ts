'use client'

import { useSyncExternalStore } from 'react'
import { createSeed } from './seed'
import { uid, todayISO, nowTime } from './format'
import type { AppState, Booking, DiaryEntry, Pet, Provider, Role, Session } from './types'

const STORAGE_KEY = 'cuidapet:v1'

let state: AppState | null = null
const listeners = new Set<() => void>()

function load(): AppState {
  if (state) return state
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    state = raw ? (JSON.parse(raw) as AppState) : createSeed()
  } catch {
    state = createSeed()
  }
  return state
}

function commit(next: AppState) {
  state = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage quota exceeded (e.g. many photos): keep the in-memory state.
  }
  listeners.forEach((l) => l())
}

function update(fn: (s: AppState) => AppState) {
  commit(fn(load()))
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      state = JSON.parse(e.newValue)
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useAppState(): AppState | null {
  return useSyncExternalStore(subscribe, load, () => null)
}

export const actions = {
  login(session: Session) {
    update((s) => ({ ...s, session }))
  },
  logout() {
    update((s) => ({ ...s, session: null }))
  },
  updateSession(patch: Partial<Session>) {
    update((s) => (s.session ? { ...s, session: { ...s.session, ...patch } } : s))
  },
  resetDemo() {
    const session = load().session
    commit({ ...createSeed(), session })
  },
  addPet(pet: Omit<Pet, 'id'>) {
    update((s) => ({ ...s, pets: [...s.pets, { ...pet, id: uid('pet') }] }))
  },
  removePet(id: string) {
    update((s) => ({ ...s, pets: s.pets.filter((p) => p.id !== id) }))
  },
  createBooking(b: Omit<Booking, 'id' | 'status' | 'createdAt'>) {
    const id = uid('bk')
    update((s) => ({
      ...s,
      bookings: [{ ...b, id, status: 'pendente', createdAt: Date.now() }, ...s.bookings],
      messages: b.notes
        ? [...s.messages, { id: uid('msg'), bookingId: id, from: 'tutor' as Role, text: b.notes, at: Date.now() }]
        : s.messages,
    }))
    return id
  },
  setBookingStatus(id: string, status: Booking['status']) {
    update((s) => ({
      ...s,
      bookings: s.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
    }))
  },
  addDiaryEntry(entry: Omit<DiaryEntry, 'id' | 'date' | 'time'> & { time?: string }) {
    update((s) => ({
      ...s,
      diary: [...s.diary, { ...entry, time: entry.time || nowTime(), date: todayISO(), id: uid('diary') }],
    }))
  },
  removeDiaryEntry(id: string) {
    update((s) => ({ ...s, diary: s.diary.filter((d) => d.id !== id) }))
  },
  sendMessage(bookingId: string, from: Role, text: string) {
    update((s) => ({
      ...s,
      messages: [...s.messages, { id: uid('msg'), bookingId, from, text, at: Date.now() }],
      readAt: { ...s.readAt, [`${from}:${bookingId}`]: Date.now() },
    }))
  },
  markRead(role: Role, bookingId: string) {
    update((s) => ({ ...s, readAt: { ...s.readAt, [`${role}:${bookingId}`]: Date.now() } }))
  },
  updateProvider(id: string, patch: Partial<Provider>) {
    update((s) => ({
      ...s,
      providers: s.providers.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }))
  },
  addTicket(subject: string, message: string) {
    update((s) => ({
      ...s,
      tickets: [{ id: uid('tk'), subject, message, at: Date.now() }, ...s.tickets],
    }))
  },
}

export function unreadCount(s: AppState, role: Role, bookingIds: string[]) {
  const other: Role = role === 'tutor' ? 'prestador' : 'tutor'
  return bookingIds.filter((id) => {
    const last = s.readAt[`${role}:${id}`] ?? 0
    return s.messages.some((m) => m.bookingId === id && m.from === other && m.at > last)
  }).length
}
