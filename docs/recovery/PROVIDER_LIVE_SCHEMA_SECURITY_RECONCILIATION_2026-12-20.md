# Provider Live Schema and Security Reconciliation — 2026-12-20

## Scope
Read-only inspection of the MEA BOKO SUPER APP Supabase project. No schema, policy, bucket, row or deployment changes were made.

## Live objects confirmed
- `public.provider_verification_applications`: exists; RLS enabled; 3 policies; 0 rows at inspection.
- `public.provider_verification_reviews`: exists; RLS enabled; 2 policies; 0 rows.
- `public.provider_verified_accounts`: exists; RLS enabled; 2 policies; 0 rows.
- `public.sell_rent_listings`: exists; RLS enabled; 5 policies; 1 row.
- `storage.objects`: RLS enabled; 12 policies.
- Private bucket `provider-verification-documents`: exists and is configured as private.
- `provider_verification_applications.document_paths`: exists as text[] with empty-array default.

## Observed access policies
- Applications: authenticated users can submit only for their own user ID and pending status; users can read their own applications; admins can read and update applications.
- Review history: admins can insert review records only when reviewer_id equals auth.uid(); admins can read review history.
- Verified badges: public read; admin-only management.
- Provider documents: authenticated users can upload/read only under their own user-ID folder; admins can read the provider verification bucket.
- Listing moderation: owners can update pending/rejected listings but the resulting row must be pending; admins can moderate. Public read is limited to published listings, owners' own listings and admins.

## Reconciliation findings
1. The live provider tables, the document path column, private bucket and related policies are present.
2. The provider review-history table is present and protected by admin-only read/insert policies.
3. The four SQL files previously located in GitHub history are plausible source components, but their filenames/timestamps do not match the live migration ledger names exactly. Do not equate them automatically.
4. Additional provider changes (private documents, admin document review links, review checklist/history and resubmission) were found in application commits without migration files in those commits' changed-file lists. Their exact migration provenance is still unresolved.
5. RLS is enabled on the inspected objects, but FORCE RLS is not enabled. This is a catalog observation, not a finding that current policies are bypassable. Review privileged roles and service-role usage separately before changing this.
6. No provider verification rows or stored object rows were found in the initial table/bucket inventory at inspection; the application, review and badge tables each reported zero rows. Do not infer that users have never uploaded documents without checking all storage object names and audit logs.

## Recommended next action
Continue source provenance research for the private-document and review-history migrations. Compare exact SQL definitions and policy expressions from trusted Git history or backup against this live catalog. Do not reconstruct or replay SQL from inferred schema.

## Production safety
Read-only audit only. No SQL DDL/DML, migration replay, policy change, bucket change, merge or deployment was performed.
