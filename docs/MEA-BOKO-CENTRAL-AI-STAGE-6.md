# Stage 6 — Authenticated Central AI dashboard and lead-inbox review

## Dashboard connected
- Added `src/CentralAIConsole.jsx` and mounted it at `#central-ai` in the Super App shell.
- The console uses the existing browser Supabase client and requires the user's existing email/password session.
- It loads published marketplace listings and social posts through the Stage 5 read-only adapter.
- Search and recommendation ranking run locally over the authorized rows.
- No insert, update, approval, publish, message-send, admin bypass, or service-role operation is exposed.
- The Coffee Ethiopia database remains separate and is not queried.

## Database policy review
- `sell_rent_listings`: SELECT policy permits published listings and the signed-in seller's own rows; the dashboard further restricts its query to published rows.
- `social_posts`: owner SELECT policy restricts records to `owner_id = auth.uid()`; administrators follow the existing app_metadata admin policy.
- The dashboard does not change these policies or return phone numbers/private addresses.

## Make Gmail Lead Inbox diagnostic
Scenario `8789031` is currently `error` and inactive. The Gmail connection reports healthy. The central brain subscenario `9039042` is active and its declared input/output interface matches the lead-inbox mapping. The three configured modules were inspected; Make returned no per-module issue details. The execution-history query returned no failed executions to inspect.

The scenario trigger polls unread Gmail every 15 minutes, and its trigger is configured not to mark messages as seen. Its final module creates a Gmail draft, not a sent email. Because the stored scenario state is still `error` and Make supplied no actionable module-level validation reason, this stage does not guess at a destructive blueprint change or activate it. Activation could immediately process unread mail and create drafts.

**Required next repair step:** open scenario 8789031 in Make, inspect the red module/configuration warning, and refresh/reselect the existing Gmail connection or reselect the Central Brain subscenario if Make marks either module invalid. Keep the final action as Gmail Draft. Recheck the scenario status before activation. Activate and test only within the approved operating window (09:00–17:00 Ethiopia time, Monday–Saturday).

## Verification status
- Supabase table columns and RLS policies inspected.
- Dashboard route and UI committed to feature branch.
- GitHub Actions build workflow completed successfully for the Stage 6 commit (Vite application build passed).
- Browser-level interaction and live Supabase session tests have not been run.
- No production deployment, main-branch merge, Make scenario activation, Make blueprint mutation, or database policy mutation occurred.
