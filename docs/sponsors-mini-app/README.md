# MEA BOKO Sponsors Mini App

A sponsorship and partnership discovery module inside MEA BOKO SUPER APP. It is not a standalone AI product and must use MEA BOKO CENTRAL AI for future matching and workflow orchestration.

## Scope

- Sponsor / organization registration
- Project-owner submissions
- Agriculture, education, community, health and environment project categories
- Support types: equipment, training, mentorship, volunteers, in-kind support and funding discussions
- Sponsor-interest submissions
- Project review, publication status and progress reporting (later phase)
- International-ready organization profiles and multilingual UI (later phase)

## Architecture

- Frontend: React + Vite feature component at `src/features/sponsors/SponsorsMiniApp.tsx`
- Data: additive Supabase migration at `supabase/migrations/202612150001_sponsors_mini_app.sql`
- Authentication: existing MEA BOKO authentication must be integrated; do not create a second auth system.
- AI: future matching and moderation requests go through MEA BOKO CENTRAL AI, with human review.
- Deployment: existing Cloudflare Worker and GitHub Actions workflows remain unchanged.
- Coffee Ethiopia: separate application and database; no changes permitted.

## Security and release gates

1. Apply the migration only to the dedicated MEA BOKO Super App Supabase project after confirming the project target and reviewing existing migration conventions.
2. Connect the existing Supabase client and authenticated-user context; do not add service-role keys to browser code.
3. Add a trusted administrator role and server-side review workflow before allowing project publication or sponsor verification.
4. Add consent, privacy notice, abuse reporting, organization verification and data-retention controls.
5. Require authorized adult representatives and local legal review for binding sponsorship agreements. No direct payment processing, securities, promised returns or investment solicitation is included.
6. Add automated tests, accessibility checks and route/navigation integration after confirming the current app shell and routing structure.
7. Verify build and CI before merging. This feature branch must not be deployed to production automatically.

## Current implementation status

The initial frontend component and isolated database schema are scaffolding. The UI currently uses illustrative sample projects and intentionally does not submit live records. Supabase policies are least-privilege defaults; administrator publishing and verification are intentionally unavailable until trusted server-side role management exists.
