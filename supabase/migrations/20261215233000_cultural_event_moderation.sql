-- MEA IRREECHA moderation controls.
-- Apply only to the MEA BOKO Supabase project, never Coffee Ethiopia.
alter table public.cultural_events
  add column if not exists reviewed_by uuid references auth.users(id) on delete set null,
  add column if not exists review_note text;

-- Trusted administrator authorization comes from Supabase app_metadata,
-- which users cannot edit themselves. Never use user_metadata for this check.
drop policy if exists "Trusted admins can review cultural events" on public.cultural_events;
create policy "Trusted admins can review cultural events"
  on public.cultural_events for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Trusted admins can view all cultural submissions" on public.cultural_events;
create policy "Trusted admins can view all cultural submissions"
  on public.cultural_events for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
