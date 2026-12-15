-- MEA GRAM private media library. Apply through the reviewed Supabase migration workflow.
-- Files are private by default; users can access only objects in their own UUID folder.
create table if not exists public.social_media_assets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  object_path text not null unique,
  original_name text not null,
  mime_type text not null,
  byte_size bigint not null check (byte_size > 0 and byte_size <= 104857600),
  asset_kind text not null check (asset_kind in ('image','video')),
  created_at timestamptz not null default now()
);

alter table public.social_media_assets enable row level security;

drop policy if exists "Owners can read their social media assets" on public.social_media_assets;
create policy "Owners can read their social media assets"
  on public.social_media_assets for select to authenticated
  using (owner_id = auth.uid());

drop policy if exists "Owners can add their social media assets" on public.social_media_assets;
create policy "Owners can add their social media assets"
  on public.social_media_assets for insert to authenticated
  with check (owner_id = auth.uid());

drop policy if exists "Owners can delete their social media assets" on public.social_media_assets;
create policy "Owners can delete their social media assets"
  on public.social_media_assets for delete to authenticated
  using (owner_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'social-media-library',
  'social-media-library',
  false,
  104857600,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 104857600,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users read own MEA GRAM media" on storage.objects;
create policy "Users read own MEA GRAM media"
  on storage.objects for select to authenticated
  using (bucket_id = 'social-media-library' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users upload own MEA GRAM media" on storage.objects;
create policy "Users upload own MEA GRAM media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'social-media-library' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users delete own MEA GRAM media" on storage.objects;
create policy "Users delete own MEA GRAM media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'social-media-library' and (storage.foldername(name))[1] = auth.uid()::text);
