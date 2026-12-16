-- MEA BOKO Telegram Booster AI: owner-scoped Telegram workspace tables.
-- Bot tokens and provider credentials must be stored only as server-side secrets.
create table if not exists public.telegram_assets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  asset_type text not null check (asset_type in ('bot','group','channel')),
  name text not null check (char_length(trim(name)) between 2 and 120),
  username text,
  public_url text,
  description text,
  status text not null default 'planned' check (status in ('planned','setup_required','connected','paused')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.telegram_contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 120),
  username text,
  telegram_user_id text,
  source text not null default 'manual',
  consent_status text not null default 'pending' check (consent_status in ('pending','opted_in','opted_out')),
  tags text[] not null default '{}',
  notes text,
  last_interaction_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner_id, telegram_user_id)
);
create table if not exists public.telegram_campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  asset_id uuid references public.telegram_assets(id) on delete set null,
  title text not null check (char_length(trim(title)) between 2 and 160),
  message text not null check (char_length(trim(message)) between 1 and 4000),
  audience_filter jsonb not null default '{"consent_status":"opted_in"}'::jsonb,
  status text not null default 'draft' check (status in ('draft','pending_approval','approved','scheduled','sent','cancelled')),
  scheduled_at timestamptz,
  sent_count integer not null default 0 check (sent_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.telegram_automation_rules (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  asset_id uuid references public.telegram_assets(id) on delete cascade,
  rule_type text not null check (rule_type in ('welcome','keyword_reply','faq','moderation','digest')),
  name text not null check (char_length(trim(name)) between 2 and 120),
  config jsonb not null default '{}'::jsonb,
  enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists telegram_assets_owner_idx on public.telegram_assets(owner_id, created_at desc);
create index if not exists telegram_contacts_owner_consent_idx on public.telegram_contacts(owner_id, consent_status);
create index if not exists telegram_campaigns_owner_status_idx on public.telegram_campaigns(owner_id, status, created_at desc);
create index if not exists telegram_automation_owner_idx on public.telegram_automation_rules(owner_id, created_at desc);
alter table public.telegram_assets enable row level security;
alter table public.telegram_contacts enable row level security;
alter table public.telegram_campaigns enable row level security;
alter table public.telegram_automation_rules enable row level security;
drop policy if exists "telegram_assets_owner_all" on public.telegram_assets;
create policy "telegram_assets_owner_all" on public.telegram_assets for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists "telegram_contacts_owner_all" on public.telegram_contacts;
create policy "telegram_contacts_owner_all" on public.telegram_contacts for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists "telegram_campaigns_owner_all" on public.telegram_campaigns;
create policy "telegram_campaigns_owner_all" on public.telegram_campaigns for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists "telegram_automation_owner_all" on public.telegram_automation_rules;
create policy "telegram_automation_owner_all" on public.telegram_automation_rules for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());