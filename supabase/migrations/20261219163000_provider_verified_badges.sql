create table if not exists public.provider_verified_accounts (
 user_id uuid primary key references auth.users(id) on delete cascade,
 verified_at timestamptz not null default now()
);
alter table public.provider_verified_accounts enable row level security;
drop policy if exists "Public can view provider verification badges" on public.provider_verified_accounts;
create policy "Public can view provider verification badges" on public.provider_verified_accounts for select to anon,authenticated using (true);
drop policy if exists "Admins manage provider verification badges" on public.provider_verified_accounts;
create policy "Admins manage provider verification badges" on public.provider_verified_accounts for all to authenticated using (public.mea_is_admin()) with check (public.mea_is_admin());
