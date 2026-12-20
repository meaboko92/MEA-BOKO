# Social Approval Dispatch Dual-Trigger Audit — 2026-12-20

## Scope and safety
Read-only inspection of the live MEA BOKO SUPER APP Supabase project and recovered GitHub Edge Function source. No database objects, triggers, secrets, Make scenarios, or production functions were modified. No webhook URLs, tokens, or decrypted credentials were read.

## Confirmed live triggers
Both enabled triggers are attached to `public.social_posts` and fire after updates of `status`:

1. `social_posts_enqueue_approval` calls `private.enqueue_social_approval_event()`.
2. `trg_social_post_approval_dispatch` calls `private.enqueue_social_post_approval()`.

Both functions detect a transition into `approved` for Facebook-targeted posts.

## Path A — Outbox enqueue
`enqueue_social_approval_event()` inserts an event into `private.social_approval_outbox`. It uses `ON CONFLICT (post_id, approval_at) DO NOTHING`. The live table has a unique constraint on `(post_id, approval_at)`, providing an enqueue-level deduplication guard for an identical approval timestamp.

## Path B — Direct Make webhook
`enqueue_social_post_approval()` reads its webhook URL and token from Vault, calls `net.http_post` directly, then inserts a row into `private.social_post_dispatch_events`. The inspected event table has only its primary-key index; no unique idempotency constraint was found in the catalog output. This path bypasses the outbox dispatcher and can create a second delivery path for the same approval.

## Security observations
- Both trigger functions are SECURITY DEFINER and have explicit search_path settings.
- Catalog privilege checks report EXECUTE for anon and authenticated on the trigger functions. The functions reside in the private schema, which prior audit found is not granted USAGE to anon/authenticated. Trigger functions are not ordinary RPC endpoints; do not interpret this alone as proof of external exploitability. Review explicit ACLs and default privileges as part of cleanup.
- Keep the Facebook dispatch feature flag disabled while the delivery path is reconciled.
- Do not expose or inspect webhook credentials as part of this audit.

## Recommended target architecture
Use one delivery path only:

`social_posts approval transition → private outbox (unique event key) → authenticated admin dispatcher → guarded Make delivery → dispatch result/event record`.

Recommended idempotency identity: a stable approval event identifier, or a deterministic key derived from `post_id` and the approval transition/version. The dispatcher should atomically claim pending work, prevent concurrent duplicate claims, record attempts and outcomes, and make retries safe. A timestamp-only key is weaker if an approval can be repeated with a different timestamp.

## Safe implementation sequence
1. Recover and compare the exact live SQL definitions and original migration sources for both trigger functions and the dispatcher RPC.
2. Inspect dispatcher state transitions, locking/claim behavior, retry semantics, and Make webhook acknowledgement handling.
3. Prepare a migration on an isolated branch that disables the direct-webhook trigger path and retains the outbox path only; do not apply it to production.
4. Add or verify stable idempotency and retry handling in the outbox dispatcher.
5. Test duplicate approvals, concurrent dispatcher calls, timeouts, retries, and replay behavior in a non-production environment.
6. Only after review and explicit approval, apply the migration and deploy any required function changes. Keep Facebook publishing disabled until an end-to-end test passes.

## Current disposition
Audit only. No trigger was disabled, no SQL was applied, no Edge Function was deployed, and no Make scenario was changed.
