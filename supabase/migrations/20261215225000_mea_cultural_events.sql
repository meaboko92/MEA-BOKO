-- MEA IRREECHA: community-led Ethiopian cultural events and bookmarks.
-- Apply through the existing MEA BOKO Supabase migration process; do not apply to Coffee Ethiopia.
create table if not exists public.cultural_events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 140),
  community text not null check (char_length(community) between 2 and 100),
  category text not null default 'Other',
  region text not null,
  location text,
  starts_at timestamptz,
  description text not null check (char_length(description) between 20 and 2500),
  source_url text,
  submitted_by uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','published','rejected','archived')),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists cultural_events_public_calendar_idx
  on public.cultural_events (status, starts_at);
create index if not exists cultural_events_community_idx
  on public.cultural_events (community);

create table if not exists public.cultural_event_bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id uuid not null references public.cultural_events(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, event_id)
);

alter table public.cultural_events enable row level security;
alter table public.cultural_event_bookmarks enable row level security;

drop policy if exists "Public can read published cultural events" on public.cultural_events;
create policy "Public can read published cultural events"
  on public.cultural_events for select using (status = 'published' or submitted_by = auth.uid());

drop policy if exists "Signed-in users can submit cultural events" on public.cultural_events;
create policy "Signed-in users can submit cultural events"
  on public.cultural_events for insert to authenticated
  with check (submitted_by = auth.uid() and status = 'pending');

drop policy if exists "Owners can edit pending cultural submissions" on public.cultural_events;
create policy "Owners can edit pending cultural submissions"
  on public.cultural_events for update to authenticated
  using (submitted_by = auth.uid() and status = 'pending')
  with check (submitted_by = auth.uid() and status = 'pending');

drop policy if exists "Users manage their own cultural bookmarks" on public.cultural_event_bookmarks;
create policy "Users manage their own cultural bookmarks"
  on public.cultural_event_bookmarks for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

grant select on public.cultural_events to anon, authenticated;
grant insert, update on public.cultural_events to authenticated;
grant select, insert, delete on public.cultural_event_bookmarks to authenticated;
