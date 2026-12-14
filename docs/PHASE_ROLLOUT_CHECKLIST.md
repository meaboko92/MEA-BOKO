# MEA BOKO SUPER APP — Phase Rollout & Acceptance Plan

This plan is the execution register for the unified MEA BOKO platform. A catalog entry is not a production application. A module becomes **Available** only when its user flow, backend, authorization, tests and deployment are verified.

## Non-negotiable architecture
- One branded platform shell and shared sign-in entry point.
- Module-scoped authorization; division staff only see records assigned to their division.
- Central AI gateway routes work to specialist services with narrowly scoped permissions.
- External actions (publish, send, charge, change access, delete) require explicit authorization and an audit record.
- Secrets remain in server-side environment bindings or secret stores; never in Vite client variables or Git.
- MEA BOKO Coffee / COFDEE remains a separate application, repository and database. Integrate only through a documented, authenticated API after the COFDEE owner approves it.
- Payment data is handled by approved providers; do not store card details.
- Public directories contain public or consented business data only.

## Phase 1 — Platform shell and module registry
- [x] React + Vite platform shell.
- [x] Main branch architecture document.
- [x] Master Admin UI with Supabase sign-in and trusted app_metadata admin-role check.
- [x] Module registry and department-level admin navigation.
- [ ] Verify production Supabase schema and admin RLS policies.
- [ ] Verify live Worker deployment and production health.

Acceptance: a normal user cannot access admin records; admin role is server-assigned; module cards accurately identify available, planned and independent modules.

## Phase 2 — Business modules
Order: Agriculture; general marketplace; Sell & Rent; Shopping; Jobs; Training; Global Trade; Logistics; Mining; MEAGRAM; Women/Men services; community and media.
For each module: define owner, user roles, entities, RLS, CRUD workflows, moderation, audit events, mobile layout, tests and deployment. Reuse shared identity but do not share unrestricted tables.

Acceptance: each module has at least one complete end-to-end user workflow and its own authorization tests.

## Phase 3 — Central AI and integrations
- Central AI gateway with specialist task routing.
- Make webhook adapter with signature/secret validation and idempotency.
- Telegram bot gateway with allow-listed commands and per-bot configuration.
- GitHub project automation with least-privilege token scope.
- Social integrations remain draft/approval-first; publishing requires explicit admin action.
- Health checks report verified provider status, not assumed connection state.

Acceptance: integration test proves request/response, authorization, failure handling, retry safety and audit logging for each connector.

## Phase 4 — MEAPAY and commerce
- Provider sandbox first; provider credentials stored only server-side.
- Create payment intents and verify signed provider callbacks.
- Reconciliation, refunds and disputes require separate authorized workflows.
- No launch until provider onboarding, legal/compliance review and security review are complete.

Acceptance: sandbox transaction, webhook signature test, duplicate-event idempotency and reconciliation test pass.

## Phase 5 — Community, creator and media
- MEAGRAM, short video, creator, sports, worship, SingerZone, awards.
- Upload size/type validation, content reporting, moderation queues, age-appropriate defaults and privacy controls.
- Do not launch social matching or user messaging without safety and abuse-reporting workflows.

Acceptance: report/block/moderation controls and data deletion/export policy tested.

## Phase 6 — Mobile and launch
- Responsive PWA, offline-safe shell and installability checks.
- Android/iOS packaging only after mobile-specific QA.
- Accessibility, performance, backup/restore, monitoring, incident response and privacy policy.
- Gradual release: internal, pilot, public.

Acceptance: release checklist signed off; rollback tested; no unresolved critical/high security findings.

## Current implementation truth
Existing screens in the repository include Master Admin, Sell & Rent, Social Media, Language Translator, Product Builder, Payment Reminders, Video Studio, Developer Studio, Creative Studio, Agreements and Global Service Finder. Other modules are catalog/blueprint entries until their workflows and backend are delivered. The app currently has two SQL migration files and a Supabase client configuration; this alone does not prove those migrations are applied to the connected production project.

## This change
- The module catalog now distinguishes implemented routes, planned modules and the independent COFDEE app.
- Master Admin's logical department registry now includes the full planned division list.
- No production database, external account, payment provider or bot configuration is changed by this pull request.
