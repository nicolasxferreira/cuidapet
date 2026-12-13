export type Role = 'tutor' | 'prestador'

export type Session = {
  role: Role
  name: string
  email: string
  phone?: string
}

export type ServiceCategory = 'hospedagem' | 'creche' | 'cuidador' | 'petsitter'

export type Provider = {
  id: string
  name: string
  headline: string
  category: ServiceCategory
  neighborhood: string
  distanceKm: number
  rating: number
  reviews: number
  pricePerDay: number
  responseTime: string
  image: string
  verified: boolean
  badge?: string
  about: string
  highlights: string[]
  available: boolean
  testimonials: { author: string; text: string; rating: number }[]
}

export type Pet = {
  id: string
  ownerEmail: string
  name: string
  breed: string
  weightKg: number
  age: string
  notes: string
  image?: string
}

export type BookingStatus = 'pendente' | 'confirmada' | 'recusada' | 'cancelada' | 'concluida'

export type Booking = {
  id: string
  providerId: string
  petId: string
  tutorName: string
  tutorEmail: string
  service: ServiceCategory
  start: string
  end: string
  days: number
  total: number
  notes: string
  status: BookingStatus
  createdAt: number
}

export type DiaryCategory =
  | 'passeio'
  | 'alimentacao'
  | 'hidratacao'
  | 'medicacao'
  | 'brincadeira'
  | 'descanso'
  | 'higiene'
  | 'comportamento'

export type Mood = 'Alegre' | 'Calmo' | 'Agitado' | 'Ansioso'

export type DiaryEntry = {
  id: string
  bookingId: string
  date: string
  time: string
  category: DiaryCategory
  text: string
  author: string
  minutes?: number
  mood?: Mood
  image?: string
}

export type Message = {
  id: string
  bookingId: string
  from: Role
  text: string
  at: number
}

export type SupportTicket = {
  id: string
  subject: string
  message: string
  at: number
}

export type AppState = {
  session: Session | null
  providers: Provider[]
  pets: Pet[]
  bookings: Booking[]
  diary: DiaryEntry[]
  messages: Message[]
  tickets: SupportTicket[]
  readAt: Record<string, number>
}
