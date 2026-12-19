-- MEA BOKO Global Marketplace Connector (additive; preserves existing marketplace and Coffee systems)
create table if not exists public.global_marketplace_connectors (
  id uuid primary key default gen_random_uuid(),
  provider_key text not null unique check (provider_key in ('alibaba','amazon','ebay','made_in_china')),
  display_name text not null,
  website_url text not null,
  directions text[] not null default array['import','export']::text[]
    check (cardinality(directions) > 0 and directions <@ array['import','export']::text[]),
  integration_mode text not null default 'partner_api'
    check (integration_mode in ('partner_api','approved_feed','supplier_portal','external_link')),
  connection_status text not null default 'planned'
    check (connection_status in ('planned','application_required','awaiting_credentials','connected','paused')),
  is_visible boolean not null default true,
  is_enabled boolean not null default false,
  capabilities jsonb not null default '{}'::jsonb,
  public_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.global_marketplace_products (
  id uuid primary key default gen_random_uuid(),
  connector_id uuid not null references public.global_marketplace_connectors(id) on delete restrict,
  external_product_id text,
  title text not null,
  description text not null default '',
  price numeric(14,2),
  currency text,
  source_url text not null,
  image_url text,
  origin_country text,
  availability text,
  approval_status text not null default 'pending_review'
    check (approval_status in ('draft','pending_review','approved','rejected')),
  fetched_at timestamptz,
  public_data jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (source_url ~* '^https://'),
  unique (connector_id, external_product_id)
);

create table if not exists public.global_trade_leads (
  id uuid primary key default gen_random_uuid(),
  buyer_user_id uuid not null references auth.users(id) on delete cascade,
  direction text not null check (direction in ('import','export')),
  connector_id uuid references public.global_marketplace_connectors(id) on delete set null,
  product_name text not null,
  quantity text,
  destination_country text,
  message text not null default '',
  status text not null default 'new'
    check (status in ('new','reviewing','supplier_contacted','quoted','completed','cancelled')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.global_marketplace_sync_runs (
  id uuid primary key default gen_random_uuid(),
  connector_id uuid not null references public.global_marketplace_connectors(id) on delete cascade,
  direction text not null check (direction in ('import','export')),
  run_status text not null default 'queued'
    check (run_status in ('queued','running','succeeded','failed','cancelled')),
  records_seen integer not null default 0 check (records_seen >= 0),
  records_created integer not null default 0 check (records_created >= 0),
  records_updated integer not null default 0 check (records_updated >= 0),
  error_summary text,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.global_marketplace_connectors enable row level security;
alter table public.global_marketplace_products enable row level security;
alter table public.global_trade_leads enable row level security;
alter table public.global_marketplace_sync_runs enable row level security;

drop policy if exists "Public can view visible global connectors" on public.global_marketplace_connectors;
create policy "Public can view visible global connectors"
  on public.global_marketplace_connectors for select to anon, authenticated
  using (is_visible = true);

drop policy if exists "Admins manage global connectors" on public.global_marketplace_connectors;
create policy "Admins manage global connectors"
  on public.global_marketplace_connectors for all to authenticated
  using ((select auth.jwt())->'app_metadata'->>'role' = 'admin')
  with check ((select auth.jwt())->'app_metadata'->>'role' = 'admin');

drop policy if exists "Public can view approved global products" on public.global_marketplace_products;
create policy "Public can view approved global products"
  on public.global_marketplace_products for select to anon, authenticated
  using (approval_status = 'approved');

drop policy if exists "Admins manage global products" on public.global_marketplace_products;
create policy "Admins manage global products"
  on public.global_marketplace_products for all to authenticated
  using ((select auth.jwt())->'app_metadata'->>'role' = 'admin')
  with check ((select auth.jwt())->'app_metadata'->>'role' = 'admin');

drop policy if exists "Buyers create own global trade leads" on public.global_trade_leads;
create policy "Buyers create own global trade leads"
  on public.global_trade_leads for insert to authenticated
  with check ((select auth.uid()) = buyer_user_id);

drop policy if exists "Buyers read own global trade leads" on public.global_trade_leads;
create policy "Buyers read own global trade leads"
  on public.global_trade_leads for select to authenticated
  using ((select auth.uid()) = buyer_user_id);

drop policy if exists "Admins manage global trade leads" on public.global_trade_leads;
create policy "Admins manage global trade leads"
  on public.global_trade_leads for all to authenticated
  using ((select auth.jwt())->'app_metadata'->>'role' = 'admin')
  with check ((select auth.jwt())->'app_metadata'->>'role' = 'admin');

drop policy if exists "Admins manage global sync runs" on public.global_marketplace_sync_runs;
create policy "Admins manage global sync runs"
  on public.global_marketplace_sync_runs for all to authenticated
  using ((select auth.jwt())->'app_metadata'->>'role' = 'admin')
  with check ((select auth.jwt())->'app_metadata'->>'role' = 'admin');

grant select on public.global_marketplace_connectors to anon, authenticated;
grant insert, update, delete on public.global_marketplace_connectors to authenticated;
grant select on public.global_marketplace_products to anon, authenticated;
grant insert, update, delete on public.global_marketplace_products to authenticated;
grant select, insert on public.global_trade_leads to authenticated;
grant update, delete on public.global_trade_leads to authenticated;
grant select, insert, update, delete on public.global_marketplace_sync_runs to authenticated;

insert into public.global_marketplace_connectors
  (provider_key, display_name, website_url, directions, integration_mode, connection_status, is_visible, is_enabled, capabilities, public_notes)
values
  ('alibaba','Alibaba.com','https://www.alibaba.com',array['import','export'],'partner_api','application_required',true,false,
   '{"supplier_discovery":true,"product_catalog":true,"rfq":true,"order_sync":false}'::jsonb,
   'Official partner API access and approved scopes are required. External listing links remain available while API access is pending.'),
  ('amazon','Amazon','https://www.amazon.com',array['import'],'partner_api','application_required',true,false,
   '{"product_discovery":true,"affiliate_links":false,"order_sync":false}'::jsonb,
   'Use only approved Amazon partner or seller APIs; regional eligibility and permissions apply.'),
  ('ebay','eBay','https://www.ebay.com',array['import','export'],'partner_api','application_required',true,false,
   '{"browse_api":true,"buying":false,"selling":false}'::jsonb,
   'Developer application and API policy approval are required before catalogue or transaction synchronization.'),
  ('made_in_china','Made-in-China.com','https://www.made-in-china.com',array['import'],'external_link','planned',true,false,
   '{"supplier_discovery":true,"catalog_sync":false,"rfq_external":true}'::jsonb,
   'Supplier discovery and approved external contact links only until an official data partnership is confirmed.')
on conflict (provider_key) do update set
  display_name = excluded.display_name,
  website_url = excluded.website_url,
  directions = excluded.directions,
  capabilities = excluded.capabilities,
  public_notes = excluded.public_notes,
  updated_at = now();
