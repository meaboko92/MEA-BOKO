-- MEA BOKO SUPER AI master administrator task register.
-- Authorization uses trusted app_metadata only, never user_metadata.
create table if not exists public.super_ai_tasks (
 id uuid primary key default gen_random_uuid(),
 title text not null check (char_length(title) between 3 and 180),
 description text not null default '' check (char_length(description)<=4000),
 department_key text not null check (department_key in ('business','agriculture','marketplace','ride','jobs','learn','meagram','payments','sell_rent','mining','creator','shopping','global_trade','social_media','coffee')),
 priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
 status text not null default 'open' check (status in ('open','in_progress','blocked','completed','cancelled')),
 created_by uuid not null references auth.users(id) on delete restrict,
 assigned_to uuid references auth.users(id) on delete set null,
 due_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists super_ai_tasks_status_created_idx on public.super_ai_tasks(status,created_at desc);
create index if not exists super_ai_tasks_department_idx on public.super_ai_tasks(department_key,status);
alter table public.super_ai_tasks enable row level security;
create policy "Super admins can read Super AI tasks" on public.super_ai_tasks for select to authenticated using (coalesce((select auth.jwt()->'app_metadata'->>'role')='admin',false));
create policy "Super admins can create Super AI tasks" on public.super_ai_tasks for insert to authenticated with check (coalesce((select auth.jwt()->'app_metadata'->>'role')='admin',false) and created_by=(select auth.uid()));
create policy "Super admins can update Super AI tasks" on public.super_ai_tasks for update to authenticated using (coalesce((select auth.jwt()->'app_metadata'->>'role')='admin',false)) with check (coalesce((select auth.jwt()->'app_metadata'->>'role')='admin',false));
create policy "Super admins can delete Super AI tasks" on public.super_ai_tasks for delete to authenticated using (coalesce((select auth.jwt()->'app_metadata'->>'role')='admin',false));
grant select,insert,update,delete on public.super_ai_tasks to authenticated;

create table if not exists public.super_ai_admin_activity (
 id uuid primary key default gen_random_uuid(),
 actor_id uuid not null references auth.users(id) on delete restrict,
 action text not null check (char_length(action) between 2 and 100),
 entity_type text not null default 'system',
 entity_id uuid,
 details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create index if not exists super_ai_admin_activity_created_idx on public.super_ai_admin_activity(created_at desc);
alter table public.super_ai_admin_activity enable row level security;
create policy "Super admins can read admin activity" on public.super_ai_admin_activity for select to authenticated using (coalesce((select auth.jwt()->'app_metadata'->>'role')='admin',false));
create policy "Super admins can record admin activity" on public.super_ai_admin_activity for insert to authenticated with check (coalesce((select auth.jwt()->'app_metadata'->>'role')='admin',false) and actor_id=(select auth.uid()));
grant select,insert on public.super_ai_admin_activity to authenticated;
