-- MEA BOKO Sponsors Mini App
-- Additive migration: does not modify Coffee Ethiopia or existing application tables.
-- No payment processing, investment contracts, or public contact-data exposure.

create table if not exists public.sponsor_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  organization_name text not null check (char_length(organization_name) between 2 and 160),
  organization_type text not null check (organization_type in ('company','nonprofit','community_group','individual','other')),
  website_url text,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sponsorship_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 180),
  category text not null check (category in ('agriculture','education','community','health','environment','other')),
  location text not null check (char_length(location) between 2 and 180),
  summary text not null check (char_length(summary) between 30 and 4000),
  support_types text[] not null default '{}',
  status text not null default 'pending_review' check (status in ('draft','pending_review','published','paused','completed','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sponsorship_interests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.sponsorship_projects(id) on delete cascade,
  sponsor_user_id uuid not null references auth.users(id) on delete cascade,
  support_type text not null check (support_type in ('equipment','training','mentorship','volunteers','in_kind','funding_discussion','other')),
  message text not null check (char_length(message) between 10 and 2000),
  status text not null default 'submitted' check (status in ('submitted','reviewing','accepted','declined','closed')),
  created_at timestamptz not null default now(),
  unique (project_id, sponsor_user_id)
);

create index if not exists sponsorship_projects_public_idx
  on public.sponsorship_projects (category, created_at desc)
  where status = 'published';
create index if not exists sponsorship_interests_project_idx
  on public.sponsorship_interests (project_id, created_at desc);

alter table public.sponsor_profiles enable row level security;
alter table public.sponsorship_projects enable row level security;
alter table public.sponsorship_interests enable row level security;

drop policy if exists "sponsor profile owner reads own" on public.sponsor_profiles;
create policy "sponsor profile owner reads own" on public.sponsor_profiles
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "sponsor profile owner creates own" on public.sponsor_profiles;
create policy "sponsor profile owner creates own" on public.sponsor_profiles
  for insert to authenticated with check (auth.uid() = user_id and verification_status = 'pending');
drop policy if exists "sponsor profile owner updates own pending" on public.sponsor_profiles;
create policy "sponsor profile owner updates own pending" on public.sponsor_profiles
  for update to authenticated using (auth.uid() = user_id and verification_status = 'pending')
  with check (auth.uid() = user_id and verification_status = 'pending');

drop policy if exists "published projects are readable" on public.sponsorship_projects;
create policy "published projects are readable" on public.sponsorship_projects
  for select to anon, authenticated using (status = 'published' or auth.uid() = owner_id);
drop policy if exists "owners create draft projects" on public.sponsorship_projects;
create policy "owners create draft projects" on public.sponsorship_projects
  for insert to authenticated with check (auth.uid() = owner_id and status in ('draft','pending_review'));
drop policy if exists "owners update own unapproved projects" on public.sponsorship_projects;
create policy "owners update own unapproved projects" on public.sponsorship_projects
  for update to authenticated using (auth.uid() = owner_id and status in ('draft','pending_review','paused'))
  with check (auth.uid() = owner_id and status in ('draft','pending_review','paused'));

drop policy if exists "sponsors read own interests" on public.sponsorship_interests;
create policy "sponsors read own interests" on public.sponsorship_interests
  for select to authenticated using (auth.uid() = sponsor_user_id);
drop policy if exists "project owners read received interests" on public.sponsorship_interests;
create policy "project owners read received interests" on public.sponsorship_interests
  for select to authenticated using (
    exists (select 1 from public.sponsorship_projects p
      where p.id = project_id and p.owner_id = auth.uid())
  );
drop policy if exists "verified sponsors submit interest" on public.sponsorship_interests;
create policy "verified sponsors submit interest" on public.sponsorship_interests
  for insert to authenticated with check (
    auth.uid() = sponsor_user_id
    and exists (select 1 from public.sponsor_profiles s
      where s.user_id = auth.uid() and s.verification_status = 'verified')
    and exists (select 1 from public.sponsorship_projects p
      where p.id = project_id and p.status = 'published')
  );

-- Deliberately no client-side policy for changing verification status,
-- publishing projects, or changing application status. Those actions require
-- a trusted, server-side administrator workflow after role management is configured.
