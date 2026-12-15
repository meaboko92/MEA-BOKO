-- MEA RIDE driver interest intake. This is NOT driver approval or verification.
-- Avoid collecting identity documents until a reviewed, access-controlled workflow exists.
create table if not exists public.ride_driver_interest (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 2 and 100),
  contact_phone text not null check (char_length(trim(contact_phone)) between 7 and 24),
  operating_city text not null check (char_length(trim(operating_city)) between 2 and 100),
  vehicle_type text not null check (vehicle_type in ('car','bajaj','motorcycle','bicycle','delivery_vehicle')),
  consent_to_contact boolean not null default false check (consent_to_contact = true),
  review_status text not null default 'submitted' check (review_status in ('submitted','under_review','declined','approved')),
  created_at timestamptz not null default now()
);

create index if not exists ride_driver_interest_applicant_created_idx
  on public.ride_driver_interest (applicant_id, created_at desc);

alter table public.ride_driver_interest enable row level security;

drop policy if exists "Applicants can submit their own driver interest" on public.ride_driver_interest;
create policy "Applicants can submit their own driver interest"
  on public.ride_driver_interest for insert to authenticated
  with check (auth.uid() = applicant_id and consent_to_contact = true);

drop policy if exists "Applicants can read their own driver interest" on public.ride_driver_interest;
create policy "Applicants can read their own driver interest"
  on public.ride_driver_interest for select to authenticated
  using (auth.uid() = applicant_id);

-- No client update/delete access and no client access to other applicants.
-- Review decisions must be implemented in a server-side, role-checked audited workflow.
