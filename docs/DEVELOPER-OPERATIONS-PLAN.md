# Developer Operations — Implementation and Release Plan

## Purpose
Provide an administrator-only Developer Operations department inside the existing MEA BOKO Super App. This is not a separate application.

## Architecture guardrails
- Keep the Super App in the existing MEA-BOKO repository and Supabase project.
- Keep MEA BOKO Coffee Ethiopia independent in its separate repository and database.
- Preserve existing authentication, Supabase configuration, Cloudflare deployment configuration, routes, and integrations.
- Never store credentials, tokens, private keys, service-role keys, or personal identity documents in this module.
- Recording an access request does not grant provider permissions or invite an account.
- Protect all developer records with database row-level security using the trusted administrator role in `app_metadata`, never user-editable `user_metadata`.

## Delivered on feature branch
- Team directory with role, specialties, status, and normalized work email.
- Persistent onboarding checklist.
- Workload summary sourced from the existing `super_ai_tasks` table and associated Auth user IDs.
- Handover and access-request schema for later UI workflows.
- Restricted administrative audit history.
- GitHub Actions workflow that installs dependencies and runs the production build.

## Database design and security
- Migration: `supabase/migrations/20261217170000_developer_operations_foundation.sql`.
- Adds five tables: developer profiles, onboarding items, handover notes, access requests, and audit history.
- Enables RLS on all five tables.
- Operational tables permit authenticated access only when `public.mea_is_admin()` returns true.
- Audit history is admin-readable; writes are performed by a narrowly scoped trigger function.
- Optional work email is normalized and validated by a database constraint.
- No anonymous table grants are added.

## Workload behavior
- Task records are fetched in ordered pages of 1,000 until the final partial page, avoiding the previous silent 1,000-row cap.
- A task-query failure is reported separately; it does not hide otherwise available developer profiles or onboarding records.
- Workload is informational only and is not an employee performance score.

## Verification status and release boundary
- Latest successful CI results must be rechecked after the current changes.
- Build success does not prove browser behavior, RLS enforcement, or persistence.
- The migration is staged in this pull request and has **not** been applied to the live Supabase project.
- No staff records, invitations, user-role changes, or provider permissions have been created.
- Administrator and non-administrator database tests, isolated-database persistence tests, and mobile browser QA remain pending.
- Keep this pull request open and unmerged until those checks pass and the owner explicitly approves release.

## Release sequence
1. Review code and migration changes.
2. Confirm GitHub Actions build checks.
3. Apply the migration only to an isolated database and test admin/non-admin access.
4. Test profile creation, onboarding persistence, task pagination, and mobile layout.
5. Request explicit owner approval before any production migration or merge.
