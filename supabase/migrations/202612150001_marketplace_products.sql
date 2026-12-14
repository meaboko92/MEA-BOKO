-- MEA BOKO Super App: supplier product catalogue and price list.
-- This migration is intentionally staged in GitHub for review; it has NOT been applied to production.
create table if not exists public.marketplace_products (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 120),
  category text not null default 'General goods',
  department_key text not null default 'marketplace'
    check (department_key in ('agriculture','marketplace','shopping','mining','global_trade','other')),
  description text not null default '' check (char_length(description) <= 3000),
  unit text not null default 'piece',
  price numeric(18,2),
  currency text not null default 'ETB' check (currency in ('ETB','USD','EUR','KES','AED')),
  price_type text not null default 'fixed' check (price_type in ('fixed','negotiable','request_quote')),
  price_status text not null default 'indicative' check (price_status in ('indicative','confirmed')),
  price_valid_until date,
  stock_quantity numeric(18,3),
  stock_status text not null default 'available' check (stock_status in ('available','limited','out_of_stock','preorder')),
  supplier_name text,
  origin_country text not null default 'Ethiopia',
  region text,
  photo_url text,
  status text not null default 'pending' check (status in ('pending','published','rejected','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint marketplace_products_price_rule check (
    (price_type = 'request_quote' and price is null)
    or (price_type in ('fixed','negotiable') and price is not null and price > 0)
  ),
  constraint marketplace_products_stock_rule check (stock_quantity is null or stock_quantity >= 0)
);

create index if not exists marketplace_products_public_idx
  on public.marketplace_products (status, department_key, updated_at desc);
create index if not exists marketplace_products_owner_idx
  on public.marketplace_products (owner_id, updated_at desc);

alter table public.marketplace_products enable row level security;
grant select on public.marketplace_products to anon, authenticated;
grant insert, update, delete on public.marketplace_products to authenticated;

drop policy if exists "Public can view published marketplace products" on public.marketplace_products;
create policy "Public can view published marketplace products"
  on public.marketplace_products for select to anon, authenticated
  using (status = 'published');

drop policy if exists "Owners and admins can view their marketplace products" on public.marketplace_products;
create policy "Owners and admins can view their marketplace products"
  on public.marketplace_products for select to authenticated
  using (owner_id = auth.uid() or (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Authenticated suppliers can submit marketplace products" on public.marketplace_products;
create policy "Authenticated suppliers can submit marketplace products"
  on public.marketplace_products for insert to authenticated
  with check (
    (owner_id = auth.uid() and status = 'pending')
    or (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Owners and admins can update marketplace products" on public.marketplace_products;
create policy "Owners and admins can update marketplace products"
  on public.marketplace_products for update to authenticated
  using (owner_id = auth.uid() or (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check (owner_id = auth.uid() or (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Owners and admins can delete marketplace products" on public.marketplace_products;
create policy "Owners and admins can delete marketplace products"
  on public.marketplace_products for delete to authenticated
  using (owner_id = auth.uid() or (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create or replace function public.set_marketplace_products_updated_at()
returns trigger language plpgsql set search_path = public
as $
begin
  -- Suppliers may edit their listing details, but only a trusted admin may
  -- change publication status or claim an approval transition.
  if old.status is distinct from new.status
     and coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    new.status = old.status;
  end if;
  new.updated_at = now();
  return new;
end;
$;

drop trigger if exists marketplace_products_updated_at on public.marketplace_products;
create trigger marketplace_products_updated_at
before update on public.marketplace_products
for each row execute function public.set_marketplace_products_updated_at();
