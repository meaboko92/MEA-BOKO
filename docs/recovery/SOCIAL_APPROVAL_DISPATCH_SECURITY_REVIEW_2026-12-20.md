# Social Approval Dispatch Security Review — 2026-12-20

## Scope and method
Read-only review of live Supabase function metadata, database function definitions/ACLs, triggers, settings, and GitHub recovery-branch Edge Function source. No secrets were read. No production changes were made.

## Verified database findings
- Both Edge Functions are ACTIVE and require JWT verification:
  - `social-approval-dispatch` version 2, `verify_jwt=true`.
  - `social-approval-status` version 3, `verify_jwt=true`.
- The recovered GitHub sources independently perform `auth.getUser(token)` and check `user.app_metadata.role === "admin"` before using service-role RPC calls.
- `dispatch_social_approval_outbox()` and `get_social_approval_outbox_status()` are SECURITY DEFINER functions. Their explicit ACLs grant execute only to postgres and service_role.
- Both functions set explicit search_path values. The dispatch path includes `public, private, vault, net, pg_temp`; status uses `pg_catalog, public, private`.
- The private schema is not granted USAGE to PUBLIC, anon or authenticated; only postgres has USAGE/CREATE.
- The `social_posts` table has two enabled approval triggers:
  - `trg_social_post_approval_dispatch` → `enqueue_social_post_approval`
  - `social_posts_enqueue_approval` → `enqueue_social_approval_event`
- Both trigger functions are SECURITY DEFINER. One sends a direct Make webhook request and inserts a dispatch event; the other adds an event to the private outbox. This is two active dispatch mechanisms and could create duplicate or inconsistent downstream handling if enabled together. The outbox dispatcher has a feature flag, currently disabled.
- `private.social_integration_settings.facebook_approval_dispatch` is currently `enabled=false`. This is a safe hold state; do not enable during recovery.
- No credentials, webhook URLs or tokens were queried.

## Source defect found
In the recovered GitHub source `supabase/functions/social-approval-status/index.ts`, the Authorization parsing line is:

```ts
const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\\s+/i, "");
```

The regular expression contains a doubled backslash in the actual source, so it matches a literal backslash followed by `s`, not whitespace. A normal header such as `Bearer <JWT>` is therefore not stripped correctly before `auth.getUser(token)`. This can cause valid authenticated administrator requests to fail with an invalid-session response.

The dispatch Edge Function source uses the correct single-backslash whitespace expression. The status function source should be corrected to:

```ts
.replace(/^Bearer\s+/i, "")
```

This is a GitHub source finding. Live deployed function source was not readable through the available metadata tool, so do not claim the live deployed version has this exact defect until its source/deployment artifact is confirmed.

## Additional hardening review
- Inspect the full function grants and any inherited default privileges before changing ACLs on trigger functions.
- Review the two-trigger design and select one authoritative dispatch path before enabling publishing.
- Keep the feature flag disabled until duplicate-delivery behavior, idempotency, webhook authentication, retry semantics and failure handling are tested.
- Validate the status Edge Function fix with a normal Bearer JWT and admin/non-admin test identities in a non-production environment.

## Recommended next action
Create a small isolated GitHub fix branch for the status function source, change only the Authorization regex, run type/build checks, and open a PR for review. Separately document a migration plan for consolidating the two dispatch triggers. Do not deploy, enable the feature flag, rotate secrets, or modify production until tests and explicit approval.

## Production safety
Read-only inspection only. No database changes, secret reads, function deployments, feature-flag changes, merges or production actions were performed.
