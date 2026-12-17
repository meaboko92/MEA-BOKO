-- Developer Operations foundation for MEA BOKO SUPER APP.
-- Additive only: does not alter existing marketplace, social, Telegram, or Coffee systems.

create table if not exists public.developer_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 80),
  work_email text,
  role_title text not null check (char_length(btrim(role_title)) between 2 and 80),
  specialties text[] not null default '{}',
  status text not null default 'invited'
    check (status in ('invited','active','on_leave','inactive')),
  onboarding_status text not null default 'not_started'
    check (onboarding_status in ('not_started','in_progress','completed')),
  start_date date,
  notes text not null default '' check (char_length(notes) <= 2000),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Normalize and validate optional work email values at the database boundary.
do $migration$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'developer_profiles_work_email_format_check'
      and conrelid = 'public.developer_profiles'::regclass
  ) then
    alter table public.developer_profiles
      add constraint developer_profiles_work_email_format_check
      check (
        work_email is null
        or (
          work_email = lower(btrim(work_email))
          and work_email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
        )
      );
  end if;
end;
$migration$;

create unique index if not exists developer_profiles_work_email_lower_uidx
  on public.developer_profiles (lower(work_email))
  where work_email is not null and btrim(work_email) <> '';

create index if not exists developer_profiles_status_idx
  on public.developer_profiles (status);

create table if not exists public.developer_onboarding_items (
  id uuid primary key default gen_random_uuid(),
  developer_id uuid not null references public.developer_profiles(id) on delete cascade,
  item_key text not null check (char_length(item_key) between 2 and 60),
  title text not null check (char_length(title) between 2 and 120),
  status text not null default 'pending' check (status in ('pending','completed','waived')),
  completed_at timestamptz,
  completed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (developer_id, item_key)
);

create index if not exists developer_onboarding_items_developer_idx
  on public.developer_onboarding_items (developer_id);

create table if not exists public.developer_handover_notes (
  id uuid primary key default gen_random_uuid(),
  project_key text not null check (char_length(btrim(project_key)) between 2 and 100),
  developer_id uuid references public.developer_profiles(id) on delete set null,
  summary text not null check (char_length(btrim(summary)) between 5 and 4000),
  blockers text not null default '' check (char_length(blockers) <= 2000),
  next_actions text not null default '' check (char_length(next_actions) <= 2000),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists developer_handover_notes_project_idx
  on public.developer_handover_notes (project_key, created_at desc);

create table if not exists public.developer_access_requests (
  id uuid primary key default gen_random_uuid(),
  developer_id uuid not null references public.developer_profiles(id) on delete cascade,
  system_name text not null check (system_name in ('github','supabase','cloudflare','base44','make','other')),
  requested_access text not null check (char_length(btrim(requested_access)) between 3 and 500),
  business_reason text not null check (char_length(btrim(business_reason)) between 5 and 1000),
  status text not null default 'requested' check (status in ('requested','approved','rejected','provisioned')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists developer_access_requests_status_idx
  on public.developer_access_requests (status, created_at desc);

create table if not exists public.developer_operations_audit (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id) on delete set null,
  table_name text not null,
  record_id uuid,
  action text not null check (action in ('INSERT','UPDATE','DELETE')),
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

create index if not exists developer_operations_audit_created_idx
  on public.developer_operations_audit (created_at desc);

alter table public.developer_profiles enable row level security;
alter table public.developer_onboarding_items enable row level security;
alter table public.developer_handover_notes enable row level security;
alter table public.developer_access_requests enable row level security;
alter table public.developer_operations_audit enable row level security;

drop policy if exists developer_profiles_admin_all on public.developer_profiles;
create policy developer_profiles_admin_all on public.developer_profiles
  for all to authenticated
  using ((select public.mea_is_admin()))
  with check ((select public.mea_is_admin()));

drop policy if exists developer_onboarding_admin_all on public.developer_onboarding_items;
create policy developer_onboarding_admin_all on public.developer_onboarding_items
  for all to authenticated
  using ((select public.mea_is_admin()))
  with check ((select public.mea_is_admin()));

drop policy if exists developer_handover_admin_all on public.developer_handover_notes;
create policy developer_handover_admin_all on public.developer_handover_notes
  for all to authenticated
  using ((select public.mea_is_admin()))
  with check ((select public.mea_is_admin()));

drop policy if exists developer_access_requests_admin_all on public.developer_access_requests;
create policy developer_access_requests_admin_all on public.developer_access_requests
  for all to authenticated
  using ((select public.mea_is_admin()))
  with check ((select public.mea_is_admin()));

drop policy if exists developer_operations_audit_admin_read on public.developer_operations_audit;
create policy developer_operations_audit_admin_read on public.developer_operations_audit
  for select to authenticated
  using ((select public.mea_is_admin()));

-- Tables created by SQL migrations are not automatically exposed to the Data API.
-- Grant only to authenticated; RLS then limits access to trusted administrators.
grant select, insert, update, delete on public.developer_profiles to authenticated;
grant select, insert, update, delete on public.developer_onboarding_items to authenticated;
grant select, insert, update, delete on public.developer_handover_notes to authenticated;
grant select, insert, update, delete on public.developer_access_requests to authenticated;
grant select on public.developer_operations_audit to authenticated;

-- Audit writes are trigger-only. SECURITY DEFINER is narrowly scoped to this trigger,
-- uses a fixed search_path, and is not executable as a direct API function.
create or replace function public.log_developer_operations_change()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if tg_op = 'DELETE' then
    insert into public.developer_operations_audit
      (actor_user_id, table_name, record_id, action, before_data)
    values
      (auth.uid(), tg_table_name, old.id, tg_op, to_jsonb(old));
    return old;
  elsif tg_op = 'UPDATE' then
    insert into public.developer_operations_audit
      (actor_user_id, table_name, record_id, action, before_data, after_data)
    values
      (auth.uid(), tg_table_name, new.id, tg_op, to_jsonb(old), to_jsonb(new));
    return new;
  else
    insert into public.developer_operations_audit
      (actor_user_id, table_name, record_id, action, after_data)
    values
      (auth.uid(), tg_table_name, new.id, tg_op, to_jsonb(new));
    return new;
  end if;
end;
$$;

revoke all on function public.log_developer_operations_change() from public, anon, authenticated;

drop trigger if exists developer_profiles_audit on public.developer_profiles;
create trigger developer_profiles_audit
  after insert or update or delete on public.developer_profiles
  for each row execute function public.log_developer_operations_change();

drop trigger if exists developer_onboarding_audit on public.developer_onboarding_items;
create trigger developer_onboarding_audit
  after insert or update or delete on public.developer_onboarding_items
  for each row execute function public.log_developer_operations_change();

drop trigger if exists developer_handover_audit on public.developer_handover_notes;
create trigger developer_handover_audit
  after insert or update or delete on public.developer_handover_notes
  for each row execute function public.log_developer_operations_change();

drop trigger if exists developer_access_requests_audit on public.developer_access_requests;
create trigger developer_access_requests_audit
  after insert or update or delete on public.developer_access_requests
  for each row execute function public.log_developer_operations_change();

-- Keep modification timestamps consistent for mutable records.
create or replace function public.set_developer_operations_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $do$
begin
  new.updated_at = now();
  return new;
end;
$do$;

revoke all on function public.set_developer_operations_updated_at() from public, anon, authenticated;

drop trigger if exists developer_profiles_set_updated_at on public.developer_profiles;
create trigger developer_profiles_set_updated_at
  before update on public.developer_profiles
  for each row execute function public.set_developer_operations_updated_at();

drop trigger if exists developer_onboarding_set_updated_at on public.developer_onboarding_items;
create trigger developer_onboarding_set_updated_at
  before update on public.developer_onboarding_items
  for each row execute function public.set_developer_operations_updated_at();

drop trigger if exists developer_access_requests_set_updated_at on public.developer_access_requests;
create trigger developer_access_requests_set_updated_at
  before update on public.developer_access_requests
  for each row execute function public.set_developer_operations_updated_at();

comment on table public.developer_profiles is 'Administrator-only MEA BOKO Super App developer directory. Does not grant application or provider access.';
comment on table public.developer_access_requests is 'Tracks approval decisions only; provisioning is performed separately by an authorized owner.';
comment on table public.developer_operations_audit is 'Append-only audit history for Developer Operations table changes.';

        )
      );
  end if;
end;
$migration$;

create unique index if not exists developer_profiles_work_email_lower_uidx
  on public.developer_profiles (lower(work_email))
  where work_email is not null and btrim(work_email) <> '';

create index if not exists developer_profiles_status_idx
  on public.developer_profiles (status);

create table if not exists public.developer_onboarding_items (
  id uuid primary key default gen_random_uuid(),
  developer_id uuid not null references public.developer_profiles(id) on delete cascade,
  item_key text not null check (char_length(item_key) between 2 and 60),
  title text not null check (char_length(title) between 2 and 120),
  status text not null default 'pending' check (status in ('pending','completed','waived')),
  completed_at timestamptz,
  completed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (developer_id, item_key)
);

create index if not exists developer_onboarding_items_developer_idx
  on public.developer_onboarding_items (developer_id);

create table if not exists public.developer_handover_notes (
  id uuid primary key default gen_random_uuid(),
  project_key text not null check (char_length(btrim(project_key)) between 2 and 100),
  developer_id uuid references public.developer_profiles(id) on delete set null,
  summary text not null check (char_length(btrim(summary)) between 5 and 4000),
  blockers text not null default '' check (char_length(blockers) <= 2000),
  next_actions text not null default '' check (char_length(next_actions) <= 2000),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists developer_handover_notes_project_idx
  on public.developer_handover_notes (project_key, created_at desc);

create table if not exists public.developer_access_requests (
  id uuid primary key default gen_random_uuid(),
  developer_id uuid not null references public.developer_profiles(id) on delete cascade,
  system_name text not null check (system_name in ('github','supabase','cloudflare','base44','make','other')),
  requested_access text not null check (char_length(btrim(requested_access)) between 3 and 500),
  business_reason text not null check (char_length(btrim(business_reason)) between 5 and 1000),
  status text not null default 'requested' check (status in ('requested','approved','rejected','provisioned')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists developer_access_requests_status_idx
  on public.developer_access_requests (status, created_at desc);

create table if not exists public.developer_operations_audit (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id) on delete set null,
  table_name text not null,
  record_id uuid,
  action text not null check (action in ('INSERT','UPDATE','DELETE')),
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

create index if not exists developer_operations_audit_created_idx
  on public.developer_operations_audit (created_at desc);

alter table public.developer_profiles enable row level security;
alter table public.developer_onboarding_items enable row level security;
alter table public.developer_handover_notes enable row level security;
alter table public.developer_access_requests enable row level security;
alter table public.developer_operations_audit enable row level security;

drop policy if exists developer_profiles_admin_all on public.developer_profiles;
create policy developer_profiles_admin_all on public.developer_profiles
  for all to authenticated
  using ((select public.mea_is_admin()))
  with check ((select public.mea_is_admin()));

drop policy if exists developer_onboarding_admin_all on public.developer_onboarding_items;
create policy developer_onboarding_admin_all on public.developer_onboarding_items
  for all to authenticated
  using ((select public.mea_is_admin()))
  with check ((select public.mea_is_admin()));

drop policy if exists developer_handover_admin_all on public.developer_handover_notes;
create policy developer_handover_admin_all on public.developer_handover_notes
  for all to authenticated
  using ((select public.mea_is_admin()))
  with check ((select public.mea_is_admin()));

drop policy if exists developer_access_requests_admin_all on public.developer_access_requests;
create policy developer_access_requests_admin_all on public.developer_access_requests
  for all to authenticated
  using ((select public.mea_is_admin()))
  with check ((select public.mea_is_admin()));

drop policy if exists developer_operations_audit_admin_read on public.developer_operations_audit;
create policy developer_operations_audit_admin_read on public.developer_operations_audit
  for select to authenticated
  using ((select public.mea_is_admin()));

-- Tables created by SQL migrations are not automatically exposed to the Data API.
-- Grant only to authenticated; RLS then limits access to trusted administrators.
grant select, insert, update, delete on public.developer_profiles to authenticated;
grant select, insert, update, delete on public.developer_onboarding_items to authenticated;
grant select, insert, update, delete on public.developer_handover_notes to authenticated;
grant select, insert, update, delete on public.developer_access_requests to authenticated;
grant select on public.developer_operations_audit to authenticated;

-- Audit writes are trigger-only. SECURITY DEFINER is narrowly scoped to this trigger,
-- uses a fixed search_path, and is not executable as a direct API function.
create or replace function public.log_developer_operations_change()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if tg_op = 'DELETE' then
    insert into public.developer_operations_audit
      (actor_user_id, table_name, record_id, action, before_data)
    values
      (auth.uid(), tg_table_name, old.id, tg_op, to_jsonb(old));
    return old;
  elsif tg_op = 'UPDATE' then
    insert into public.developer_operations_audit
      (actor_user_id, table_name, record_id, action, before_data, after_data)
    values
      (auth.uid(), tg_table_name, new.id, tg_op, to_jsonb(old), to_jsonb(new));
    return new;
  else
    insert into public.developer_operations_audit
      (actor_user_id, table_name, record_id, action, after_data)
    values
      (auth.uid(), tg_table_name, new.id, tg_op, to_jsonb(new));
    return new;
  end if;
end;
$$;

revoke all on function public.log_developer_operations_change() from public, anon, authenticated;

drop trigger if exists developer_profiles_audit on public.developer_profiles;
create trigger developer_profiles_audit
  after insert or update or delete on public.developer_profiles
  for each row execute function public.log_developer_operations_change();

drop trigger if exists developer_onboarding_audit on public.developer_onboarding_items;
create trigger developer_onboarding_audit
  after insert or update or delete on public.developer_onboarding_items
  for each row execute function public.log_developer_operations_change();

drop trigger if exists developer_handover_audit on public.developer_handover_notes;
create trigger developer_handover_audit
  after insert or update or delete on public.developer_handover_notes
  for each row execute function public.log_developer_operations_change();

drop trigger if exists developer_access_requests_audit on public.developer_access_requests;
create trigger developer_access_requests_audit
  after insert or update or delete on public.developer_access_requests
  for each row execute function public.log_developer_operations_change();

-- Keep modification timestamps consistent for mutable records.
create or replace function public.set_developer_operations_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $do$
begin
  new.updated_at = now();
  return new;
end;
$do$;

revoke all on function public.set_developer_operations_updated_at() from public, anon, authenticated;

drop trigger if exists developer_profiles_set_updated_at on public.developer_profiles;
create trigger developer_profiles_set_updated_at
  before update on public.developer_profiles
  for each row execute function public.set_developer_operations_updated_at();

drop trigger if exists developer_onboarding_set_updated_at on public.developer_onboarding_items;
create trigger developer_onboarding_set_updated_at
  before update on public.developer_onboarding_items
  for each row execute function public.set_developer_operations_updated_at();

drop trigger if exists developer_access_requests_set_updated_at on public.developer_access_requests;
create trigger developer_access_requests_set_updated_at
  before update on public.developer_access_requests
  for each row execute function public.set_developer_operations_updated_at();

comment on table public.developer_profiles is 'Administrator-only MEA BOKO Super App developer directory. Does not grant application or provider access.';
comment on table public.developer_access_requests is 'Tracks approval decisions only; provisioning is performed separately by an authorized owner.';
comment on table public.developer_operations_audit is 'Append-only audit history for Developer Operations table changes.';
