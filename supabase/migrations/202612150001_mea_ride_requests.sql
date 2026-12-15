-- MEA RIDE pilot: authenticated rider request records only.
-- Driver matching, location streaming, fares and payments are intentionally not implemented here.
create table if not exists public.ride_requests (
  id uuid primary key default gen_random_uuid(),
  rider_id uuid not null references auth.users(id) on delete cascade,
  service_type text not null check (service_type in ('car','bajaj','motorcycle','bicycle','delivery','business')),
  pickup_area text not null check (char_length(trim(pickup_area)) between 2 and 160),
  destination_area text not null check (char_length(trim(destination_area)) between 2 and 160),
  rider_notes text check (rider_notes is null or char_length(rider_notes) <= 500),
  status text not null default 'requested' check (status in ('requested','cancelled','completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ride_requests_rider_created_idx
  on public.ride_requests (rider_id, created_at desc);

alter table public.ride_requests enable row level security;

drop policy if exists "Riders can create their own ride requests" on public.ride_requests;
create policy "Riders can create their own ride requests"
  on public.ride_requests for insert to authenticated
  with check (auth.uid() = rider_id);

drop policy if exists "Riders can read their own ride requests" on public.ride_requests;
create policy "Riders can read their own ride requests"
  on public.ride_requests for select to authenticated
  using (auth.uid() = rider_id);

-- No client update/delete policy: status transitions and dispatch must be performed
-- by a future authenticated server-side workflow with audit logging.
