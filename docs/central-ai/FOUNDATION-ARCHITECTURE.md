# MEA BOKO CENTRAL AI — Foundation Architecture

## Status

This document defines the first implementation boundary for the Central AI foundation. It does not claim that an AI agent, external integration, or production deployment is already connected.

## Product architecture

MEA BOKO CENTRAL AI is the shared orchestration layer for the MEA BOKO Super App. Existing departments remain modules of the Super App; they are not replaced by separate standalone AI applications.

The current React entry point already imports department modules including Sell/Rent, Digital Agreement, Social Media, Language Translator, Master Admin, Product Builder, Payment Reminders, Video Studio, Developer Studio, Creative Studio, and Coffee Department. Treat these as existing application surfaces and preserve their routes and behavior during integration.

## Non-negotiable boundaries

1. Do not modify or deploy from `main` as part of this feature.
2. Do not remove, rename, or rewrite existing departments, routes, database tables, workflows, or integrations without a separately reviewed change.
3. MEA BOKO Coffee Ethiopia remains an independent application with its own repository and database. Central AI may later communicate with it only through an explicitly approved, authenticated API boundary; do not share or migrate its database.
4. Never commit API tokens, passwords, private keys, service-role keys, or production secrets. Use GitHub Actions secrets and Cloudflare secret bindings only after the owner configures them.
5. Browser code may use only Supabase publishable/anon credentials with appropriate Row Level Security. Service-role credentials must remain server-side.
6. External actions (publishing, messaging, payments, account changes, deployment) require authenticated authorization, scoped permissions, audit logging, and human approval where applicable.
7. Do not represent a draft, local UI state, or placeholder as a completed external action.

## Central orchestration model

The Central AI layer should expose a small, typed request/response contract rather than giving the model unrestricted access to integrations.

A request should carry:
- authenticated actor identity supplied by the trusted server;
- department/module identifier;
- user task and supported language;
- correlation/request identifier;
- requested action class (read, draft, or execute).

A response should carry:
- user-facing answer or draft;
- proposed tool/action name and validated arguments, if any;
- approval requirement and approval state;
- execution result only after a tool has actually completed;
- audit metadata without secrets.

## Permission model

- Read: retrieve only records the authenticated user is authorized to access.
- Draft: prepare content or a proposed operation without performing the external action.
- Execute: require explicit permission, validated input, and an approval step for consequential actions.
- Admin: require a separately verified administrator role; never infer it from a client-side flag or email address alone.

All authorization must be enforced server-side. UI visibility is not an authorization control.

## Delivery plan

### Phase 1 — Safe foundation
- Document architecture and trust boundaries.
- Inventory existing routes, environment variables, workflows, and integration points.
- Add server-side health/configuration checks that reveal no secret values.
- Add tests for authorization and failure handling before enabling tools.

### Phase 2 — Read-only orchestration
- Add a server-side Central AI request endpoint.
- Connect one approved provider using server-side secrets.
- Support read-only, scoped department context.
- Log request IDs, decisions, and errors without storing credentials or unnecessary personal data.

### Phase 3 — Draft workflows
- Add department-specific draft tools.
- Return proposed actions for user review.
- Keep all publishing, messaging, payment, and account changes disabled.

### Phase 4 — Approved execution
- Enable one integration at a time after permission checks, audit events, retries, rate limits, and owner acceptance tests pass.
- Require explicit confirmation for each consequential action.
- Keep production deployment and merging under owner approval.

## Initial acceptance criteria

- Existing app builds without changing current department behavior.
- No secret or service-role key appears in source, client bundles, logs, or commits.
- Coffee Ethiopia repository and database remain untouched.
- Central AI endpoints deny unauthenticated requests and enforce server-side authorization.
- Read/draft/execute permissions are distinct and tested.
- No external action is reported as successful unless the integration returns success.
- Changes are reviewed in a pull request before any merge to `main`.

## Current repository observations

- The app uses React and Vite.
- Supabase client configuration is in `src/lib/supabase.js`; browser use is intended to be limited to a publishable/anon key.
- Cloudflare Worker static assets are configured in root `wrangler.jsonc`.
- The package deploy script runs the Vite build before Wrangler deploy.
- The README identifies the repository as a foundation scaffold and states that authentication, database policies, admin permissions, AI execution, payments, and production deployment require further implementation and security review.

These observations are an initial inventory, not a full security audit.
