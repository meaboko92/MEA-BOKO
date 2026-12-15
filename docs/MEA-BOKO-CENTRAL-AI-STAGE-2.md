# Stage 2 — Central AI integration layer and dashboard

## Added
- `src/central-ai/algorithm-service.ts`: module-aware orchestration for recommendations, authorized-record search, matching, demand estimates and human-review flags.
- `src/central-ai/AlgorithmDashboard.tsx`: reusable dashboard component with MEA BOKO navy/gold styling, module filter, search and explainable score previews.

## Important integration boundary
The dashboard intentionally uses sample records. It is not mounted into the app shell and does not read production data. This repository's existing application entry point must be inspected before wiring it into navigation. The service accepts caller-supplied records; callers must enforce authentication, authorization and tenant isolation before passing data.

Coffee Ethiopia remains a separate application and is not included in the service's module candidate type. No production database, secrets, Make scenario, Cloudflare deployment or existing integration was changed.

## Manual acceptance checklist
- [ ] Confirm the repository's actual app entry point and mount the dashboard behind an authorized route.
- [ ] Replace sample records with a server-side API that returns only records the current user may access.
- [ ] Add automated tests for empty input, invalid numbers, ranking order, module isolation, search normalization and risk-review behavior.
- [ ] Verify responsive layout and accessibility.
- [ ] Run `npm run build` and the repository's CI/security checks.
- [ ] Review the PR diff and approve before merge or deployment.

## Decision safeguards
Scores are advisory. Risk flags route to human review and must never automatically block accounts or decide access, financial eligibility, employment or other high-impact outcomes.
