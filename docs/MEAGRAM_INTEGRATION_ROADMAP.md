# MEA GRAM integration roadmap

## Stage 2 delivered in this branch

- Private Supabase Storage bucket: `social-media-library`.
- `public.social_media_assets` metadata table with owner-scoped row-level security.
- Storage object policies restrict read, upload and delete to the authenticated user's UUID folder.
- MEA GRAM UI uploads and previews image/video assets using short-lived signed URLs.
- File allowlist: JPEG, PNG, WEBP, GIF, MP4, WEBM and QuickTime; maximum 100 MiB per file.
- Canva, CapCut, Adobe Express, Meta Business Suite and YouTube Studio remain clearly labelled external launchers.

## Required deployment step

Review and apply `supabase/migrations/202612150001_meagram_private_media_library.sql` to the MEA BOKO Super App Supabase project before using the media library. This migration is not automatically applied by the GitHub commit. Confirm the bucket is private and test with two separate authenticated users before production use.

## Provider connection plan

Direct social account linking must use each provider's official OAuth flow and approved API products. The browser must never receive provider client secrets or long-lived access/refresh tokens. The intended design is:

1. User selects a provider and starts authorization from the MEA BOKO app.
2. A server-side Edge Function creates and validates a one-time OAuth state value and handles the callback.
3. Provider tokens are stored only in server-side secret storage or a protected token vault, never in browser storage or public tables.
4. The server stores non-secret account metadata and granted scopes for the signed-in owner.
5. Publishing jobs are queued, checked against provider scopes and content rules, and held for MEA BOKO administrator approval.
6. A server-side worker publishes only after the owner has connected the account and the approval record is valid. Results and provider errors are logged without exposing tokens.

## Provider readiness checklist

Before enabling a provider, register the MEA BOKO application with that provider, configure exact redirect URLs, complete any required business verification/app review, request minimum scopes, store secrets as server-side Supabase secrets, and test account ownership, token refresh, revocation and rate limits. API availability differs by provider and account type; do not promise identical publishing features across all networks.

## Canva and CapCut

Current buttons open the official services. Editable-project handoff, asset import/export and embedded editing require separately approved partner/API access where available. Do not scrape private account pages or ask users to paste passwords or API tokens into MEA GRAM.

## Release boundary

This feature remains on `feature/mea-gram-social-platform` and in draft PR #24. Do not merge or deploy without review, migration application, build verification and a separate production approval. Coffee Ethiopia remains a separate application and database.
