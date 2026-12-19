alter table public.sell_rent_listings
  add column if not exists reviewed_at timestamptz,
  add column if not exists review_note text;
comment on column public.sell_rent_listings.reviewed_at is 'Timestamp of the latest administrator moderation decision.';
comment on column public.sell_rent_listings.review_note is 'Administrator feedback shown to the listing owner.';
