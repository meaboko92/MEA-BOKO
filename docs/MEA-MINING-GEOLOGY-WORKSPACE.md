# MEA MINING AI — Geological Project & Sample Workspace

## Purpose

This document defines the next implementation stage for MEA MINING AI inside the MEA BOKO SUPER APP. It is a design contract only: it does not create database tables, enable storage, connect instruments, or change production services.

## Core workspaces

1. **Projects** — project code, display name, mineral commodity (as user-entered classification), jurisdiction, permitted administrative location, operator, licence reference/status, lifecycle status, created/updated timestamps.
2. **Survey datasets** — project link, survey type, instrument manufacturer/model, source filename, file format, collection date, units, coordinate reference system, calibration metadata, provenance, import status and reviewer notes.
3. **Samples** — unique sample code, project link, sample type, collection date, submitter, location reference, custody status, seal/reference number and notes. Avoid storing precise sensitive site coordinates in broadly accessible records.
4. **Laboratory results** — sample link, laboratory name, certificate reference, method as reported by the lab, analyte/result/unit/detection-limit fields, report attachment reference, received date, verification status and reviewer.
5. **Documents & reports** — project link, document type, version, source references, author, review status, approved-by and timestamps. AI-generated summaries must retain links to their source records and be marked as drafts until reviewed.
6. **Audit events** — actor, action, entity type/id, timestamp, request correlation ID and non-sensitive change summary.

## Suggested relational model

- `mining_projects`
- `mining_survey_datasets`
- `mining_samples`
- `mining_sample_custody_events`
- `mining_laboratory_results`
- `mining_documents`
- `mining_review_events`
- `mining_audit_events`

Use UUID primary keys, UTC timestamps, explicit project foreign keys, created_by/updated_by fields, and soft-archive fields where appropriate. Use database constraints for required identifiers and uniqueness (for example, sample code unique within a project).

## Access control and data handling

- Require authenticated users; no anonymous access to project records or private documents.
- Apply Supabase Row Level Security to every table and Storage policy to every private bucket.
- Scope access by organization membership and project role: owner/admin, project manager, geologist, laboratory reviewer, environmental reviewer, read-only auditor.
- Keep private certificates and project files in private object storage; issue short-lived signed URLs only after authorization.
- Never place service-role credentials or vendor API secrets in browser code.
- Log access-sensitive mutations and review/approval actions without copying confidential document contents into audit logs.
- Treat uploaded files as untrusted data. Validate file type, size, ownership and parsing limits server-side before any persistent storage or processing.
- Do not expose exact coordinates, licence documents or commercially sensitive survey data to public search.

## Data workflow

1. Create or select a project.
2. Register a survey or sample batch and record provenance.
3. Import supported exports into a quarantine/validation state.
4. Run structural checks and display warnings; do not silently alter source values.
5. Link laboratory certificates and reported results to sample IDs.
6. Allow a qualified reviewer to annotate and approve records.
7. Generate a draft report with explicit source links, data coverage and unresolved warnings.
8. Preserve review history and export a traceable report package.

## Equipment integration contract

A device adapter must be specific to a verified manufacturer/model and documented interface (vendor API/SDK, approved file export, or supported protocol). Each adapter must declare supported firmware, formats, units, coordinate conventions, calibration metadata, error handling and test fixtures. The generic file reader is not evidence of live hardware connectivity.

## AI boundaries

AI may classify document types, extract candidate metadata, summarize imported tables, identify missing fields and draft reports with citations to source records. It must not certify mineral identity, assay validity, reserves/resources, economic viability, engineering designs, environmental compliance or legal permit status. All consequential interpretations require review by qualified professionals and relevant authorities.

This platform scope is mineral-industry data management and geological study only. It does not include explosive-ordnance or landmine detection, identification, locating or handling functions.

## Acceptance criteria for this stage

- Project and sample records have stable unique identifiers and project-level access control.
- Sample custody changes are append-only events with actor and timestamp.
- Lab results retain original units, reported method and certificate reference.
- Imported source files are preserved unchanged; normalized data is stored separately.
- Draft AI reports link to every source record and visibly state review status.
- RLS and private Storage policies are tested with users from different organizations and roles.
- Automated tests cover validation, access isolation, audit events and import failure cases.

## Implementation sequence

1. Add authenticated UI routes and project/sample list/detail views using mock data only.
2. Review the schema and RLS policies before applying any Supabase migration.
3. Implement migrations and policies in a non-production environment only after approval.
4. Add private document storage and sample/lab workflows.
5. Add professional review and traceable report generation.
6. Add individual instrument adapters only after vendor interface and test files are confirmed.
