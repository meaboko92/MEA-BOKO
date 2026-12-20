# Social Media Migration Recovery and Live Audit — 2026-12-20

## GitHub source history inspected
The following commits were inspected for changed-file paths and patches:
- `955a68ec9ff473fe9859da0a39edac0d53475ddb` — adds `src/SocialMedia.jsx`.
- `b43bc88387d5912498a7435f84b785e2a6cd7c2d` — adds the Social Media route/module.
- `a8276bc6c897a8a39bd654d9ad9bc493062b4318` — adds the approval queue dashboard and dispatch hold status.
- `6b26c42ce4252e4620b7a672efb4efe92e235d19` — adds admin-only outbox monitoring through `social-approval-status`.
- `6eb379818a6edad2ca606d9cb220936be1388326` — nests Social Media under MEA BOKO SUPER AI.
- `77dc1a8fd78df552db2463a137919c2bce90db42` — styles the admin outbox panel.

These inspected commits contain application/UI files, not the seven social migration SQL files recorded in the live migration ledger. Commit-message searches did not locate exact migration source commits. Therefore original migration SQL recovery is still unresolved.

## Live Supabase objects observed
Public tables:
- `public.social_accounts` — RLS enabled; 4 policies.
- `public.social_channel_requests` — RLS enabled; 4 policies.
- `public.social_posts` — RLS enabled; 4 policies.

Private tables:
- `private.social_approval_outbox` — RLS enabled; 0 policies.
- `private.social_post_dispatch_events` — RLS enabled; 0 policies.
- `private.social_integration_settings` — RLS disabled; 0 policies.

The private schema is not ordinarily exposed through the public API, but the RLS-disabled setting on `private.social_integration_settings` should be reviewed alongside schema grants and function access. This catalog observation alone does not establish public exposure or a vulnerability. Do not alter it without reviewing actual grants and callers.

## Current migration ledger group
The live ledger contains these seven social-related entries:
- `20261213022246` social_media_control_center
- `20261213025036` social_approval_webhook_dispatch
- `20261213025337` social_approval_outbox_queue
- `20261213025537` social_approval_dispatcher_guarded
- `20261213030226` social_approval_outbox_status_rpc
- `20261213030348` read_live_social_dispatch_feature_flag
- `20261213030843` super_ai_master_admin_control_center

The last item is separately tracked as Master Admin foundation and should not be assumed to belong solely to Social Media.

## Findings and safe next step
- The core social tables and private dispatch/outbox tables exist in live Supabase.
- Public social tables have RLS enabled.
- Private outbox and dispatch-event tables have RLS enabled with no table policies; access is therefore expected to depend on privileged database functions/roles.
- The private integration settings table has RLS disabled and warrants a grants/definer-function access review.
- Exact original SQL for the seven social migration entries remains to be located or recovered from a trusted backup. Do not reconstruct or replay it from current schema.
- Next inspect grants, function definitions/search_path, and live Edge Function source for `social-approval-dispatch` and `social-approval-status`; then compare those dependencies with the recovered GitHub application code.

## Production safety
Read-only Supabase catalog queries and GitHub history inspection only. No DDL, DML, migration replay, policy edits, secret reads, merges or deployments were performed.
