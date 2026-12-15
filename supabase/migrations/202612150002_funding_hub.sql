-- MEA BOKO Global Funding Hub. Additive migration for the Super App database only.
-- External platform directory is informational. No funds are collected or held here.

create table if not exists public.funding_opportunities (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 180),
  funding_type text not null check (funding_type in ('donation','grant','corporate_sponsorship','in_kind','loan_referral','other')),
  description text not null check (char_length(description) between 30 and 5000),
  beneficiary_country text not null default 'Ethiopia',
  external_campaign_url text,
  target_amount numeric(14,2),
  currency_code text,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
  publication_status text not null default 'draft' check (publication_status in ('draft','pending_review','published','paused','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (target_amount is null or target_amount > 0),
  check (currency_code is null or currency_code ~ '^[A-Z]{3}$')
);

create index if not exists funding_opportunities_public_idx
  on public.funding_opportunities (funding_type, created_at desc)
  where publication_status = 'published' and verification_status = 'verified';

alter table public.funding_opportunities enable row level security;

drop policy if exists "public can read verified published funding opportunities" on public.funding_opportunities;
create policy "public can read verified published funding opportunities"
  on public.funding_opportunities for select to anon, authenticated
  using ((publication_status = 'published' and verification_status = 'verified') or auth.uid() = created_by);

drop policy if exists "owners create draft funding opportunities" on public.funding_opportunities;
create policy "owners create draft funding opportunities"
  on public.funding_opportunities for insert to authenticated
  with check (auth.uid() = created_by and verification_status = 'pending' and publication_status in ('draft','pending_review'));

drop policy if exists "owners update own unapproved funding opportunities" on public.funding_opportunities;
create policy "owners update own unapproved funding opportunities"
  on public.funding_opportunities for update to authenticated
  using (auth.uid() = created_by and verification_status = 'pending' and publication_status in ('draft','pending_review','paused'))
  with check (auth.uid() = created_by and verification_status = 'pending' and publication_status in ('draft','pending_review','paused'));

-- External provider URLs belong in reviewed application configuration, not user-editable rows.
-- Admin verification/publication and payment workflows require trusted server-side roles.
