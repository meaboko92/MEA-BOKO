# MEA BOKO CENTRAL AI — Implementation Foundation

## Existing central AI service (verified)

The MEA BOKO SUPER APP Supabase project `kejsnncohfmkhdzjtrco` already has an active Edge Function named `mea-boko-super-ai` (version 8, JWT verification enabled) and an active OpenAI-backed orchestration prompt. It already routes specialist requests, maintains one central assistant identity, and has a dedicated Coffee bridge to the separate Coffee Ethiopia project.

This implementation reuses that existing service. It does not create a competing AI endpoint or replace the production function.

## Changes in this branch

- Add an authenticated Central AI chat screen to the existing React/Vite Super App.
- Invoke the existing `mea-boko-super-ai` Edge Function using the signed-in user's Supabase access token.
- Render the existing function's `reply` response field.
- Keep the existing Telegram bot, Make workflows, department modules, and coffee bridge untouched.
- Add this implementation and rollout document without changing database schema or production settings.

## Current architecture

- **User interface:** `src/components/CentralAIChat.jsx`.
- **Authentication:** existing Supabase Auth session and publishable browser key.
- **Orchestration:** existing `mea-boko-super-ai` Edge Function, JWT verification enabled.
- **Model provider:** existing server-side OpenAI configuration; the key remains in Supabase secrets.
- **Coffee boundary:** existing Coffee bridge remains isolated in its own Supabase project and app.
- **External actions:** existing system instructions require approval-first social workflows and prohibit claiming unverified actions. This chat UI does not add new external tool permissions.

## Rollout checklist

- [x] Create an isolated GitHub feature branch.
- [x] Reuse the existing central AI endpoint rather than creating a duplicate.
- [x] Add the Central AI chat UI and route in the Super App.
- [x] Keep production branch and current integrations unchanged.
- [x] Pass the existing Vite build workflow on the pull request.
- [ ] Confirm sign-in and chat from a browser using a normal MEA BOKO account.
- [ ] Verify provider response and Coffee bridge routing in controlled tests.
- [ ] Review the pull request before merging.
- [ ] Deploy only after explicit owner approval.

## Explicit non-changes

No production deployment, database migration, schema change, payment action, social publishing action, credential rotation, Make scenario activation, Telegram bot modification, or Coffee system consolidation is included in this branch.


## Cloudflare deployment diagnosis

The latest production deployment attempt failed after the Vite build and Wrangler dry-run succeeded. Wrangler's final API request to `/accounts/<account_id>/workers/services/mea-boko` returned `No access to the specified service`.

The Cloudflare account and `mea-boko` Worker exist. This indicates that the credential supplied to GitHub Actions does not have effective Editor access to that Worker, or that the secret belongs to a different Cloudflare account.

Cloudflare's current Workers authorization documentation says deploying an existing Worker requires the `Editor` role scoped either to that individual Worker or to the Workers product. For an individual-worker token, confirm that the selected resource is exactly `mea-boko`. Do not grant product Admin merely to deploy an existing Worker.

A new manual workflow, `.github/workflows/verify-cloudflare-access.yml`, performs only a GET request against the existing Worker service. It never uploads code or deploys. After the repository secret is updated, run this workflow from the Actions tab on the feature branch. A passing result confirms the GitHub secret can read the service metadata; it does not perform deployment.

## Safe Cloudflare credential recovery

1. In Cloudflare, ensure the API token has Workers `Editor` for the existing `mea-boko` Worker (or Workers product Editor if broader scope is intended).
2. Update the GitHub Actions repository secret `CLOUDFLARE_API_TOKEN` with the current token value. Never commit or share the token.
3. Run **Verify Cloudflare deployment access** from GitHub Actions while selecting `feature/central-ai-foundation`.
4. If the read-only check passes, schedule a separate deployment approval. Do not run the production deploy workflow until the owner explicitly approves it.

Cloudflare documentation: https://developers.cloudflare.com/workers/authorization/workers/
