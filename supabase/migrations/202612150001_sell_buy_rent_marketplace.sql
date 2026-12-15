-- MEA BOKO Sell, Buy & Rent marketplace
-- Apply only to the dedicated MEA BOKO Super App Supabase project.
-- Coffee Ethiopia uses a separate project/database and must not receive this migration.

create table if not exists public.sell_rent_listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 3 and 120),
  category text not null check (category in ('Property','Vehicles','Heavy machinery','Transport','Household','Business','Services')),
  offer_type text not null check (offer_type in ('Sale','Rent','Lease')),
  price_etb numeric(14,2) not null check (price_etb > 0),
  price_period text not null default 'one-time' check (price_period in ('one-time','day','week','month','year')),
  city text not null check (char_length(trim(city)) between 2 and 160),
  description text not null default '' check (char_length(description) <= 3000),
  contact_phone text,
  status text not null default 'pending' check (status in ('pending','published','rejected','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sell_rent_listings_public_idx
  on public.sell_rent_listings (status, created_at desc);
create index if not exists sell_rent_listings_seller_idx
  on public.sell_rent_listings (seller_id, created_at desc);
create index if not exists sell_rent_listings_category_idx
  on public.sell_rent_listings (category, offer_type, city);

-- Create the referenced composite key before declaring the ownership foreign key.
create unique index if not exists sell_rent_listing_id_seller_unique
  on public.sell_rent_listings (id, seller_id);

create table if not exists public.sell_rent_listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.sell_rent_listings(id) on delete cascade,
  seller_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null unique,
  sort_order integer not null default 0 check (sort_order between 0 and 4),
  created_at timestamptz not null default now(),
  constraint sell_rent_image_owner_matches_listing
    foreign key (listing_id, seller_id)
    references public.sell_rent_listings(id, seller_id)
    deferrable initially immediate
);

create table if not exists public.sell_rent_inquiries (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.sell_rent_listings(id) on delete cascade,
  buyer_id uuid not null references auth.users(id) on delete cascade,
  message text not null check (char_length(trim(message)) between 5 and 2000),
  status text not null default 'new' check (status in ('new','read','replied','closed')),
  created_at timestamptz not null default now(),
  constraint sell_rent_no_self_inquiry unique (listing_id, buyer_id)
);

create index if not exists sell_rent_inquiries_listing_idx
  on public.sell_rent_inquiries (listing_id, created_at desc);
create index if not exists sell_rent_inquiries_buyer_idx
  on public.sell_rent_inquiries (buyer_id, created_at desc);

alter table public.sell_rent_listings enable row level security;
alter table public.sell_rent_listing_images enable row level security;
alter table public.sell_rent_inquiries enable row level security;

drop policy if exists "Public can view published listings" on public.sell_rent_listings;
create policy "Public can view published listings"
  on public.sell_rent_listings for select
  using (status = 'published');

drop policy if exists "Sellers can view own listings" on public.sell_rent_listings;
create policy "Sellers can view own listings"
  on public.sell_rent_listings for select to authenticated
  using (seller_id = auth.uid());

drop policy if exists "Sellers can create own pending listings" on public.sell_rent_listings;
create policy "Sellers can create own pending listings"
  on public.sell_rent_listings for insert to authenticated
  with check (seller_id = auth.uid() and status = 'pending');

drop policy if exists "Sellers can edit own pending listings" on public.sell_rent_listings;
create policy "Sellers can edit own pending listings"
  on public.sell_rent_listings for update to authenticated
  using (seller_id = auth.uid() and status = 'pending')
  with check (seller_id = auth.uid() and status = 'pending');

drop policy if exists "Sellers can delete own pending listings" on public.sell_rent_listings;
create policy "Sellers can delete own pending listings"
  on public.sell_rent_listings for delete to authenticated
  using (seller_id = auth.uid() and status = 'pending');

drop policy if exists "Marketplace admins can manage listings" on public.sell_rent_listings;
create policy "Marketplace admins can manage listings"
  on public.sell_rent_listings for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Public can view images for published listings" on public.sell_rent_listing_images;
create policy "Public can view images for published listings"
  on public.sell_rent_listing_images for select
  using (exists (
    select 1 from public.sell_rent_listings l
    where l.id = listing_id and l.status = 'published'
  ));

drop policy if exists "Sellers can view own listing images" on public.sell_rent_listing_images;
create policy "Sellers can view own listing images"
  on public.sell_rent_listing_images for select to authenticated
  using (seller_id = auth.uid());

drop policy if exists "Sellers can add images to own pending listings" on public.sell_rent_listing_images;
create policy "Sellers can add images to own pending listings"
  on public.sell_rent_listing_images for insert to authenticated
  with check (
    seller_id = auth.uid() and exists (
      select 1 from public.sell_rent_listings l
      where l.id = listing_id and l.seller_id = auth.uid() and l.status = 'pending'
    )
  );

drop policy if exists "Marketplace admins can manage listing images" on public.sell_rent_listing_images;
create policy "Marketplace admins can manage listing images"
  on public.sell_rent_listing_images for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Buyers can create inquiries on published listings" on public.sell_rent_inquiries;
create policy "Buyers can create inquiries on published listings"
  on public.sell_rent_inquiries for insert to authenticated
  with check (
    buyer_id = auth.uid() and exists (
      select 1 from public.sell_rent_listings l
      where l.id = listing_id and l.status = 'published' and l.seller_id <> auth.uid()
    )
  );

drop policy if exists "Buyers can view own inquiries" on public.sell_rent_inquiries;
create policy "Buyers can view own inquiries"
  on public.sell_rent_inquiries for select to authenticated
  using (buyer_id = auth.uid());

drop policy if exists "Sellers can view inquiries on own listings" on public.sell_rent_inquiries;
create policy "Sellers can view inquiries on own listings"
  on public.sell_rent_inquiries for select to authenticated
  using (exists (
    select 1 from public.sell_rent_listings l
    where l.id = listing_id and l.seller_id = auth.uid()
  ));

drop policy if exists "Marketplace admins can manage inquiries" on public.sell_rent_inquiries;
create policy "Marketplace admins can manage inquiries"
  on public.sell_rent_inquiries for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Public bucket is read-only to visitors; authenticated uploads are restricted to
-- a user-owned first path segment. Private service-role keys are never needed client-side.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sell-rent-images', 'sell-rent-images', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view sell rent images" on storage.objects;
create policy "Anyone can view sell rent images"
  on storage.objects for select
  using (bucket_id = 'sell-rent-images');

drop policy if exists "Users upload sell rent images to own folder" on storage.objects;
create policy "Users upload sell rent images to own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'sell-rent-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users delete own sell rent images" on storage.objects;
create policy "Users delete own sell rent images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'sell-rent-images' and (storage.foldername(name))[1] = auth.uid()::text);

create or replace function public.set_sell_rent_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists sell_rent_listings_updated_at on public.sell_rent_listings;
create trigger sell_rent_listings_updated_at
  before update on public.sell_rent_listings
  for each row execute function public.set_sell_rent_updated_at();
