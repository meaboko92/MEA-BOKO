# Sell, Buy & Rent — Supabase setup

This migration belongs only to the dedicated MEA BOKO Super App Supabase project. Do not apply it to Coffee Ethiopia.

## Apply
1. Confirm the Supabase project URL matches the MEA BOKO Super App environment.
2. Review `supabase/migrations/202612150001_sell_buy_rent_marketplace.sql`.
3. Apply it in the Supabase SQL editor or through the project's reviewed migration workflow.
4. In Supabase Authentication, enable only the sign-in providers intended for this marketplace.
5. Assign marketplace administrators using trusted Supabase Auth app metadata with `role=admin`. Never let users set their own app metadata role.
6. Confirm the frontend uses only the Supabase publishable/anon key.

## Included
- Listings, image metadata, and buyer inquiries.
- Pending-by-default listing submissions.
- Public read access only for published listings.
- Seller ownership restrictions and inquiry privacy.
- Admin policies based on trusted `app_metadata.role`.
- Public image reads and owner-folder image uploads with an 8 MB image limit.

## Important release checks
- Verify the project URL before applying.
- Test seller, buyer, anonymous visitor, and admin access separately.
- Confirm admin review and publication work before advertising listings.
- Verify all image uploads are JPEG, PNG, or WebP and are no larger than 8 MB.
- Payments, escrow, identity checks, property title verification, and legally binding agreements are not implemented by this migration.
