export type UserRole = 'tutor' | 'prestador' | 'admin'
export type VerificationStatus = 'pendente' | 'em_analise' | 'aprovado' | 'recusado'
export type ServiceCategory = 'hospedagem' | 'creche' | 'cuidador' | 'petsitter'
export type PriceUnit = 'dia' | 'noite' | 'hora' | 'visita'
export type PetSpecies = 'cao' | 'gato' | 'outro'
export type BookingStatus =
  | 'pendente'
  | 'confirmada'
  | 'em_andamento'
  | 'recusada'
  | 'cancelada'
  | 'concluida'
export type PaymentMethod = 'pix' | 'cartao' | 'boleto'
export type PaymentStatus =
  | 'pendente'
  | 'pago'
  | 'falhou'
  | 'reembolsado'
  | 'parcialmente_reembolsado'
  | 'cancelado'

export interface Profile {
  id: string
  role: UserRole
  full_name: string
  email: string
  phone: string | null
  avatar_url: string | null
  city: string | null
  state: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ProviderProfile {
  user_id: string
  business_name: string | null
  headline: string
  about: string
  neighborhood: string | null
  city: string | null
  state: string | null
  latitude: number | null
  longitude: number | null
  service_radius_km: number | null
  capacity: number
  response_time_minutes: number | null
  verification_status: VerificationStatus
  is_verified: boolean
  is_available: boolean
  accepts_cats: boolean
  accepts_dogs: boolean
  administers_medication: boolean
  rating_average: number
  rating_count: number
  completed_bookings: number
  created_at: string
  updated_at: string
}

export interface ProviderService {
  id: string
  provider_id: string
  category: ServiceCategory
  title: string
  description: string
  price_cents: number
  price_unit: PriceUnit
  duration_minutes: number | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Pet {
  id: string
  owner_id: string
  name: string
  species: PetSpecies
  breed: string | null
  sex: 'macho' | 'femea' | 'nao_informado'
  birth_date: string | null
  weight_kg: number | null
  photo_url: string | null
  notes: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Booking {
  id: string
  tutor_id: string
  provider_id: string
  service_id: string
  category: ServiceCategory
  start_at: string
  end_at: string
  status: BookingStatus
  subtotal_cents: number
  platform_fee_cents: number
  discount_cents: number
  total_cents: number
  currency: string
  tutor_notes: string
  provider_response_note: string | null
  requested_at: string
  responded_at: string | null
  cancelled_at: string | null
  cancelled_by: string | null
  cancellation_reason: string | null
  completed_at: string | null
  created_at: string
  updated_at: string
}

export interface Payment {
  id: string
  booking_id: string
  payer_id: string
  provider_id: string
  method: PaymentMethod
  status: PaymentStatus
  amount_cents: number
  platform_fee_cents: number
  provider_amount_cents: number
  refunded_cents: number
  currency: string
  gateway: string | null
  gateway_payment_id: string | null
  paid_at: string | null
  refunded_at: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface CreateBookingParams {
  p_service_id: string
  p_start_at: string
  p_end_at: string
  p_pet_ids: string[]
  p_notes?: string
  p_platform_fee_percent?: number
}
