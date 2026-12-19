-- Secure provider listing moderation for MEA BOKO SUPER APP.
-- Listing owners may edit only while pending; trusted admins alone may publish/reject.
drop policy if exists "Owners and admins can update listings" on public.sell_rent_listings;
drop policy if exists "Listing owners can update pending listings" on public.sell_rent_listings;
drop policy if exists "Admins can moderate listings" on public.sell_rent_listings;

create policy "Listing owners can update pending listings"
  on public.sell_rent_listings for update to authenticated
  using (seller_id = auth.uid() and status = 'pending')
  with check (seller_id = auth.uid() and status = 'pending');

create policy "Admins can moderate listings"
  on public.sell_rent_listings for update to authenticated
  using (public.mea_is_admin())
  with check (public.mea_is_admin());
