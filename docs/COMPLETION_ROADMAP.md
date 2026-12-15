# MEA BOKO SUPER APP — Completion Roadmap

## Purpose
Complete one modular MEA BOKO Super App with one platform shell and one Central AI gateway coordinating permission-scoped specialist agents. This roadmap is not a claim that all catalog modules or integrations are already production-ready.

## Architecture guardrails
- One branded shell, navigation, module catalog and identity entry point.
- One Central AI gateway; specialist agents receive least-privilege tools and data.
- Domain modules own their records and communicate through documented APIs.
- Shared services: authentication, roles, audit events, notifications, localization, files, analytics, support and server-side integration gateway.
- Keep AI keys, service-role keys, OAuth tokens, bot tokens, payment secrets and private webhooks out of browser code and Git.
- Preserve existing GitHub, Supabase, Make, Cloudflare and Telegram integrations; reuse active endpoints rather than duplicating gateways.
- MEA BOKO Coffee Ethiopia / COFDEE remains a separate app, repository and database. Connect only through an approved authenticated API. Never apply Super App migrations to Coffee infrastructure.
- Master brand: deep navy blue, gold and white; division colors are secondary accents.

## Existing open workstreams to review, not duplicate
- PR #14 — Central AI foundation: validate authenticated UI and reuse the existing `mea-boko-super-ai` Edge Function.
- PR #17 — MEA RIDE: validate request/driver-intake RLS, safety and limited pilot boundaries.
- PR #18 — MEA MINING: validate supported export formats and parser limits; compatibility must be verified device-by-device, not described as universal.
- PR #19 — Global Information Hub: validate source quality, editorial controls and information integrity.
- PR #16 — Creator Studio filters: validate image handling, export and responsive behavior.
- PR #11 — Product catalogue and supplier price list: validate auth, approval queue, RLS and input validation.
- PR #10 and #4 — Earlier Central AI chat work: compare against #14 and avoid duplicate chat/gateway implementations.
- PR #3 — Photo-to-product intake: validate private storage, owner RLS and draft-only AI output.
- PR #2 — Cloudflare/Make proxy: reconcile with the current server-side integration design.
No PR is merged by this roadmap. Review overlapping branches and test them against the same current base before selecting merge order.

## Module delivery targets

### Core platform
Unified home and navigation; searchable module catalog and lifecycle states; identity, organization profiles and role-scoped access; Central AI chat/orchestration, agent registry, tool permissions, approval queue and audit log; Master Admin; notifications; English, Afaan Oromo and Amharic localization; file services and analytics.

### Commerce and business
MEA BOKO MARKET; SELL & RENT; SHOPPING; GEBERE agriculture; exporter/importer directory; global product finder; logistics; jobs; learning and training academy. Each requires authenticated profiles, listing/inquiry workflows, moderation and ownership controls.

### Mobility and industry
MEA RIDE: rider/driver onboarding, service requests, dispatch controls, support and geographically limited pilot.
MEA MINING: mining directory and import of documented equipment data exports. Validate each device/export format with vendor documentation and sample files; do not claim universal detector compatibility.
Agreements: draft, review and approval workflow only until identity verification, legal review and compliant e-signature are independently implemented.

### Community and media
MEAGRAM, SPORTS CLUB, WORSHIP, SINGERZONE, WOMEN and MEN: profiles, events, moderated content and reporting.
CREATOR, SHORTS & REELS, CREATIVE STUDIO, VIDEO STUDIO and SOCIAL MEDIA: asset library, editing handoff, scheduling and approval-first publishing.
CREATIVE AWARDS: submissions and reviewer controls.
Marketing and business-leader directories: public or explicitly consented professional/business information only.

### Finance and payments
MEAPAY: provider-hosted checkout, verified merchant onboarding, signed webhook validation, reconciliation and refunds. No card credential storage or custody of customer funds without appropriate licensed provider and legal/compliance approvals.
Payment reminders remain draft-first and require human approval before sending.

### Coffee boundary
Coffee app, database, Edge Functions, payment workflows and release process remain independent. Central AI may route an authorized request through a documented API; no direct database access or shared migrations.

## Release gates
A module may be labelled Live only after:
1. Clean install, production build and configured lint/type checks.
2. Mobile/desktop functional tests including loading, empty, success and error states.
3. Authentication, authorization, RLS, input validation, upload limits, rate limits and secret review.
4. Reviewed migration, rollback plan, indexes and retention rules.
5. Sandbox integration tests, webhook verification, retries and idempotency.
6. AI tool allowlists, scoped credentials, untrusted-input handling, approval gates and audit events.
7. Consent, moderation, data minimization and relevant local legal review.
8. Logs, monitoring, backups, incident response and named support owner.
9. Verified preview deployment; production changes require explicit approval.

## Recommended build sequence
- Stage 0 — Stabilize: inventory routes, Supabase functions/migrations, Cloudflare config, Make scenarios, Telegram gateway, CI and open PR overlap.
- Stage 1 — Unified core: app shell, module registry, identity/roles, Central AI UI and shared audit/notification services.
- Stage 2 — Business workflows: marketplace, Sell & Rent, supplier catalog, GEBERE, trade directory, jobs and learning.
- Stage 3 — Mobility and industry: MEA RIDE and MEA MINING pilot workflows.
- Stage 4 — Media and community: Creator Studio, Video Studio, Social Media approval pipeline and moderated communities.
- Stage 5 — Payments and mobile: provider sandbox, reconciliation, PWA strategy, Android/iOS packaging and store readiness.
- Stage 6 — Production readiness: security review, accessibility, load testing, disaster recovery and staged rollout.

## Verified baseline
- Repository: `meaboko92/MEA-BOKO`; default branch: `main`.
- Stack: React + Vite; Cloudflare Worker serves Vite static assets; GitHub Pages workflow also exists.
- Main branch contains screens for Sell & Rent, Social Media, Language Translator, Master Admin, Product Builder, Payment Reminders, Video Studio, Developer Studio, Creative Studio and Coffee department entry.
- Main-branch home screen still labels the platform as a foundation and states website chat is being connected separately; many catalog items are planned rather than implemented.
- README describes this as a foundation scaffold, not a production-ready application.

## Completion definition
The Super App is complete only when shared services and every released module pass the relevant gates, provider integrations are verified in their actual accounts, and each module has an accountable owner and support process. A roadmap, UI card, open PR or preview build alone is not proof of production readiness.
