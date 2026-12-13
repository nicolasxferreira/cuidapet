-- Exemplos de consultas do CuidaPet

-- 1. Catálogo público de prestadores em Fortaleza
select *
from public.public_provider_catalog
where city = 'Fortaleza'
order by rating_average desc, rating_count desc;

-- 2. Serviços de hospedagem ordenados por preço
select *
from public.public_provider_services
where category = 'hospedagem'
order by price_cents asc;

-- 3. Verificar disponibilidade de um prestador
select public.is_provider_available(
  '00000000-0000-0000-0000-000000000000'::uuid,
  '2026-12-20T08:00:00-03:00'::timestamptz,
  '2026-12-22T18:00:00-03:00'::timestamptz
);

-- 4. Reservas do tutor autenticado (RLS limita aos dados dele)
select
  b.id,
  b.category,
  b.start_at,
  b.end_at,
  b.status,
  b.total_cents,
  pp.business_name,
  p.full_name as provider_name
from public.bookings b
join public.provider_profiles pp on pp.user_id = b.provider_id
join public.profiles p on p.id = b.provider_id
order by b.start_at desc;

-- 5. Diário de uma reserva
select d.occurred_at, d.category, d.body, d.mood, d.duration_minutes
from public.diary_entries d
where d.booking_id = '00000000-0000-0000-0000-000000000000'::uuid
order by d.occurred_at asc;

-- 6. Notificações não lidas do usuário autenticado
select id, type, title, body, data, created_at
from public.notifications
where read_at is null
order by created_at desc;
