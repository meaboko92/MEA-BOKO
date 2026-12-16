# MEA BOKO Construction Equipment Marketplace

## Purpose

Add a construction-equipment category and service workflow inside the existing MEA BOKO Super App Sell • Buy • Rent marketplace. This is a module, not a separate application or repository.

## Scope

Support equipment listings and buyer/importer inquiries for:
- Excavators
- Bulldozers
- Wheel loaders
- Cranes
- Motor graders
- Road rollers
- Other construction and earthmoving equipment

Marketplace pathways:
1. Buy equipment in Ethiopia
2. Request international import quotations
3. Sell equipment through approved listings
4. Request managed rental services
5. Find verified dealers and suppliers
6. Submit and track quotations and inquiries

## Rental-service safety and operating model

Rental requests are routed to verified businesses that provide qualified operators and appropriate supervision. The marketplace is a quotation and service-matching channel; it must not facilitate unsupervised operation or direct access by unqualified users.

## User experience

- Category landing page with search and filters.
- Listing cards with photos, make/model, year, condition, location, price or “Request quote”, and supplier verification status.
- Listing detail page with specifications, seller profile, and inquiry action.
- Import request form capturing destination, preferred equipment, condition, and contact details.
- Managed rental request form capturing project location, requested service period, equipment class, and service requirements.
- Seller dashboard for draft/pending/published listings and inquiry status.
- Admin dashboard for supplier verification, listing moderation, and inquiry oversight.
- English, Afaan Oromo, and Amharic-ready labels.
- ETB display for local listings; currency and shipping terms shown clearly for import quotations.

## Existing platform integration — mandatory

The repository already documents an active Sell • Buy • Rent Supabase foundation:
- `sell_rent_listings`
- `sell_rent_listing_images`
- `sell_rent_inquiries`
- Existing `mea_is_admin()` admin check
- Existing `sell-rent-images` storage bucket and RLS policies

Reuse and inspect these existing resources before proposing schema changes. Do not recreate the marketplace schema, storage bucket, authentication, or admin function. Do not modify the separate MEA BOKO Coffee Ethiopia application or its database.

Before implementation, inspect the actual columns, constraints, relationships, RLS policies, frontend routes, and current listing components. Extend existing category/type fields if the current schema supports them. If new fields or tables are genuinely required, prepare a reviewed migration with least-privilege RLS policies; do not apply it automatically.

## Suggested data requirements

Use the existing listing and inquiry model wherever possible. Equipment-specific listing data may include:
- Equipment category and equipment type
- Manufacturer, model, year, condition, operating hours (where applicable)
- Country and city/location
- Sale price, currency, or quote-only flag
- Import origin, estimated shipping terms, and destination
- Supplier verification status
- Listing status: draft, pending, published, rejected, archived

Rental-service inquiry data may include:
- Equipment/service category
- Project location
- Requested service dates or duration
- Whether an operator/service crew is required (managed service only)
- Inquiry status and supplier response

Do not store sensitive identity documents in public listing records or public storage.

## Admin and trust controls

- Supplier verification before a supplier receives a verified badge.
- Admin approval before public publication.
- Clear distinction between verified and unverified suppliers.
- Report-listing workflow and moderation history.
- Private buyer/seller inquiries under existing RLS rules.
- No public exposure of private contact or verification documents.

## Acceptance criteria

- Existing Sell • Buy • Rent routes and listings continue to work.
- Equipment categories appear within the existing marketplace.
- Buyers can submit equipment and import inquiries.
- Rental requests are managed-service requests routed to qualified providers.
- Sellers can submit listings for admin approval.
- RLS prevents unauthorized access to private inquiries and seller records.
- Mobile layout works on Android browsers.
- Existing Supabase, Make, Central AI, GitHub, and deployment integrations remain intact.
- Production build and role-based access checks pass before release.

## Delivery sequence

1. Audit current marketplace routes, components, schema, and policies.
2. Implement equipment categories and listing presentation using existing components.
3. Add import and managed-rental inquiry workflows.
4. Add supplier/admin moderation views.
5. Test buyer, seller, supplier, and admin permissions.
6. Run production build and deployment checks.
7. Publish only after review and approval.

**Current change:** planning specification only. It does not claim that the user interface, database changes, or production deployment have been implemented.
