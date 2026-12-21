# MEA BOKO Central Module Registry

## Purpose

The Central Module Registry is the authoritative catalogue for departments in the MEA BOKO SUPER APP. It helps the Central AI and Master Admin distinguish a module's user interface from its backend services and external integrations.

This registry is metadata and governance documentation. It does not create agents, activate workflows, change database permissions, or prove that an external service is online.

## Required fields for each module

| Field | Meaning |
|---|---|
| Module key | Stable machine-readable identifier. |
| Display name | User-facing department name. |
| Purpose | Short description of the department's responsibility. |
| UI status | Whether a route or usable interface exists in the current app. |
| Backend status | Whether the required backend capability has been tested successfully. |
| Central AI status | Whether a scoped, authenticated Central AI connection has been verified. |
| Integration status | Whether each required third-party connection has been health-checked. |
| Owner | Accountable department or administrator. |
| Permissions | Roles and data scopes the module is allowed to use. |
| Evidence | Date, test, workflow run, or endpoint result supporting the status. |

## Status vocabulary

Use the following values consistently:

- **Planned** — catalogued, but no usable route or implementation has been verified.
- **UI available** — a route or interface exists; backend capability may still be incomplete.
- **Backend verified** — required backend operations passed a documented test.
- **Central AI connected** — an authenticated, least-privilege Central AI connection was tested successfully.
- **Integration verified** — the named external integration passed a current health check.
- **Production ready** — required UI, backend, access controls, monitoring, recovery and acceptance checks have all passed.
- **Blocked** — a known dependency or defect prevents safe use.
- **Not verified** — evidence is absent or too old; do not infer success from saved configuration.

A module may carry more than one status, because UI, backend and integration readiness are separate dimensions. Never label a module “connected” based only on a route, environment variable, saved credential, or architecture document.

## Core governance rules

1. Preserve the existing MEA BOKO SUPER APP repository, Supabase project, Cloudflare Workers, Make scenarios, Telegram bots and existing deployments.
2. Keep MEA BOKO Coffee Ethiopia as an independent application and database. Connect it only through a specifically scoped, authenticated bridge.
3. Keep credentials and privileged operations server-side. Never expose service-role keys, provider secrets or admin tokens in browser code.
4. Apply least-privilege permissions by module and role. Do not grant a department access to unrelated tables or user data.
5. Require human approval for publishing, payments, agreements, provider verification and other consequential actions.
6. Record the evidence and timestamp for every status change. A failed or unavailable health check must remain “Not verified” or “Blocked,” not “Connected.”
7. Do not activate, delete, replace or materially modify existing Make scenarios or production resources as part of registry maintenance.
8. Keep the module catalogue and implementation state separate: a listed department is not proof of a deployed standalone agent or production service.

## Initial audit interpretation

The existing Master Admin department list is a logical department catalogue. Its “Registered module” label should be interpreted as **catalogued**, not as a statement that the module is production-ready.

The current app source includes a mixture of implemented routes and planned catalogue entries. Route existence is evidence only for UI availability. Backend, Central AI and third-party integration statuses require separate tests and evidence.

## Rollout sequence

1. Inventory module keys, display names and route mappings from the current app.
2. Assign UI status from source inspection.
3. Verify backend status using read-only health checks and non-destructive test operations.
4. Verify Central AI and external integrations individually, without changing credentials or activating workflows.
5. Record permissions, owner and evidence.
6. Expose the registry in Master Admin as a read-only view first.
7. Add controlled status updates only after an auditable data model and authorization policy are approved.

## Explicit non-goals

This registry does not merge the Coffee application, create a new database, change existing RLS policies, activate Make scenarios, publish social content, initiate payments, deploy Workers or merge pull requests.
