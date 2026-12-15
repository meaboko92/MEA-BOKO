# Stage 3 — Authenticated Central AI API adapter

## Added
- `workers/central-ai.ts`: standalone Cloudflare Worker handler for recommendation requests.
- Supabase Auth session validation via `auth.getUser(token)`, using only the publishable/anon key.
- Request size, candidate count, field and numeric bounds; POST-only route; no-store responses.
- The endpoint never accepts a user ID as an authorization input and does not query application tables.

## Important security boundary
The caller must obtain candidate records through Supabase Row Level Security (RLS) using the same signed-in user session, then submit only those authorized records. This endpoint ranks supplied data; it does not grant access to any data. Do not send private records the user is not authorized to view.

The Worker is intentionally not wired into `wrangler.jsonc` or deployed. This repo currently deploys its Vite static assets; switching the production Worker entry point without inspecting and testing the complete deployment architecture would be unsafe.

## Configuration for a separately deployed API Worker
- `SUPABASE_URL`: project URL
- `SUPABASE_PUBLISHABLE_KEY`: publishable/anon key only
- `ALLOWED_ORIGIN`: exact Super App origin (not `*`) before browser use

Never configure a service-role key in this Worker. Add rate limiting at the edge, request logging with data minimization, monitoring, and a dedicated API hostname before production use.

## Not yet completed
- No live database reads or RLS policy changes.
- No connection to Make, Telegram, or an external model provider.
- No UI-to-API connection.
- No production deployment or changes to existing Worker configuration.
- Build/tests and security review are required before release.
