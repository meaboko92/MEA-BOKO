# Provider Migration Source Recovery — 2026-12-20

## Exact SQL files located in GitHub commit history

| Feature | SQL file found | Commit |
|---|---|---|
| Secure provider listing moderation | `supabase/migrations/20261219143000_secure_provider_listing_moderation.sql` | `a59b95a30614ee30ec01e8279f5390445adbd4b2` |
| Provider review feedback | `supabase/migrations/20261219150000_provider_review_feedback.sql` | `74b6f9bd3b74d701a84c603df282e626dfe6aacf` |
| Provider verification applications | `supabase/migrations/20261219160000_provider_verification_applications.sql` | `f3600d7b40e7f36f9c64ec24b84a9da13ddbe579` |
| Public provider verified badges | `supabase/migrations/20261219163000_provider_verified_badges.sql` | `180f3a883b5b496330c76da99b68a89d0a43617e` |

The complete SQL patches for these four files were returned by the GitHub commit API and inspected.

## Related code commits with no migration file in their changed-file list

- Provider listing resubmission: `fcc4c2292ee6ddde2d13f17d1952837b5a6fdff5`.
- Private supporting documents: `2fe44ba49476adced011ab5a9ea90a740c96fa4f`.
- Secure admin document review links: `439f909c0e4db6c7e0ed69a83bb80ec8a362a683`.
- Provider verification checklist and decision history: `cf302bc5242ff4a76667f566df169730da176945`.

These commits do not themselves provide migration SQL in their changed-file lists. Do not infer that a separate migration exists or reconstruct one from application code.

## Reconciliation caution
The four source filenames use timestamps 14:30, 15:00, 16:00 and 16:30, while the previously inspected live migration ledger reports provider-related versions with different timestamps/names. Treat them as candidate provenance matches only until full SQL bodies, migration history, and schema effects are reconciled. No replay or production changes are authorized.

## Next action
Inspect the exact PR/branch history for the three related code-only changes and compare the live provider tables, columns, policies, storage configuration and review-history objects with source-controlled SQL. If no exact migration is found, mark it source-not-located and request a trusted backup rather than inventing SQL.
