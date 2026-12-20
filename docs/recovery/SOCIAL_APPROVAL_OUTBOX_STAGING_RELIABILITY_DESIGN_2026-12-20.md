# Staging Design — Social Approval Outbox Reliability

Date: 2026-12-20
Branch: `staging/social-outbox-reliability-design`

## Purpose
Prepare a safe, testable reliability upgrade for Facebook approval delivery. This is a design artifact only. It does not change the production database or enable publishing.

## Additional live observations
- The Supabase `net._http_response` catalog exposes `id`, `status_code`, `content_type`, `headers`, `content`, `timed_out`, `error_msg`, and `created`.
- The matching pg_net response-collection functions are present.
- The current outbox grouped-count query returned no rows, so there are currently no events in any delivery status in the inspected table.
- No response contents, credentials, webhook URLs, or tokens were queried.

## Recommended state model
Use explicit states:
- `pending`: waiting to be claimed.
- `processing`: claimed by one dispatcher with a lease.
- `queued`: pg_net accepted the HTTP request; not yet confirmed by Make.
- `sent`: Make acknowledged successful processing.
- `retry_wait`: transient failure; eligible after `next_attempt_at`.
- `failed`: permanent failure or retry limit reached; requires admin review.

Proposed metadata:
- `attempt_count` integer, default 0.
- `next_attempt_at` timestamptz.
- `claimed_at` timestamptz.
- `claim_token` uuid or equivalent lease identifier.
- `last_http_status` integer.
- `last_attempt_at` timestamptz.
- `sent_at` timestamptz.
- `last_error` text.
- stable `event_key` with a unique constraint.

The event key should represent a single approval cycle, not merely a post ID. It must suppress duplicate processing for the same cycle while allowing a genuinely re-approved post to generate a new event.

## Dispatch protocol
1. In a short transaction, claim a bounded batch of eligible rows with `FOR UPDATE SKIP LOCKED`, set `processing`, assign a lease token and expiry, and increment attempts.
2. Submit only claimed rows to pg_net. Store each request ID and move to `queued` only after the request submission is accepted.
3. Reconcile request IDs against `net._http_response` (or supported response-collection API) and classify timeout, transport error, HTTP response, and success separately.
4. Do not treat HTTP 2xx as proof that a social post was published. It confirms only the Make webhook response. Require Make to return or call back with an explicit processing acknowledgement keyed by `event_key`.
5. Mark `sent` only after the Make acknowledgement confirms successful processing. For transient errors, schedule bounded exponential backoff with jitter. For permanent errors or exhausted attempts, mark `failed`.
6. Expire stale `processing` leases safely and make retries idempotent at Make using the same `event_key`.
7. Keep all tokens in Vault/secret storage. Never log token values or full secret-bearing headers.

## Trigger consolidation
The target is one source trigger: the outbox enqueue trigger. The direct Make trigger must be retired only after:
- the outbox dispatcher is proven in staging;
- the Make scenario accepts and deduplicates `event_key`;
- request-response reconciliation and retry behavior are tested;
- an explicit production-change approval is obtained.

## Staging test matrix
| Test | Expected result |
|---|---|
| Same approval transition processed twice | One outbox event |
| New approval cycle after rejection/re-approval | New event key and one new event |
| Two dispatchers claim concurrently | No row claimed twice |
| Dispatcher exits after claim | Lease expiry makes row recoverable |
| pg_net submission accepted | Status becomes queued, not sent |
| HTTP timeout / network error | Retry scheduled |
| Make 5xx | Retry scheduled with bounded backoff |
| Make permanent 4xx | Failed/manual review |
| Make 2xx but no processing acknowledgement | Remains awaiting acknowledgement; not sent |
| Duplicate Make delivery | Make idempotency prevents duplicate action |
| Retry limit exceeded | Failed and visible to admin |
| Facebook feature flag disabled | No outbound request |

## Implementation gates
- Do not apply schema changes to the live project.
- Do not enable the Facebook feature flag.
- Do not publish to Facebook during tests.
- Build migration and tests against a separate staging Supabase project first.
- Verify current Make scenario contract before implementing callback fields or response parsing.
- Preserve the current production tables and existing records; migration must be additive and reversible where practical.

## Current disposition
Design only. No migration SQL was applied, no Edge Function was deployed, no trigger was changed, and no Make scenario was modified.
