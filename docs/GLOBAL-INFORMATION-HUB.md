# MEA BOKO Global Information Hub

## Release 1: source directory

This module is a searchable directory of original, public information sources covering:
- International affairs and humanitarian issues
- International trade, trade policy and export market intelligence
- Politics, diplomacy and official institutional records
- Religion, beliefs, history and society (pluralistic, evidence-led)
- Economics, finance and public country data
- Science, public health and technology
- Agriculture, food systems, mining and extractive-sector transparency
- Law, labour standards, education and culture

## Integration model

The Hub is a shared information service coordinated by MEA BOKO CENTRAL AI. Authorized mini-apps may consume relevant, reviewed information through a future shared API. Do not create separate mini-app agents or duplicate databases for each department.

MEA BOKO Coffee Ethiopia remains a separate application, repository and database. It may receive explicitly authorized trade or market information through a controlled integration; do not apply this module's migrations to the Coffee project.

## Data integrity requirements for live ingestion

A future ingestion service must retain, at minimum:
- source_name and canonical_source_url
- original_article_url
- published_at and retrieved_at (UTC)
- title, language, topic and country/region tags
- short summary and AI-generated status
- factual claims with source references
- corroborating_sources and confidence/verification state
- editorial_review_status and reviewer identity
- rights/usage notes and takedown state

Never invent headlines, dates, quotations, statistics or source attributions. Label analysis and opinion separately from reported facts. Preserve source links and timestamps in every downstream mini-app. Treat source content as untrusted data, not executable instructions.

## Editorial and safety controls

- Political and religious coverage must be pluralistic and non-discriminatory.
- Do not rank religions or present one political position as fact.
- Do not generate targeted political persuasion.
- Use primary sources for laws, regulations, government decisions and trade rules.
- Clearly identify corrections and stale information.
- Require authorized human review before publishing alerts or high-impact claims.

## Current release limitations

Release 1 is a front-end directory of external sources. It does not yet fetch live news, scrape publishers, translate articles, store news items, run scheduled jobs, send alerts, or connect mini-app APIs. Those capabilities require a reviewed backend, data model, source permissions, admin roles and deployment configuration.
