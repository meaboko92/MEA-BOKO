# Developer Operations — Implementation Plan

## Purpose

Add a Developer Operations module to the MEA BOKO Super App so authorized administrators can coordinate the engineering team without creating a separate application.

## Repository and architecture guardrails

- Implement inside the existing MEA-BOKO React + Vite application.
- Keep MEA BOKO Coffee Ethiopia independent in its own repository and database.
- Preserve existing authentication, Supabase configuration, Cloudflare deployment configuration, and current application routes.
- Do not commit credentials, tokens, private keys, service-role keys, or personal identity documents.
- Do not grant GitHub, Cloudflare, Supabase, or production permissions from this module.
- Keep all team records behind authenticated administrator authorization and database row-level security.

## Proposed capabilities

1. **Team directory** — work display name, work email, role, skills, active status, onboarding status, and start date.
2. **Task coordination** — show assigned open and completed work from the existing task system; do not create duplicate task records.
3. **Onboarding checklist** — record completion of orientation, repository guidance, development standards, and security training.
4. **Workload overview** — summarize assigned open tasks and completed tasks. Avoid employee scoring or automated performance judgments.
5. **Handover notes** — document project ownership, current status, blockers, and next actions without storing secrets.
6. **Access governance** — record access requests and approval status only; actual account permissions must be granted separately by an authorized owner.

## Suggested data model

### developer_profiles
- id
- display_name
- work_email (normalized)
- role_title
- specialties
- status: invited | active | on_leave | inactive
- onboarding_status: not_started | in_progress | completed
- start_date
- created_at
- updated_at

### developer_onboarding_items
- id
- developer_id
- item_key
- status
- completed_at
- completed_by

### developer_handover_notes
- id
- project_id
- owner_email
- summary
- blockers
- next_actions
- created_at
- created_by

### developer_access_requests
- id
- developer_id
- system_name
- requested_access
- business_reason
- status: requested | approved | rejected | provisioned
- reviewed_by
- reviewed_at

## Security requirements

- Require a verified signed-in administrator for team directory and onboarding operations.
- Enforce row-level security in the database; frontend route guards alone are insufficient.
- Validate and normalize email addresses on the server.
- Never store passwords, access tokens, secret keys, national IDs, bank details, or personal documents in profile fields or notes.
- Keep an audit trail for administrative changes where supported.
- Restrict team records to authorized administrators; do not expose the directory publicly.

## Acceptance checks

- Unauthenticated users cannot read or modify team records.
- Non-admin users cannot read or modify team records.
- An administrator can create, update, and deactivate a developer profile.
- Task counts match the existing task register and do not duplicate tasks.
- Onboarding status persists after reload.
- Empty states, validation errors, and loading states are clear on mobile and desktop.
- No existing application route, integration, or Coffee repository is changed by this module.
- Build and lint checks pass before the feature is proposed for merge.

## Delivery sequence

1. Review existing auth, routing, database client, task entity, and RLS conventions.
2. Implement schema and database policies in a separate feature branch.
3. Implement responsive UI using the MEA BOKO navy, gold, and white design standard.
4. Add tests for authorization, persistence, task aggregation, and responsive states.
5. Open a pull request for review.
6. Merge only after owner approval and successful checks.

## Current status

Planning document only. This commit does not add the UI, database migrations, access permissions, or deployment automation. Those implementation steps require repository inspection and validation first.


## Implementation update — prototype delivered on feature branch

The feature branch now contains:
- `src/DeveloperOperations.jsx`: responsive team profile, status, onboarding checklist, and manually entered workload preview.
- `src/developer-operations.css`: responsive styling using the existing MEA BOKO navy, gold, and white visual system.
- `src/DeveloperStudio.jsx`: mounts Developer Operations inside the existing Developer Studio.
- `.github/workflows/developer-operations-ci.yml`: pull-request and branch CI that installs dependencies and runs the Vite production build.

### Explicit prototype limitations

- Profile and checklist state is held in React memory only; it is not persisted and clears on page refresh.
- No Supabase tables, migrations, RLS policies, staff accounts, invitations, or role grants were created.
- Workload numbers are manually entered; they are not linked to a live task database.
- The feature must not be used as a production employee directory until backend authorization, data retention, validation, and audit controls are implemented and tested.

### Verification status

GitHub Actions run #3 completed successfully for commit bff823dd053696bacad0150c09cc0b01e8b47f2d. The workflow completed dependency installation and the Vite production build. This verifies compilation/build only; it does not replace browser QA, authorization testing, backend persistence testing, or administrator review. The PR remains a draft and is not production-ready.


## Backend implementation update — migration staged, not applied

The feature branch now also includes:
- `supabase/migrations/20261217170000_developer_operations_foundation.sql`: additive schema for developer profiles, onboarding items, handover notes, access requests, and restricted audit history.
- Administrator-only RLS policies reuse the existing `public.mea_is_admin()` check based on trusted `app_metadata`.
- Authenticated-role table grants are paired with RLS; no anonymous table access is granted.
- Audit records are written by a narrowly scoped trigger function. Direct API execution is revoked.
- Access requests record decisions only; they do not provision external accounts or permissions.
- `src/DeveloperOperations.jsx` now uses the existing `src/lib/supabase.js` client, loads team records and onboarding items, and reads task counts from the existing `super_ai_tasks` table for linked Auth users.

### Deployment and verification boundary

- The migration file is committed to this feature branch but has **not** been applied to the live Supabase database.
- The UI will show a backend-not-ready message until the migration is applied to the MEA BOKO SUPER APP project.
- No staff records have been inserted; no user IDs have been linked; no invitations or provider permissions have been granted.
- Latest GitHub Actions run has not yet reported a completed result. Verify the build after the latest commit before considering merge.
- Database migration execution, RLS behavior tests, browser QA, and production deployment remain pending owner approval and verification.
