# MEA BOKO Global Information Hub

## Release 1: source directory

A searchable directory of original, public information sources covering international affairs, international trade, politics and diplomacy, religion and society, economics, science and public health, agriculture and mining, law, education and culture.

## Release 2: live publisher feeds

The Super App includes a read-only live-feed interface. A separate Cloudflare Worker lives at `workers/global-information-api` and provides:
- `GET /health`
- `GET /feeds`
- `GET /feeds?topic=trade`

Initial allowlisted publishers: UN News, the World Trade Organization, FAO and WHO Regional Office for Africa. The API only fetches fixed HTTPS feed URLs; it does not accept arbitrary URLs. It has request timeouts, response-size limits, source attribution, original article links, and publication dates when supplied.

The front end reads `VITE_GLOBAL_INFORMATION_API_URL`. If the variable is unset, it stays in directory-only mode. The Worker must be deployed separately using `workers/global-information-api/wrangler.jsonc`; this does not change the existing production `mea-boko` Worker. See the Worker README for deployment steps.

## Data integrity and editorial policy

A publisher feed is not independent verification. Every item must retain its publisher name, original URL and source-provided date. The interface labels feed content as not independently fact-checked. Do not invent headlines, dates, quotations, statistics or attributions. Separate reported facts from analysis and opinion. Use primary sources for laws, regulations, government decisions and trade rules.

Political and religious coverage must be pluralistic and non-discriminatory. Do not rank religions, present political opinion as fact, or generate targeted political persuasion. Require authorized human review before high-impact alerts or publication.

## Integration model

The Hub is a shared information service coordinated by MEA BOKO CENTRAL AI. Authorized mini-apps may consume relevant, reviewed information through a future authenticated shared API. Do not create separate mini-app agents or duplicate databases for each department.

MEA BOKO Coffee Ethiopia remains a separate application, repository and database. It may receive explicitly authorized trade or market information through a controlled integration; do not apply this module's migrations to the Coffee project.

## Not included in Release 2

This release does not persist article records, scrape full article bodies, translate articles, generate AI summaries, send notifications, provide admin review queues, or expose an authenticated mini-app distribution API. Those are later stages requiring access control, storage, audit history, source permissions and explicit admin roles. Do not claim that feed ingestion is fact-checking.
