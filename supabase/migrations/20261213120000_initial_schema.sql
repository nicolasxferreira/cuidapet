-- CuidaPet - estrutura inicial do banco de dados
-- Banco: PostgreSQL / Supabase
-- Observação: esta migration pressupõe o schema auth do Supabase.

create extension if not exists pgcrypto;
create extension if not exists citext;

-- ---------------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------------

create type public.user_role as enum ('tutor', 'prestador', 'admin');
create type public.verification_status as enum ('pendente', 'em_analise', 'aprovado', 'recusado');
create type public.service_category as enum ('hospedagem', 'creche', 'cuidador', 'petsitter');
create type public.price_unit as enum ('dia', 'noite', 'hora', 'visita');
create type public.pet_species as enum ('cao', 'gato', 'outro');
create type public.pet_sex as enum ('macho', 'femea', 'nao_informado');
create type public.booking_status as enum (
  'pendente',
  'confirmada',
  'em_andamento',
  'recusada',
  'cancelada',
  'concluida'
);
create type public.payment_method as enum ('pix', 'cartao', 'boleto');
create type public.payment_status as enum (
  'pendente',
  'pago',
  'falhou',
  'reembolsado',
  'parcialmente_reembolsado',
  'cancelado'
);
create type public.diary_category as enum (
  'passeio',
  'alimentacao',
  'hidratacao',
  'medicacao',
  'brincadeira',
  'descanso',
  'higiene',
  'comportamento',
  'checkin',
  'checkout',
  'outro'
);
create type public.pet_mood as enum ('alegre', 'calmo', 'agitado', 'ansioso', 'nao_informado');
create type public.media_type as enum ('foto', 'video');
create type public.ticket_status as enum ('aberto', 'em_atendimento', 'aguardando_usuario', 'resolvido', 'fechado');
create type public.ticket_priority as enum ('baixa', 'normal', 'alta', 'urgente');

-- ---------------------------------------------------------------------------
-- Usuários e prestadores
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'tutor',
  full_name text not null check (char_length(trim(full_name)) >= 3),
  email citext not null unique,
  phone text,
  avatar_url text,
  city text,
  state char(2),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.provider_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  business_name text,
  headline text not null default '',
  about text not null default '',
  neighborhood text,
  city text,
  state char(2),
  latitude numeric(10, 7) check (latitude between -90 and 90),
  longitude numeric(10, 7) check (longitude between -180 and 180),
  service_radius_km numeric(6, 2) check (service_radius_km is null or service_radius_km > 0),
  capacity integer not null default 1 check (capacity > 0),
  response_time_minutes integer check (response_time_minutes is null or response_time_minutes >= 0),
  verification_status public.verification_status not null default 'pendente',
  is_verified boolean not null default false,
  is_available boolean not null default false,
  accepts_cats boolean not null default false,
  accepts_dogs boolean not null default true,
  administers_medication boolean not null default false,
  rating_average numeric(3, 2) not null default 0 check (rating_average between 0 and 5),
  rating_count integer not null default 0 check (rating_count >= 0),
  completed_bookings integer not null default 0 check (completed_bookings >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.provider_services (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.provider_profiles (user_id) on delete cascade,
  category public.service_category not null,
  title text not null check (char_length(trim(title)) >= 3),
  description text not null default '',
  price_cents integer not null check (price_cents >= 0),
  price_unit public.price_unit not null default 'dia',
  duration_minutes integer check (duration_minutes is null or duration_minutes > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider_id, category, title)
);

create table public.provider_availability (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.provider_profiles (user_id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6), -- 0 = domingo
  start_time time not null,
  end_time time not null,
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_time > start_time),
  unique (provider_id, weekday, start_time, end_time)
);

create table public.provider_blocked_dates (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.provider_profiles (user_id) on delete cascade,
  start_date date not null,
  end_date date not null,
  reason text,
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create table public.provider_photos (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.provider_profiles (user_id) on delete cascade,
  storage_path text not null,
  public_url text,
  alt_text text,
  sort_order integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index provider_photos_one_cover_idx
  on public.provider_photos (provider_id)
  where is_cover;

create table public.provider_verifications (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.provider_profiles (user_id) on delete cascade,
  document_type text not null,
  storage_path text not null,
  status public.verification_status not null default 'pendente',
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Pets
-- ---------------------------------------------------------------------------

create table public.pets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(trim(name)) >= 1),
  species public.pet_species not null default 'cao',
  breed text,
  sex public.pet_sex not null default 'nao_informado',
  birth_date date check (birth_date is null or birth_date <= current_date),
  weight_kg numeric(6, 2) check (weight_kg is null or weight_kg > 0),
  photo_url text,
  notes text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.pet_care_profiles (
  pet_id uuid primary key references public.pets (id) on delete cascade,
  feeding_instructions text not null default '',
  medication_instructions text not null default '',
  allergies text not null default '',
  behavior_notes text not null default '',
  veterinarian_name text,
  veterinarian_phone text,
  emergency_contact_name text,
  emergency_contact_phone text,
  is_vaccinated boolean,
  is_neutered boolean,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Reservas e pagamentos
-- Valores monetários são gravados em centavos para evitar erro de arredondamento.
-- ---------------------------------------------------------------------------

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.profiles (id) on delete restrict,
  provider_id uuid not null references public.provider_profiles (user_id) on delete restrict,
  service_id uuid not null references public.provider_services (id) on delete restrict,
  category public.service_category not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  status public.booking_status not null default 'pendente',
  subtotal_cents integer not null check (subtotal_cents >= 0),
  platform_fee_cents integer not null default 0 check (platform_fee_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  currency char(3) not null default 'BRL',
  tutor_notes text not null default '',
  provider_response_note text,
  requested_at timestamptz not null default now(),
  responded_at timestamptz,
  cancelled_at timestamptz,
  cancelled_by uuid references public.profiles (id) on delete set null,
  cancellation_reason text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_at > start_at),
  check (tutor_id <> provider_id),
  check (total_cents = subtotal_cents + platform_fee_cents - discount_cents)
);

create table public.booking_pets (
  booking_id uuid not null references public.bookings (id) on delete cascade,
  pet_id uuid not null references public.pets (id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (booking_id, pet_id)
);

create table public.booking_status_history (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  old_status public.booking_status,
  new_status public.booking_status not null,
  changed_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete restrict,
  payer_id uuid not null references public.profiles (id) on delete restrict,
  provider_id uuid not null references public.provider_profiles (user_id) on delete restrict,
  method public.payment_method not null,
  status public.payment_status not null default 'pendente',
  amount_cents integer not null check (amount_cents >= 0),
  platform_fee_cents integer not null default 0 check (platform_fee_cents >= 0),
  provider_amount_cents integer not null default 0 check (provider_amount_cents >= 0),
  refunded_cents integer not null default 0 check (refunded_cents >= 0),
  currency char(3) not null default 'BRL',
  gateway text,
  gateway_payment_id text,
  paid_at timestamptz,
  refunded_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (refunded_cents <= amount_cents)
);

create unique index payments_gateway_payment_id_idx
  on public.payments (gateway, gateway_payment_id)
  where gateway is not null and gateway_payment_id is not null;

-- ---------------------------------------------------------------------------
-- Mensagens, diário, avaliações e favoritos
-- ---------------------------------------------------------------------------

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  tutor_id uuid not null references public.profiles (id) on delete restrict,
  provider_id uuid not null references public.provider_profiles (user_id) on delete restrict,
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  check (tutor_id <> provider_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete restrict,
  body text not null default '',
  attachment_path text,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  check (char_length(trim(body)) > 0 or attachment_path is not null)
);

create table public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete restrict,
  category public.diary_category not null,
  body text not null check (char_length(trim(body)) > 0),
  mood public.pet_mood not null default 'nao_informado',
  duration_minutes integer check (duration_minutes is null or duration_minutes >= 0),
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.diary_media (
  id uuid primary key default gen_random_uuid(),
  diary_entry_id uuid not null references public.diary_entries (id) on delete cascade,
  storage_path text not null,
  public_url text,
  media_type public.media_type not null default 'foto',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  tutor_id uuid not null references public.profiles (id) on delete restrict,
  provider_id uuid not null references public.provider_profiles (user_id) on delete restrict,
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '',
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (tutor_id <> provider_id)
);

create table public.favorites (
  tutor_id uuid not null references public.profiles (id) on delete cascade,
  provider_id uuid not null references public.provider_profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (tutor_id, provider_id),
  check (tutor_id <> provider_id)
);

-- ---------------------------------------------------------------------------
-- Notificações e suporte
-- ---------------------------------------------------------------------------

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  title text not null,
  body text not null default '',
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  booking_id uuid references public.bookings (id) on delete set null,
  subject text not null check (char_length(trim(subject)) >= 3),
  message text not null check (char_length(trim(message)) > 0),
  status public.ticket_status not null default 'aberto',
  priority public.ticket_priority not null default 'normal',
  assigned_to uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.support_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete restrict,
  body text not null check (char_length(trim(body)) > 0),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Índices de consulta
-- ---------------------------------------------------------------------------

create index profiles_role_idx on public.profiles (role) where is_active;
create index provider_profiles_search_idx
  on public.provider_profiles (city, neighborhood, rating_average desc)
  where is_available and is_verified;
create index provider_services_provider_idx
  on public.provider_services (provider_id, category)
  where is_active;
create index provider_availability_provider_idx
  on public.provider_availability (provider_id, weekday)
  where is_available;
create index provider_blocked_dates_provider_idx
  on public.provider_blocked_dates (provider_id, start_date, end_date);
create index pets_owner_idx on public.pets (owner_id) where is_active;
create index bookings_tutor_idx on public.bookings (tutor_id, start_at desc);
create index bookings_provider_idx on public.bookings (provider_id, start_at desc);
create index bookings_status_idx on public.bookings (status, start_at);
create index booking_pets_pet_idx on public.booking_pets (pet_id);
create index payments_booking_idx on public.payments (booking_id, created_at desc);
create index messages_conversation_idx on public.messages (conversation_id, created_at);
create index diary_entries_booking_idx on public.diary_entries (booking_id, occurred_at desc);
create index reviews_provider_idx on public.reviews (provider_id, created_at desc) where is_public;
create index notifications_user_unread_idx
  on public.notifications (user_id, created_at desc)
  where read_at is null;
create index support_tickets_user_idx on public.support_tickets (user_id, created_at desc);
create index support_tickets_status_idx on public.support_tickets (status, priority, created_at);
