# MEA BOKO Central AI — Integration Map

Last audited: 2026-12-20

## Architecture rules

- One MEA BOKO Central AI coordinates the general MEA BOKO Super App departments.
- ChatGPT is the planning and coordination layer; production app requests are served by the deployed Central AI gateway and authenticated backend functions.
- Keep the general Super App database separate from MEA BOKO Coffee Ethiopia. Coffee may use a narrowly scoped, authenticated bridge; never merge its records into the Super App database.
- Preserve existing repositories, databases, app deployments, integrations and automation history. Do not delete or replace existing scenarios without an explicit, itemized review.
- All AI-generated listings, agreements, customer replies and social content remain drafts until an authorized human approves them.
- Payment systems must never be described as live or successful without a verified provider response.

## Integration topology

```text
                    MEA BOKO CENTRAL AI
             ChatGPT coordination + deployed gateway
                              |
             +----------------+----------------+
             |                |                |
          Cloudflare        Make            Supabase
        API gateway       workflows       Super App DB
             |                |                |
      +------+-------+        |        +-------+--------+
      |              |        |        |                |
   Website       Marketplace  |     Super App        Departments
      |              |        |     Edge Functions   and modules
      +--------------+--------+------------------------+
                              |
                      Telegram / Gmail
                              |
                   Human approval and review

          MEA BOKO COFFEE ETHIOPIA (separate system)
                  Own app + own Supabase DB
                              |
                 Authenticated Coffee bridge
                              |
                    Central AI (scoped route)
```

## Verified infrastructure

### GitHub
- Repository: `meaboko92/MEA-BOKO`
- Default branch: `main`
- Repository access: push/admin permission verified.
- Existing README states that the repository is a foundation scaffold, not a production-ready application.
- Browser builds must use only Supabase publishable keys; never commit service-role keys or secrets.

### Cloudflare Workers
Observed Worker scripts:
- `mea-boko` — Super App web frontend.
- `mea-boko-central-ai-gateway` — central dispatch gateway; has a `/health` endpoint and `/v1/agents`, `/v1/dispatch` routes.
- `mea-boko-marketplace-ai-proxy` — marketplace proxy; has `/health` and `/v1/dispatch` routes.
- `cofdee-market-ethiopia` — separate Coffee app.
- `mea-boko-centeral-admine-bot` — admin bot Worker.

The central gateway has a secret binding named `CENTRAL_AI_API_TOKEN`. The marketplace proxy also has a secret binding with that name. Secret values must never be placed in source files or printed in logs.

### Supabase — MEA BOKO Super App
Project reference: `kejsnncohfmkhdzjtrco`.

Active Edge Functions observed:
- `mea-boko-super-ai`
- `mea-boko-make-ai`
- `mea-boko-translator`
- `social-approval-status`
- `social-approval-dispatch`
- `mea-boko-photo-product`
- `bootstrap-meaboko-admin`

The Central AI function validates signed-in users or a dedicated internal Coffee bridge secret. The Make AI function uses a dedicated shared secret. Keep those authentication checks in place.

### Supabase — MEA BOKO Coffee Ethiopia
Project reference: `mccgqmiatxzrcqczazpm`.

Separate database and active Edge Functions observed:
- `mea-boko-ai`
- `central-ai-coffee-bridge`
- `mea-boko-telegram`
- `mea-boko-photo-product`
- `mea-boko-payments`
- `mea-boko-telebirr`
- `coffee-admin-notify`

Do not merge this database with the Super App database.

## Make scenario audit

Scenario states observed on 2026-12-20:
- `9039042` — MEA BOKO Central AI Brain: active; on-demand; GitHub and social-account read connections healthy.
- `9040002` — Telegram Gateway: active; webhook; Telegram connection healthy.
- `8789031` — Gmail lead inbox and draft replies: error/inactive; Gmail connection exists; needs execution-level diagnosis.
- `9133797` — Super App Website Chat: inactive; webhook trigger only; not yet connected to the Central Brain.
- `9063316` — Sell & Rent gateway: inspection rate-limited during audit; state not confirmed.
- `9040786` — Base44 bridge: inactive. Its authorization check contains a credential embedded in scenario configuration. Rotate it and move it to a managed secret before reactivation.
- `9305369` — Social approval intake staging: inactive; webhook receipt only; not a complete publisher.
- `8788369` — Website Form to GitHub Projects: inactive; review before activation.

No scenarios were deleted or modified during this audit.

## Outstanding integration work

1. Rotate the exposed Base44 bridge credential and replace embedded credentials with managed secrets. Keep the bridge inactive until both sides use the replacement.
2. Diagnose Gmail scenario `8789031` from execution history and repair its trigger/draft mapping.
3. Complete and test Website Chat gateway `9133797`.
4. Reinspect Sell & Rent gateway `9063316` after Make rate limiting clears; connect it to the Central Brain without duplicating existing scenarios.
5. Inspect Base44 app workspace and restore sandbox access when integration credits are available; do not create duplicate apps.
6. Connect Social approval intake to the existing Supabase approval queue and verified provider publishing actions. Publishing remains approval-first.
7. Test the Central AI, Telegram, Coffee routing and each app endpoint with harmless test payloads. Confirm HTTP response and downstream execution before marking live.
8. Review Supabase security findings, especially the Coffee public directory view's security-invoker/RLS design, before changing policies.
9. Enable observability only after confirming that logs and traces do not capture customer messages, credentials or other sensitive payloads.

## Current limitations

- Make returned a rate-limit response during this audit, preventing live scenario execution and further scenario inspection.
- Base44 sandbox tools are paused because the workspace has exhausted its integration-credit allowance.
- The public Worker health URLs could not be fetched through the available web reader during this session. Worker configuration and route definitions were inspected through the Cloudflare API, but external HTTP health checks remain outstanding.
- No secrets were rotated, no database policies were changed, no scenario was activated, and no production deployment was performed in this audit.
