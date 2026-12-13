-- CuidaPet - funções, triggers e views

-- ---------------------------------------------------------------------------
-- Helpers de autorização
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and is_active
  );
$$;

create or replace function public.is_booking_participant(p_booking_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.bookings
    where id = p_booking_id
      and auth.uid() in (tutor_id, provider_id)
  );
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_booking_participant(uuid) from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.is_booking_participant(uuid) to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger provider_profiles_set_updated_at
before update on public.provider_profiles
for each row execute function public.set_updated_at();

create trigger provider_services_set_updated_at
before update on public.provider_services
for each row execute function public.set_updated_at();

create trigger provider_availability_set_updated_at
before update on public.provider_availability
for each row execute function public.set_updated_at();

create trigger provider_verifications_set_updated_at
before update on public.provider_verifications
for each row execute function public.set_updated_at();

create trigger pets_set_updated_at
before update on public.pets
for each row execute function public.set_updated_at();

create trigger pet_care_profiles_set_updated_at
before update on public.pet_care_profiles
for each row execute function public.set_updated_at();

create trigger bookings_set_updated_at
before update on public.bookings
for each row execute function public.set_updated_at();

create trigger payments_set_updated_at
before update on public.payments
for each row execute function public.set_updated_at();

create trigger diary_entries_set_updated_at
before update on public.diary_entries
for each row execute function public.set_updated_at();

create trigger reviews_set_updated_at
before update on public.reviews
for each row execute function public.set_updated_at();

create trigger support_tickets_set_updated_at
before update on public.support_tickets
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Criação automática do perfil após cadastro no Supabase Auth
-- No cadastro, envie metadata: { full_name, role: 'tutor' | 'prestador', phone }
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
begin
  v_role := case
    when new.raw_user_meta_data ->> 'role' = 'prestador' then 'prestador'::public.user_role
    else 'tutor'::public.user_role
  end;

  insert into public.profiles (id, role, full_name, email, phone)
  values (
    new.id,
    v_role,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'phone'), '')
  )
  on conflict (id) do nothing;

  if v_role = 'prestador' then
    insert into public.provider_profiles (user_id)
    values (new.id)
    on conflict (user_id) do nothing;
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Validações de reserva
-- ---------------------------------------------------------------------------

create or replace function public.validate_booking_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_service_provider uuid;
  v_service_category public.service_category;
begin
  select provider_id, category
    into v_service_provider, v_service_category
  from public.provider_services
  where id = new.service_id
    and is_active;

  if not found then
    raise exception 'Serviço inexistente ou inativo';
  end if;

  if v_service_provider <> new.provider_id or v_service_category <> new.category then
    raise exception 'O serviço não pertence ao prestador/categoria informados';
  end if;

  if not exists (
    select 1 from public.profiles
    where id = new.tutor_id and role = 'tutor' and is_active
  ) then
    raise exception 'Tutor inválido ou inativo';
  end if;

  if not exists (
    select 1
    from public.provider_profiles pp
    join public.profiles p on p.id = pp.user_id
    where pp.user_id = new.provider_id
      and p.role = 'prestador'
      and p.is_active
  ) then
    raise exception 'Prestador inválido ou inativo';
  end if;

  return new;
end;
$$;

create trigger bookings_validate_insert
before insert on public.bookings
for each row execute function public.validate_booking_insert();

create or replace function public.validate_booking_pet()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.bookings b
    join public.pets p on p.id = new.pet_id
    where b.id = new.booking_id
      and p.owner_id = b.tutor_id
      and p.is_active
  ) then
    raise exception 'O pet não pertence ao tutor da reserva ou está inativo';
  end if;

  return new;
end;
$$;

create trigger booking_pets_validate
before insert or update on public.booking_pets
for each row execute function public.validate_booking_pet();

create or replace function public.enforce_booking_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- service_role / processos internos não têm auth.uid()
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;

  if new.tutor_id <> old.tutor_id
     or new.provider_id <> old.provider_id
     or new.service_id <> old.service_id
     or new.category <> old.category
     or new.start_at <> old.start_at
     or new.end_at <> old.end_at
     or new.subtotal_cents <> old.subtotal_cents
     or new.platform_fee_cents <> old.platform_fee_cents
     or new.discount_cents <> old.discount_cents
     or new.total_cents <> old.total_cents then
    raise exception 'Participantes, datas e valores da reserva não podem ser alterados diretamente';
  end if;

  if auth.uid() = old.provider_id then
    if not (
      (old.status = 'pendente' and new.status in ('confirmada', 'recusada', 'cancelada'))
      or (old.status = 'confirmada' and new.status in ('em_andamento', 'cancelada', 'concluida'))
      or (old.status = 'em_andamento' and new.status in ('concluida', 'cancelada'))
      or new.status = old.status
    ) then
      raise exception 'Transição de status não permitida para o prestador';
    end if;
  elsif auth.uid() = old.tutor_id then
    if not (
      (old.status in ('pendente', 'confirmada') and new.status = 'cancelada')
      or new.status = old.status
    ) then
      raise exception 'Transição de status não permitida para o tutor';
    end if;
  else
    raise exception 'Usuário não participa desta reserva';
  end if;

  if new.status <> old.status then
    if new.status in ('confirmada', 'recusada') then
      new.responded_at = coalesce(new.responded_at, now());
    end if;
    if new.status = 'cancelada' then
      new.cancelled_at = coalesce(new.cancelled_at, now());
      new.cancelled_by = coalesce(new.cancelled_by, auth.uid());
    end if;
    if new.status = 'concluida' then
      new.completed_at = coalesce(new.completed_at, now());
    end if;
  end if;

  return new;
end;
$$;

create trigger bookings_enforce_update
before update on public.bookings
for each row execute function public.enforce_booking_update();

-- ---------------------------------------------------------------------------
-- Conversa, histórico e notificações automáticas
-- ---------------------------------------------------------------------------

create or replace function public.after_booking_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.conversations (booking_id, tutor_id, provider_id)
  values (new.id, new.tutor_id, new.provider_id)
  on conflict (booking_id) do nothing;

  insert into public.booking_status_history (booking_id, old_status, new_status, changed_by)
  values (new.id, null, new.status, auth.uid());

  insert into public.notifications (user_id, type, title, body, data)
  values (
    new.provider_id,
    'booking_requested',
    'Nova solicitação de reserva',
    'Você recebeu uma nova solicitação no CuidaPet.',
    jsonb_build_object('booking_id', new.id)
  );

  return new;
end;
$$;

create trigger bookings_after_created
after insert on public.bookings
for each row execute function public.after_booking_created();

create or replace function public.after_booking_status_changed()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recipient uuid;
begin
  if new.status = old.status then
    return new;
  end if;

  insert into public.booking_status_history (booking_id, old_status, new_status, changed_by)
  values (new.id, old.status, new.status, auth.uid());

  v_recipient := case when auth.uid() = new.tutor_id then new.provider_id else new.tutor_id end;

  insert into public.notifications (user_id, type, title, body, data)
  values (
    v_recipient,
    'booking_status_changed',
    'Atualização da reserva',
    'O status da reserva mudou para ' || new.status || '.',
    jsonb_build_object('booking_id', new.id, 'status', new.status)
  );

  if new.status = 'concluida' and old.status <> 'concluida' then
    update public.provider_profiles
    set completed_bookings = completed_bookings + 1
    where user_id = new.provider_id;
  elsif old.status = 'concluida' and new.status <> 'concluida' then
    update public.provider_profiles
    set completed_bookings = greatest(completed_bookings - 1, 0)
    where user_id = new.provider_id;
  end if;

  return new;
end;
$$;

create trigger bookings_after_status_changed
after update of status on public.bookings
for each row execute function public.after_booking_status_changed();

create or replace function public.after_message_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_conversation public.conversations%rowtype;
  v_recipient uuid;
begin
  select * into v_conversation
  from public.conversations
  where id = new.conversation_id;

  update public.conversations
  set last_message_at = new.created_at
  where id = new.conversation_id;

  v_recipient := case
    when new.sender_id = v_conversation.tutor_id then v_conversation.provider_id
    else v_conversation.tutor_id
  end;

  insert into public.notifications (user_id, type, title, body, data)
  values (
    v_recipient,
    'message_received',
    'Nova mensagem',
    left(coalesce(nullif(new.body, ''), 'Você recebeu um anexo.'), 160),
    jsonb_build_object('booking_id', v_conversation.booking_id, 'conversation_id', v_conversation.id)
  );

  return new;
end;
$$;

create trigger messages_after_created
after insert on public.messages
for each row execute function public.after_message_created();

create or replace function public.after_diary_entry_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tutor_id uuid;
begin
  select tutor_id into v_tutor_id
  from public.bookings
  where id = new.booking_id;

  if v_tutor_id is not null and v_tutor_id <> new.author_id then
    insert into public.notifications (user_id, type, title, body, data)
    values (
      v_tutor_id,
      'diary_entry_created',
      'Novo registro no diário',
      left(new.body, 160),
      jsonb_build_object('booking_id', new.booking_id, 'diary_entry_id', new.id)
    );
  end if;

  return new;
end;
$$;

create trigger diary_entries_after_created
after insert on public.diary_entries
for each row execute function public.after_diary_entry_created();

-- ---------------------------------------------------------------------------
-- Avaliações e nota média do prestador
-- ---------------------------------------------------------------------------

create or replace function public.validate_review()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.bookings
    where id = new.booking_id
      and tutor_id = new.tutor_id
      and provider_id = new.provider_id
      and status = 'concluida'
  ) then
    raise exception 'Só é possível avaliar uma reserva concluída do próprio tutor';
  end if;

  return new;
end;
$$;

create trigger reviews_validate
before insert or update on public.reviews
for each row execute function public.validate_review();

create or replace function public.refresh_provider_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_provider_id uuid := coalesce(new.provider_id, old.provider_id);
begin
  update public.provider_profiles pp
  set
    rating_count = coalesce(stats.total, 0),
    rating_average = coalesce(stats.average, 0)
  from (
    select count(*)::integer as total, round(avg(rating)::numeric, 2) as average
    from public.reviews
    where provider_id = v_provider_id
      and is_public
  ) stats
  where pp.user_id = v_provider_id;

  return coalesce(new, old);
end;
$$;

create trigger reviews_refresh_rating
after insert or update or delete on public.reviews
for each row execute function public.refresh_provider_rating();

-- ---------------------------------------------------------------------------
-- Disponibilidade e criação transacional de reserva
-- ---------------------------------------------------------------------------

create or replace function public.is_provider_available(
  p_provider_id uuid,
  p_start_at timestamptz,
  p_end_at timestamptz
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_capacity integer;
  v_overlapping integer;
begin
  if p_end_at <= p_start_at then
    return false;
  end if;

  select capacity into v_capacity
  from public.provider_profiles
  where user_id = p_provider_id
    and is_available
    and is_verified;

  if not found then
    return false;
  end if;

  if exists (
    select 1
    from public.provider_blocked_dates
    where provider_id = p_provider_id
      and daterange(start_date, end_date, '[]') && daterange(p_start_at::date, p_end_at::date, '[]')
  ) then
    return false;
  end if;

  select count(*) into v_overlapping
  from public.bookings
  where provider_id = p_provider_id
    and status in ('confirmada', 'em_andamento')
    and tstzrange(start_at, end_at, '[)') && tstzrange(p_start_at, p_end_at, '[)');

  return v_overlapping < v_capacity;
end;
$$;

revoke all on function public.is_provider_available(uuid, timestamptz, timestamptz) from public;
grant execute on function public.is_provider_available(uuid, timestamptz, timestamptz)
  to anon, authenticated, service_role;

create or replace function public.create_booking(
  p_service_id uuid,
  p_start_at timestamptz,
  p_end_at timestamptz,
  p_pet_ids uuid[],
  p_notes text default '',
  p_platform_fee_percent numeric default 10
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tutor_id uuid := auth.uid();
  v_service public.provider_services%rowtype;
  v_units integer;
  v_subtotal integer;
  v_fee integer;
  v_booking_id uuid;
begin
  if v_tutor_id is null then
    raise exception 'Usuário não autenticado';
  end if;

  if p_pet_ids is null or cardinality(p_pet_ids) = 0 then
    raise exception 'Informe pelo menos um pet';
  end if;

  if p_platform_fee_percent < 0 or p_platform_fee_percent > 100 then
    raise exception 'Percentual de taxa inválido';
  end if;

  select * into v_service
  from public.provider_services
  where id = p_service_id
    and is_active;

  if not found then
    raise exception 'Serviço inexistente ou inativo';
  end if;

  if not public.is_provider_available(v_service.provider_id, p_start_at, p_end_at) then
    raise exception 'Prestador indisponível no período solicitado';
  end if;

  if exists (
    select 1
    from unnest(p_pet_ids) as requested_pet_id
    left join public.pets p
      on p.id = requested_pet_id
     and p.owner_id = v_tutor_id
     and p.is_active
    where p.id is null
  ) then
    raise exception 'Um ou mais pets não pertencem ao tutor ou estão inativos';
  end if;

  v_units := case v_service.price_unit
    when 'hora' then greatest(1, ceil(extract(epoch from (p_end_at - p_start_at)) / 3600)::integer)
    when 'visita' then 1
    else greatest(1, ceil(extract(epoch from (p_end_at - p_start_at)) / 86400)::integer)
  end;

  v_subtotal := v_service.price_cents * v_units;
  v_fee := round(v_subtotal * p_platform_fee_percent / 100)::integer;

  insert into public.bookings (
    tutor_id,
    provider_id,
    service_id,
    category,
    start_at,
    end_at,
    subtotal_cents,
    platform_fee_cents,
    discount_cents,
    total_cents,
    tutor_notes
  ) values (
    v_tutor_id,
    v_service.provider_id,
    v_service.id,
    v_service.category,
    p_start_at,
    p_end_at,
    v_subtotal,
    v_fee,
    0,
    v_subtotal + v_fee,
    coalesce(p_notes, '')
  )
  returning id into v_booking_id;

  insert into public.booking_pets (booking_id, pet_id)
  select v_booking_id, distinct_pet_id
  from (select distinct unnest(p_pet_ids) as distinct_pet_id) pets;

  return v_booking_id;
end;
$$;

revoke all on function public.create_booking(uuid, timestamptz, timestamptz, uuid[], text, numeric) from public;
grant execute on function public.create_booking(uuid, timestamptz, timestamptz, uuid[], text, numeric)
  to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Views públicas / de leitura
-- A view de catálogo expõe somente campos seguros de prestadores verificados.
-- ---------------------------------------------------------------------------

create or replace view public.public_provider_catalog as
select
  pp.user_id as provider_id,
  coalesce(nullif(pp.business_name, ''), p.full_name) as display_name,
  pp.headline,
  pp.about,
  pp.neighborhood,
  pp.city,
  pp.state,
  pp.latitude,
  pp.longitude,
  pp.service_radius_km,
  pp.capacity,
  pp.response_time_minutes,
  pp.is_verified,
  pp.accepts_cats,
  pp.accepts_dogs,
  pp.administers_medication,
  pp.rating_average,
  pp.rating_count,
  pp.completed_bookings,
  p.avatar_url,
  cover.public_url as cover_photo_url
from public.provider_profiles pp
join public.profiles p on p.id = pp.user_id
left join public.provider_photos cover
  on cover.provider_id = pp.user_id
 and cover.is_cover
where pp.is_available
  and pp.is_verified
  and p.is_active
  and p.role = 'prestador';

create or replace view public.public_provider_services as
select
  ps.id,
  ps.provider_id,
  ps.category,
  ps.title,
  ps.description,
  ps.price_cents,
  ps.price_unit,
  ps.duration_minutes
from public.provider_services ps
join public.provider_profiles pp on pp.user_id = ps.provider_id
where ps.is_active
  and pp.is_available
  and pp.is_verified;

grant select on public.public_provider_catalog to anon, authenticated, service_role;
grant select on public.public_provider_services to anon, authenticated, service_role;
