drop policy if exists "Listing owners can update pending listings" on public.sell_rent_listings;
create policy "Listing owners can update pending or rejected listings"
  on public.sell_rent_listings for update to authenticated
  using (seller_id = auth.uid() and status in ('pending','rejected'))
  with check (seller_id = auth.uid() and status = 'pending');
