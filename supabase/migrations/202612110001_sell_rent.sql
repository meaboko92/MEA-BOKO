-- MEA BOKO Sell & Rent marketplace schema.
-- Apply only to the dedicated MEA BOKO Supabase project, never the COFDEE database.

create extension if not exists pgcrypto;

create table if not exists public.sell_rent_listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 4 and 120),
  category text not null check (category in ('Property','Vehicles','Heavy machinery','Transport','Household','Business','Services')),
  offer_type text not null check (offer_type in ('Sale','Rent','Lease')),
  description text not null default '' check (char_length(description) <= 3000),
  price_etb numeric(14,2) not null check (price_etb > 0),
  price_period text not null default 'one-time' check (price_period in ('one-time','day','week','month','year')),
  city text not null,
  region text,
  address text,
  latitude double precision,
  longitude double precision,
  contact_phone text,
  status text not null default 'pending' check (status in ('pending','published','rejected','rented','sold','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sell_rent_public_search_idx
  on public.sell_rent_listings (status, category, offer_type, city, created_at desc);
create index if not exists sell_rent_seller_idx
  on public.sell_rent_listings (seller_id, created_at desc);

create table if not exists public.sell_rent_listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.sell_rent_listings(id) on delete cascade,
  seller_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.sell_rent_inquiries (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.sell_rent_listings(id) on delete cascade,
  buyer_id uuid not null references auth.users(id) on delete cascade,
  message text not null check (char_length(message) between 5 and 2000),
  status text not null default 'new' check (status in ('new','replied','closed')),
  created_at timestamptz not null default now()
);

create or replace function public.mea_is_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

alter table public.sell_rent_listings enable row level security;
alter table public.sell_rent_listing_images enable row level security;
alter table public.sell_rent_inquiries enable row level security;

drop policy if exists "Public can read published listings" on public.sell_rent_listings;
create policy "Public can read published listings"
  on public.sell_rent_listings for select
  using (status = 'published' or seller_id = auth.uid() or public.mea_is_admin());

drop policy if exists "Authenticated users can create pending listings" on public.sell_rent_listings;
create policy "Authenticated users can create pending listings"
  on public.sell_rent_listings for insert to authenticated
  with check (seller_id = auth.uid() and status = 'pending');

drop policy if exists "Owners and admins can update listings" on public.sell_rent_listings;
create policy "Owners and admins can update listings"
  on public.sell_rent_listings for update to authenticated
  using (seller_id = auth.uid() or public.mea_is_admin())
  with check (seller_id = auth.uid() or public.mea_is_admin());

drop policy if exists "Owners and admins can delete listings" on public.sell_rent_listings;
create policy "Owners and admins can delete listings"
  on public.sell_rent_listings for delete to authenticated
  using (seller_id = auth.uid() or public.mea_is_admin());

drop policy if exists "Published listing images are public" on public.sell_rent_listing_images;
create policy "Published listing images are public"
  on public.sell_rent_listing_images for select
  using (
    exists (select 1 from public.sell_rent_listings l
      where l.id = listing_id and (l.status = 'published' or l.seller_id = auth.uid() or public.mea_is_admin()))
  );

drop policy if exists "Owners can add listing images" on public.sell_rent_listing_images;
create policy "Owners can add listing images"
  on public.sell_rent_listing_images for insert to authenticated
  with check (seller_id = auth.uid() and exists (
    select 1 from public.sell_rent_listings l where l.id = listing_id and l.seller_id = auth.uid()
  ));

drop policy if exists "Owners can remove listing images" on public.sell_rent_listing_images;
create policy "Owners can remove listing images"
  on public.sell_rent_listing_images for delete to authenticated
  using (seller_id = auth.uid() or public.mea_is_admin());

drop policy if exists "Buyers can create inquiries" on public.sell_rent_inquiries;
create policy "Buyers can create inquiries"
  on public.sell_rent_inquiries for insert to authenticated
  with check (buyer_id = auth.uid() and exists (
    select 1 from public.sell_rent_listings l where l.id = listing_id and l.status = 'published'
  ));

drop policy if exists "Buyers and listing owners can read inquiries" on public.sell_rent_inquiries;
create policy "Buyers and listing owners can read inquiries"
  on public.sell_rent_inquiries for select to authenticated
  using (
    buyer_id = auth.uid() or exists (
      select 1 from public.sell_rent_listings l where l.id = listing_id and l.seller_id = auth.uid()
    ) or public.mea_is_admin()
  );

drop policy if exists "Listing owners and admins can update inquiry status" on public.sell_rent_inquiries;
create policy "Listing owners and admins can update inquiry status"
  on public.sell_rent_inquiries for update to authenticated
  using (
    exists (select 1 from public.sell_rent_listings l where l.id = listing_id and l.seller_id = auth.uid())
    or public.mea_is_admin()
  )
  with check (
    exists (select 1 from public.sell_rent_listings l where l.id = listing_id and l.seller_id = auth.uid())
    or public.mea_is_admin()
  );

grant select on public.sell_rent_listings, public.sell_rent_listing_images to anon, authenticated;
grant insert, update, delete on public.sell_rent_listings to authenticated;
grant insert, select, delete on public.sell_rent_listing_images to authenticated;
grant select, insert, update on public.sell_rent_inquiries to authenticated;
