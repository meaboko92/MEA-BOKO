# MEA BOKO Sell • Buy • Rent — backend verification

The connected **MEA BOKO SUPER APP** Supabase project already contains the marketplace foundation. Do not reapply or recreate its original schema.

## Verified live project
- Project: MEA BOKO SUPER APP
- Project ref: `kejsnncohfmkhdzjtrco`
- Status: Active and healthy
- Existing tables: `sell_rent_listings`, `sell_rent_listing_images`, `sell_rent_inquiries`
- Row-level security: enabled on all three tables
- Storage bucket: `sell-rent-images`, public read, 8 MB limit, JPEG/PNG/WebP
- Existing migration history includes the marketplace foundation, image storage, and security/index migrations.

## Existing security controls observed
- Public users can read published listings.
- Sellers can create pending listings.
- Listing owners and MEA BOKO admins can manage listings.
- Listing images are readable for published listings and owner/admin contexts.
- Buyers can create inquiries; buyers, listing owners, and admins can read them.
- Listing owners and admins can update inquiry status.
- Admin checks use the existing `mea_is_admin()` database function.

## Release checks still required
1. Test anonymous visitor, seller, buyer, and admin access with separate accounts.
2. Confirm pending listings remain hidden from public browsing.
3. Confirm the listing owner can upload images only to their own listing.
4. Confirm inquiries are private to the buyer, listing owner, and admin.
5. Run the frontend production build and verify PWA installation on Android Chrome.
6. Verify the live deployment URL and hosting build before publishing.

## Separation and limitations
- This backend is for MEA BOKO SUPER APP only. Coffee Ethiopia remains on its own independent database.
- No database migration was run during this update.
- Payments, escrow, ownership/title verification, and legally binding digital signing are not enabled by this marketplace foundation.
