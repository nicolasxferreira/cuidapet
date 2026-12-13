-- CuidaPet - buckets do Supabase Storage
-- Convenção de caminho: {user_id}/{arquivo}
-- Documentos de verificação e mídia do diário são privados.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('provider-photos', 'provider-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('pet-photos', 'pet-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('diary-media', 'diary-media', false, 52428800, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime']),
  ('verification-documents', 'verification-documents', false, 20971520, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Leitura pública dos buckets públicos
create policy cuidapet_public_storage_read
on storage.objects for select to anon, authenticated
using (bucket_id in ('avatars', 'provider-photos', 'pet-photos'));

-- Cada usuário gerencia arquivos dentro da própria pasta
create policy cuidapet_storage_insert_own_folder
on storage.objects for insert to authenticated
with check (
  bucket_id in ('avatars', 'provider-photos', 'pet-photos', 'diary-media', 'verification-documents')
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy cuidapet_storage_update_own_folder
on storage.objects for update to authenticated
using (
  bucket_id in ('avatars', 'provider-photos', 'pet-photos', 'diary-media', 'verification-documents')
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id in ('avatars', 'provider-photos', 'pet-photos', 'diary-media', 'verification-documents')
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy cuidapet_storage_delete_own_folder
on storage.objects for delete to authenticated
using (
  bucket_id in ('avatars', 'provider-photos', 'pet-photos', 'diary-media', 'verification-documents')
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Leitura privada: dono da pasta ou admin.
-- Para o tutor ver mídia do diário enviada pelo prestador, gere signed URL
-- no backend após confirmar que ele participa da reserva.
create policy cuidapet_private_storage_read_own_or_admin
on storage.objects for select to authenticated
using (
  bucket_id in ('diary-media', 'verification-documents')
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
  )
);
