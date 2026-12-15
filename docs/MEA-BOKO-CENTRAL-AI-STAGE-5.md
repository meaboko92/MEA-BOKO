# Stage 5 — Supabase and Make integration foundation

## Supabase project verified
The connected primary account contains an active project named **MEA BOKO SUPER APP**. The separate MEA BOKO COFFEE projects were not selected or changed.

## Read-only RLS-aware module bridge
`src/central-ai/supabase-module-data.ts` adds a read-only adapter for:
- Published `sell_rent_listings` (public published rows; owners/admins follow the database's existing RLS).
- The signed-in user's `social_posts` (existing owner/admin RLS applies).

The adapter receives the app's signed-in Supabase client. It does not create a privileged client, use a service-role key, change policies, write data, or access the Coffee project. Returned fields intentionally omit phone numbers, private addresses, and other unnecessary contact data. The result can be passed to the shared recommendation service.

## Existing Make integration inspected
- `MEA BOKO (KID) — Central AI Brain` (scenario 9039042): active; receives channel/message and returns response; GitHub and social insight modules are read-only.
- `MEA BOKO SUPER AI — Telegram Gateway` (scenario 9040002): active; routes Telegram messages to the Central Brain and returns replies.
- `MEA BOKO — AI Lead Inbox & Draft Replies` (scenario 8789031): currently in error/inactive state. Its Gmail connection is present; it sends messages to the Central Brain and creates Gmail drafts for review. It was inspected but not edited or activated.

## Safety / rollout boundary
- No production Make scenario was modified, activated, or run.
- No Supabase schema, RLS policy, user row, or secret was modified.
- No Coffee project was queried or changed.
- The bridge is not yet mounted into the app UI or deployed.
- Before enabling any write/publish action, require explicit human approval and retain the existing RLS and draft-review workflow.
- Next verification: run the repository build and unit tests in CI; then test with a non-admin user to confirm RLS behavior and no cross-user data visibility.
