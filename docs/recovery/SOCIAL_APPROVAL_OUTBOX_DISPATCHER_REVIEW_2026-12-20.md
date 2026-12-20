# Social Approval Outbox Dispatcher Review — 2026-12-20

## Scope
Read-only inspection of the live MEA BOKO SUPER APP database. No production data, functions, settings, triggers, secrets, or Make scenarios were changed. No decrypted Vault values were retrieved.

## Exact live function
The live function is `public.dispatch_social_approval_outbox()`, not a function in the private schema. It is SECURITY DEFINER and sets search_path to `public, private, vault, net, pg_temp`.

## Observed processing behavior
- Checks `private.social_integration_settings` for `facebook_approval_dispatch`; returns disabled when the flag is not true.
- Reads the Make webhook URL and hook token from Vault.
- Selects up to 20 pending outbox rows ordered by creation time using `FOR UPDATE SKIP LOCKED`.
- Calls `net.http_post` with the event payload and hook token.
- Immediately changes each selected row to `queued` and stores the pg_net request ID.
- Returns a queued count.

## Reliability gaps
1. **No explicit claim state or lease.** Row locks protect concurrent calls during the transaction, but the function has no durable claim/lease state for crash recovery.
2. **No retry path is visible in this function.** Rows are moved from pending to queued immediately after request submission. No failed state or retry schedule is set here.
3. **Queued is not confirmed delivery.** The function records the pg_net request ID, not a confirmed Make processing acknowledgement.
4. **No response reconciliation is visible in this function.** A separate worker or callback may exist, but it was not established by this function definition.
5. **Potential duplicate path remains.** The separate enabled trigger `trg_social_post_approval_dispatch` directly calls Make and bypasses this outbox.
6. **Approval idempotency is partial.** The outbox unique key on `(post_id, approval_at)` blocks identical timestamp duplicates, but a repeated approval with a different timestamp may create another event.

## Existing safeguards
- Outbox table has unique constraint `(post_id, approval_at)`.
- Dispatcher uses `FOR UPDATE SKIP LOCKED` for concurrent row selection.
- Dispatch feature flag was observed disabled during the prior audit.
- Outbox private table grants observed for postgres and service_role; no anon/authenticated table grants were returned.
- Function is protected at the Edge Function layer by admin JWT validation in recovered source, and its RPC ACL must remain service-role-only. Do not widen execution permissions.

## Source provenance
The exact live function definition was recovered from the live database catalog. A matching original migration file was not located in the currently inspected recent Git commit history. Do not invent a migration filename or timestamp. The live definition is the authoritative observed state for this review.

## Recommended repair design (not applied)
1. Keep the dispatch feature flag disabled.
2. Consolidate approval handling to the outbox trigger only; retire the direct Make trigger only after non-production validation and explicit approval.
3. Introduce explicit durable states such as pending, processing, queued, sent, and failed, with attempt count, next_attempt_at, claimed_at, and last_error.
4. Use a stable unique approval-event key that distinguishes a new approval cycle while suppressing duplicate processing of the same cycle.
5. Claim rows atomically with `FOR UPDATE SKIP LOCKED` and a bounded lease; recover expired claims.
6. Treat pg_net request submission as queued, not sent. Reconcile response status using the request ID or a verified Make callback before marking sent.
7. Implement bounded exponential retry for transient errors, dead-letter/manual review for permanent failures, and audit logs that never contain webhook tokens.
8. Test duplicate approvals, concurrent dispatchers, network timeout, Make 4xx/5xx, lost acknowledgements, lease expiry, and replay in staging.

## Disposition
Audit only. No SQL migration, Edge Function deployment, trigger change, or Make scenario change was performed.
