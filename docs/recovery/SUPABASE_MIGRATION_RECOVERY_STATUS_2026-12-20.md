# Supabase Migration Recovery Status — 2026-12-20

## Confirmed source files recovered from GitHub history

| Live migration record | Exact SQL source located | Evidence |
|---|---|---|
| `20261213030843_super_ai_master_admin_control_center` | `supabase/migrations/20261213030843_super_ai_master_admin_control_center.sql` | Commit `e8f430fbe7afa20f76b6db8c272841bdcd90aea3`, PR #5 |
| `20261216213000_telegram_booster_ai` | `supabase/migrations/20261216213000_telegram_booster_ai.sql` | Commit `5e604a618a3fc96c242728f37ced570559849dcf`, PR #30 |
| `20261217185114_marketplace_mini_apps_directory` | `supabase/migrations/20261217185114_marketplace_mini_apps_directory.sql` | Commit `444bdc3ae71b605a23277f430da3ffff875428e3`, PR #33 |
| `20261219133850_secure_provider_listing_moderation` | Not yet proven by exact SQL filename in reviewed commit set | PR #41 onward / commit history still to inspect |
| `20261219113445_provider_review_feedback` | Not yet proven by exact SQL filename in reviewed commit set | Commit history still to inspect |
| `20261219113509_allow_provider_resubmission` | Not yet proven by exact SQL filename in reviewed commit set | Commit history still to inspect |
| `20261219113735_provider_verification_applications` | Not yet proven by exact SQL filename in reviewed commit set | Commit history still to inspect |
| `20261219113908_provider_verified_badges` | Not yet proven by exact SQL filename in reviewed commit set | Commit history still to inspect |
| `20261219115130_provider_verification_private_documents` | Not yet proven by exact SQL filename in reviewed commit set | Commit history still to inspect |
| `20261219115211_provider_verification_review_history` | Not yet proven by exact SQL filename in reviewed commit set | Commit history still to inspect |
| `20261219133850_global_marketplace_connector` | `supabase/migrations/20261219170000_global_marketplace_connector.sql` | PR #41 changed-file patch; timestamp/name differ |
| `20261219134217_global_trade_central_ai_queue` | `supabase/migrations/20261219173000_global_trade_central_ai_queue.sql` | PR #41 changed-file patch; timestamp/name differ |

## Historical function source clues
- PR #4 added `supabase/functions/mea-boko-photo-product/index.ts` and `supabase/functions/mea-boko-super-ai/index.ts`.
- PR #6 added `supabase/functions/mea-boko-translator/index.ts`.
These are source-history clues, not proof of parity with currently deployed versions.

## Remaining investigation
The following groups still require exact source-to-live reconciliation:
- Sell & Rent foundation / image storage / security indexes (three live migration records).
- Photo-product intake.
- Social media control center and its dispatch/outbox/status/feature-flag migrations.
- Product Builder and inventory/document/payment migrations.
- Provider moderation and verification migrations (seven records).
- Any other applied records whose exact SQL was not identified in the reviewed commit set.

## Guardrails
- No SQL has been applied, replayed, regenerated, or edited in the production database.
- No branch has been merged and no deployment has been run.
- Do not create replacement migrations from table shape or migration names alone.
- Before creating a source-recovery PR, compare exact SQL bodies and checksums against trusted backups or historical commits. A PR patch is only an exact artifact if the complete patch/file body is available and verified.
