create table if not exists public.provider_verification_applications (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 business_name text not null,
 registration_type text not null default 'Business / workshop',
 registration_reference text,
 contact_phone text not null,
 city text not null,
 website text,
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 review_note text,
 reviewed_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists provider_verification_user_idx on public.provider_verification_applications(user_id,created_at desc);
alter table public.provider_verification_applications enable row level security;
drop policy if exists "Users can view own provider verification" on public.provider_verification_applications;
create policy "Users can view own provider verification" on public.provider_verification_applications for select to authenticated using (user_id=auth.uid() or public.mea_is_admin());
drop policy if exists "Users can submit provider verification" on public.provider_verification_applications;
create policy "Users can submit provider verification" on public.provider_verification_applications for insert to authenticated with check (user_id=auth.uid() and status='pending');
drop policy if exists "Admins can review provider verification" on public.provider_verification_applications;
create policy "Admins can review provider verification" on public.provider_verification_applications for update to authenticated using (public.mea_is_admin()) with check (public.mea_is_admin());
