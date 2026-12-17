-- MEA BOKO Marketplace shared mini-app directory
create table if not exists public.marketplace_mini_apps (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,79}$'),
  name text not null check (char_length(name) between 2 and 100),
  url text not null check (url ~* '^(https?://|#)'),
  category text not null default 'Business service' check (char_length(category) between 2 and 60),
  description text not null default '' check (char_length(description) <= 500),
  is_active boolean not null default true,
  sort_order integer not null default 100,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists marketplace_mini_apps_active_order_idx
  on public.marketplace_mini_apps (is_active, sort_order, name);
alter table public.marketplace_mini_apps enable row level security;
drop policy if exists marketplace_mini_apps_public_read on public.marketplace_mini_apps;
create policy marketplace_mini_apps_public_read on public.marketplace_mini_apps
  for select to anon, authenticated using (is_active or (select public.mea_is_admin()));
drop policy if exists marketplace_mini_apps_admin_manage on public.marketplace_mini_apps;
create policy marketplace_mini_apps_admin_manage on public.marketplace_mini_apps
  for all to authenticated using ((select public.mea_is_admin()))
  with check ((select public.mea_is_admin()));
grant select on public.marketplace_mini_apps to anon, authenticated;
grant insert, update, delete on public.marketplace_mini_apps to authenticated;
insert into public.marketplace_mini_apps (slug,name,url,category,description,sort_order) values
('local-market','MEA BOKO Local Market','#sell-rent','Local marketplace','Buy, sell and rent approved goods, property, vehicles and services.',10),
('equipment-market','MEA BOKO Equipment Market','#construction-equipment','Machinery & equipment','Construction machinery and equipment listings inside MEA BOKO.',20),
('coffee-ethiopia','MEA BOKO Coffee Ethiopia','https://meaboko92.github.io/COFDEE-MARKET-ETHIOPIA-/#marketplace','Specialist marketplace','Independent Ethiopian coffee marketplace with its own app and database.',30)
on conflict (slug) do update set name=excluded.name,url=excluded.url,category=excluded.category,
description=excluded.description,sort_order=excluded.sort_order,updated_at=now();
