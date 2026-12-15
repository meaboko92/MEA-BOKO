# MEA BOKO SUPER APP — Future Build Roadmap

## Purpose

Deliver the MEA BOKO ecosystem as one coordinated platform with MEA BOKO CENTRAL AI as the shared orchestration layer. Departments remain modular and independently permissioned. This roadmap is a delivery plan, not a claim that planned features are already implemented.

## Non-negotiable safeguards

- Work only on `feature/mea-boko-central-ai-foundation` until a reviewed pull request is approved.
- Do not merge to `main`, change production settings, or deploy without explicit approval.
- Preserve existing department code, routes, data, integrations, workflows, and user-facing behavior unless a reviewed change specifically requires an update.
- Keep MEA BOKO Coffee Ethiopia as a separate application, repository, and database. Connect only through a documented, authenticated API contract.
- Keep secrets server-side in Cloudflare secrets or the relevant provider vault. Never commit API keys, service-role keys, access tokens, or credentials.
- Require authenticated identity, server-side authorization, least-privilege permissions, input validation, rate limits, and audit records for sensitive operations.
- External actions (publishing, payments, messages, agreements, account changes, deployment) must be previewed and explicitly approved by an authorized user. A draft is not a completed action.
- Use test or sandbox environments first. Do not send real payments, publish content, contact customers, or modify production data during tests.

## Platform architecture

1. **Central AI gateway** — a server-side API that authenticates the caller, checks permissions, validates requests, routes work to approved department tools, and records an audit event.
2. **Department registry** — a typed registry of department identifiers, descriptions, capabilities, required permissions, and integration status.
3. **Provider adapter** — a server-side, provider-neutral model interface. Provider credentials are configured as Cloudflare secrets; no provider is assumed active until configured and tested.
4. **Approval center** — queues proposed external actions for authorized human review, with clear previews and status transitions.
5. **Integration adapters** — isolated connectors for Supabase, Make, Telegram, Cloudflare, Canva, and other approved services. Each adapter exposes only the minimum actions required.
6. **Observability** — structured request IDs, safe error reporting, latency/status metrics, and audit metadata. Never log secrets, passwords, full authentication tokens, or unnecessary personal data.

## Department delivery portfolio

### Core platform and administration
- Central AI chat and task orchestration
- Master Admin dashboard, roles, permissions, task queue, approval center, and activity log
- Department registry and health/status dashboard
- Website builder and public business pages
- Language AI for English, Afaan Oromo, and Amharic
- Developer Studio, integration management, and release checks

### Commerce and business services
- MEA BOKO Market and product discovery
- Sell, Buy, and Rent marketplace
- Shopping and local shop discovery
- Product Builder AI
- Exporter and importer directory
- Global Product Finder
- Consent-based marketing and business-leader directories
- Business agreements and document workflows
- Payment reminders, with human approval before sending

### Mobility, logistics, and livelihoods
- MEA RIDE discovery and booking workflows
- MEA Logistics and freight discovery
- MEA GEBERE farmer, supplier, and sponsor discovery
- MEA JOBS recruitment and job discovery
- MEA LEARN and Training Academy

### Media, community, and creative services
- Social Media Department for connected pages and channels
- Video Studio and short-form video workflows
- Creative Studio and branded campaign production
- MEAGRAM professional networking
- Creator tools, SingerZone, and Creative Awards
- Sports, Worship, Women, and Men community sections

### Independent specialist application
- MEA BOKO Coffee Ethiopia remains a separate app, repository, database, and specialist workflow.
- Any Central AI integration must use an authenticated, scoped API boundary and must not merge Coffee data into the Super App database.

## Implementation phases and release gates

### Phase 0 — Baseline and safety
- Inventory repository routes, modules, schemas, workflows, and external integrations.
- Record current build and deployment behavior.
- Add architecture and threat-boundary documentation.
- Gate: baseline build passes; no production or Coffee changes.

### Phase 1 — Central AI backend foundation
- Add a server-side Worker API without exposing provider credentials to the browser.
- Implement request validation, authentication, authorization, rate limiting, and safe error responses.
- Add health and configuration diagnostics that never disclose secret values.
- Gate: unauthenticated requests are rejected; missing provider configuration fails closed; unit tests pass.

### Phase 2 — Read-only orchestration
- Register departments and expose read-only capabilities first.
- Add provider adapter and structured response contract.
- Add request IDs and audit metadata.
- Gate: no write-capable tools are exposed; permission tests pass.

### Phase 3 — Draft workflows
- Add draft generation for agreements, product plans, translations, content, and customer responses.
- Save drafts only to the correct department's approved storage.
- Gate: drafts cannot trigger external actions.

### Phase 4 — Human-approved execution
- Add approval queue and narrowly scoped execution adapters.
- Require explicit approval for each sensitive action, and verify the approver server-side.
- Gate: approval, rejection, replay protection, audit trail, and failure handling are tested.

### Phase 5 — Department rollout
- Integrate departments in small batches, starting with read-only capabilities.
- Add sandbox tests and module-specific acceptance criteria.
- Gate: each department passes its own security, data-boundary, accessibility, and regression checks.

### Phase 6 — Production readiness
- Review security, privacy, operational ownership, backups, monitoring, incident response, and rollback.
- Run end-to-end tests and verify Cloudflare deployment configuration.
- Gate: user reviews the pull request and explicitly approves merge and production deployment.

## Required test matrix

- Existing Vite production build and all existing routes
- Authentication, expired sessions, and role/permission denial
- Input validation, rate limiting, and safe error handling
- Missing/invalid provider secrets and provider timeouts
- Approval required, approval denied, duplicate/replayed request, and execution failure
- Supabase row-level security and department data separation
- Coffee API boundary and independent repository/database preservation
- Mobile layout and English/Afaan Oromo/Amharic text handling
- GitHub Actions and Cloudflare preview deployment, without production mutation

## Current implementation status

- Architecture foundation document: committed on the feature branch.
- Future build roadmap: committed on the feature branch.
- Central AI backend, provider connection, approval execution adapters, and department-wide integration: not yet implemented.
- Production deployment and merge to `main`: intentionally not performed.
