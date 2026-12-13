-- CuidaPet - Row Level Security (RLS)
-- Regra geral: tutor e prestador só acessam os próprios dados e os dados das
-- reservas das quais participam. Visitantes só veem prestadores verificados.

-- Impede o usuário comum de virar admin ou se autoverificar.
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if pg_trigger_depth() = 1 and auth.uid() is not null and not public.is_admin() then
    if new.role <> old.role or new.is_active <> old.is_active then
      raise exception 'Cargo e ativação da conta só podem ser alterados pela administração';
    end if;
  end if;
  return new;
end;
$$;

create trigger profiles_protect_fields
before update on public.profiles
for each row execute function public.protect_profile_fields();

create or replace function public.protect_provider_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- pg_trigger_depth() > 1 indica atualização interna (nota/contadores via trigger)
  if pg_trigger_depth() = 1 and auth.uid() is not null and not public.is_admin() then
    if new.verification_status <> old.verification_status
       or new.is_verified <> old.is_verified
       or new.rating_average <> old.rating_average
       or new.rating_count <> old.rating_count
       or new.completed_bookings <> old.completed_bookings then
      raise exception 'Verificação, nota e contadores só podem ser alterados pelo sistema/administração';
    end if;
  end if;
  return new;
end;
$$;

create trigger provider_profiles_protect_fields
before update on public.provider_profiles
for each row execute function public.protect_provider_fields();

alter table public.profiles enable row level security;
alter table public.provider_profiles enable row level security;
alter table public.provider_services enable row level security;
alter table public.provider_availability enable row level security;
alter table public.provider_blocked_dates enable row level security;
alter table public.provider_photos enable row level security;
alter table public.provider_verifications enable row level security;
alter table public.pets enable row level security;
alter table public.pet_care_profiles enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_pets enable row level security;
alter table public.booking_status_history enable row level security;
alter table public.payments enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.diary_entries enable row level security;
alter table public.diary_media enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;
alter table public.notifications enable row level security;
alter table public.support_tickets enable row level security;
alter table public.support_messages enable row level security;

grant select on public.provider_profiles, public.provider_services,
  public.provider_availability, public.provider_blocked_dates,
  public.provider_photos, public.reviews
  to anon;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;

-- Perfis ---------------------------------------------------------------------
create policy profiles_select_own_or_admin
on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());

create policy profiles_update_own_or_admin
on public.profiles for update to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

create policy profiles_admin_insert_delete
on public.profiles for insert to authenticated
with check (public.is_admin());

create policy profiles_admin_delete
on public.profiles for delete to authenticated
using (public.is_admin());

-- Prestadores ----------------------------------------------------------------
create policy provider_profiles_public_select
on public.provider_profiles for select to anon, authenticated
using (
  (is_available and is_verified)
  or user_id = auth.uid()
  or public.is_admin()
);

create policy provider_profiles_insert_own_or_admin
on public.provider_profiles for insert to authenticated
with check (user_id = auth.uid() or public.is_admin());

create policy provider_profiles_update_own_or_admin
on public.provider_profiles for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

create policy provider_profiles_delete_admin
on public.provider_profiles for delete to authenticated
using (public.is_admin());

create policy provider_services_public_select
on public.provider_services for select to anon, authenticated
using (
  provider_id = auth.uid()
  or public.is_admin()
  or (
    is_active
    and exists (
      select 1 from public.provider_profiles pp
      where pp.user_id = provider_services.provider_id
        and pp.is_available
        and pp.is_verified
    )
  )
);

create policy provider_services_manage_own_or_admin
on public.provider_services for all to authenticated
using (provider_id = auth.uid() or public.is_admin())
with check (provider_id = auth.uid() or public.is_admin());

create policy provider_availability_public_select
on public.provider_availability for select to anon, authenticated
using (
  provider_id = auth.uid()
  or public.is_admin()
  or exists (
    select 1 from public.provider_profiles pp
    where pp.user_id = provider_availability.provider_id
      and pp.is_available
      and pp.is_verified
  )
);

create policy provider_availability_manage_own_or_admin
on public.provider_availability for all to authenticated
using (provider_id = auth.uid() or public.is_admin())
with check (provider_id = auth.uid() or public.is_admin());

create policy provider_blocked_dates_public_select
on public.provider_blocked_dates for select to anon, authenticated
using (
  provider_id = auth.uid()
  or public.is_admin()
  or exists (
    select 1 from public.provider_profiles pp
    where pp.user_id = provider_blocked_dates.provider_id
      and pp.is_available
      and pp.is_verified
  )
);

create policy provider_blocked_dates_manage_own_or_admin
on public.provider_blocked_dates for all to authenticated
using (provider_id = auth.uid() or public.is_admin())
with check (provider_id = auth.uid() or public.is_admin());

create policy provider_photos_public_select
on public.provider_photos for select to anon, authenticated
using (
  provider_id = auth.uid()
  or public.is_admin()
  or exists (
    select 1 from public.provider_profiles pp
    where pp.user_id = provider_photos.provider_id
      and pp.is_available
      and pp.is_verified
  )
);

create policy provider_photos_manage_own_or_admin
on public.provider_photos for all to authenticated
using (provider_id = auth.uid() or public.is_admin())
with check (provider_id = auth.uid() or public.is_admin());

create policy provider_verifications_own_or_admin
on public.provider_verifications for all to authenticated
using (provider_id = auth.uid() or public.is_admin())
with check (provider_id = auth.uid() or public.is_admin());

-- Pets -----------------------------------------------------------------------
create policy pets_select_owner_provider_or_admin
on public.pets for select to authenticated
using (
  owner_id = auth.uid()
  or public.is_admin()
  or exists (
    select 1
    from public.booking_pets bp
    join public.bookings b on b.id = bp.booking_id
    where bp.pet_id = pets.id
      and b.provider_id = auth.uid()
      and b.status in ('pendente', 'confirmada', 'em_andamento', 'concluida')
  )
);

create policy pets_manage_own_or_admin
on public.pets for all to authenticated
using (owner_id = auth.uid() or public.is_admin())
with check (owner_id = auth.uid() or public.is_admin());

create policy pet_care_select_owner_provider_or_admin
on public.pet_care_profiles for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.pets p
    where p.id = pet_care_profiles.pet_id
      and p.owner_id = auth.uid()
  )
  or exists (
    select 1
    from public.booking_pets bp
    join public.bookings b on b.id = bp.booking_id
    where bp.pet_id = pet_care_profiles.pet_id
      and b.provider_id = auth.uid()
      and b.status in ('pendente', 'confirmada', 'em_andamento', 'concluida')
  )
);

create policy pet_care_manage_owner_or_admin
on public.pet_care_profiles for all to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.pets p
    where p.id = pet_care_profiles.pet_id
      and p.owner_id = auth.uid()
  )
)
with check (
  public.is_admin()
  or exists (
    select 1 from public.pets p
    where p.id = pet_care_profiles.pet_id
      and p.owner_id = auth.uid()
  )
);

-- Reservas -------------------------------------------------------------------
create policy bookings_select_participant_or_admin
on public.bookings for select to authenticated
using (auth.uid() in (tutor_id, provider_id) or public.is_admin());

create policy bookings_insert_tutor_or_admin
on public.bookings for insert to authenticated
with check (tutor_id = auth.uid() or public.is_admin());

create policy bookings_update_participant_or_admin
on public.bookings for update to authenticated
using (auth.uid() in (tutor_id, provider_id) or public.is_admin())
with check (auth.uid() in (tutor_id, provider_id) or public.is_admin());

create policy bookings_delete_admin
on public.bookings for delete to authenticated
using (public.is_admin());

create policy booking_pets_select_participant_or_admin
on public.booking_pets for select to authenticated
using (public.is_booking_participant(booking_id) or public.is_admin());

create policy booking_pets_insert_tutor_or_admin
on public.booking_pets for insert to authenticated
with check (
  public.is_admin()
  or exists (
    select 1 from public.bookings b
    where b.id = booking_pets.booking_id
      and b.tutor_id = auth.uid()
  )
);

create policy booking_pets_delete_tutor_pending_or_admin
on public.booking_pets for delete to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.bookings b
    where b.id = booking_pets.booking_id
      and b.tutor_id = auth.uid()
      and b.status = 'pendente'
  )
);

create policy booking_history_select_participant_or_admin
on public.booking_status_history for select to authenticated
using (public.is_booking_participant(booking_id) or public.is_admin());

-- Pagamentos: leitura dos participantes; escrita só backend/admin -----------
create policy payments_select_participant_or_admin
on public.payments for select to authenticated
using (auth.uid() in (payer_id, provider_id) or public.is_admin());

create policy payments_write_admin
on public.payments for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Mensagens ------------------------------------------------------------------
create policy conversations_select_participant_or_admin
on public.conversations for select to authenticated
using (auth.uid() in (tutor_id, provider_id) or public.is_admin());

create policy messages_select_participant_or_admin
on public.messages for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and auth.uid() in (c.tutor_id, c.provider_id)
  )
);

create policy messages_insert_participant
on public.messages for insert to authenticated
with check (
  sender_id = auth.uid()
  and exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and auth.uid() in (c.tutor_id, c.provider_id)
  )
);

create policy messages_update_recipient_or_admin
on public.messages for update to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and auth.uid() in (c.tutor_id, c.provider_id)
      and messages.sender_id <> auth.uid()
  )
)
with check (
  public.is_admin()
  or exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and auth.uid() in (c.tutor_id, c.provider_id)
  )
);

-- Diário ---------------------------------------------------------------------
create policy diary_select_participant_or_admin
on public.diary_entries for select to authenticated
using (public.is_booking_participant(booking_id) or public.is_admin());

create policy diary_insert_provider
on public.diary_entries for insert to authenticated
with check (
  author_id = auth.uid()
  and exists (
    select 1 from public.bookings b
    where b.id = diary_entries.booking_id
      and b.provider_id = auth.uid()
      and b.status in ('confirmada', 'em_andamento', 'concluida')
  )
);

create policy diary_update_delete_author_or_admin
on public.diary_entries for update to authenticated
using (author_id = auth.uid() or public.is_admin())
with check (author_id = auth.uid() or public.is_admin());

create policy diary_delete_author_or_admin
on public.diary_entries for delete to authenticated
using (author_id = auth.uid() or public.is_admin());

create policy diary_media_select_participant_or_admin
on public.diary_media for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.diary_entries d
    where d.id = diary_media.diary_entry_id
      and public.is_booking_participant(d.booking_id)
  )
);

create policy diary_media_manage_author_or_admin
on public.diary_media for all to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.diary_entries d
    where d.id = diary_media.diary_entry_id
      and d.author_id = auth.uid()
  )
)
with check (
  public.is_admin()
  or exists (
    select 1 from public.diary_entries d
    where d.id = diary_media.diary_entry_id
      and d.author_id = auth.uid()
  )
);

-- Avaliações e favoritos -----------------------------------------------------
create policy reviews_public_select
on public.reviews for select to anon, authenticated
using (is_public or tutor_id = auth.uid() or provider_id = auth.uid() or public.is_admin());

create policy reviews_insert_tutor
on public.reviews for insert to authenticated
with check (tutor_id = auth.uid() or public.is_admin());

create policy reviews_update_tutor_or_admin
on public.reviews for update to authenticated
using (tutor_id = auth.uid() or public.is_admin())
with check (tutor_id = auth.uid() or public.is_admin());

create policy reviews_delete_admin
on public.reviews for delete to authenticated
using (public.is_admin());

create policy favorites_own_or_admin
on public.favorites for all to authenticated
using (tutor_id = auth.uid() or public.is_admin())
with check (tutor_id = auth.uid() or public.is_admin());

-- Notificações e suporte -----------------------------------------------------
create policy notifications_select_own_or_admin
on public.notifications for select to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy notifications_update_own_or_admin
on public.notifications for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

create policy notifications_insert_admin
on public.notifications for insert to authenticated
with check (public.is_admin());

create policy notifications_delete_own_or_admin
on public.notifications for delete to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy support_tickets_own_or_admin
on public.support_tickets for all to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

create policy support_messages_select_own_or_admin
on public.support_messages for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.support_tickets t
    where t.id = support_messages.ticket_id
      and t.user_id = auth.uid()
  )
);

create policy support_messages_insert_own_or_admin
on public.support_messages for insert to authenticated
with check (
  sender_id = auth.uid()
  and (
    public.is_admin()
    or exists (
      select 1 from public.support_tickets t
      where t.id = support_messages.ticket_id
        and t.user_id = auth.uid()
    )
  )
);
