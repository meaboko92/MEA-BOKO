# MEA BOKO Social Video Workflow — Integration Contract

This stage adds the orchestration contract for the Social Video Studio. It is designed to sit under MEA BOKO Central AI and follow the master navy, gold and white brand.

## Included
- Provider interface for cost estimation, job submission and status polling.
- A project lifecycle from draft and review through generation, rendered output and separately approved publication.
- Rights and consent declarations for source footage, identifiable people and voices, music and other assets.
- A user-approved spending ceiling checked before generation.
- A strict state-transition guard. A rendered video cannot be published until a person explicitly approves publication.
- A prompt builder that sets language, audience, topic and brand direction without asking the provider to imitate a real person or fabricate factual claims.

## Not connected yet
No paid video provider has been selected or connected. No provider credentials, social OAuth tokens, uploads, database migrations, UI, rendering, or publishing are added by this contract. The adapter must be implemented server-side; secrets must never be placed in Vite client variables. The UI must show provider, estimated cost, final cost, job status and a preview before approval.

## Required integration sequence
1. Select a video provider and verify its API, pricing, supported regions, output formats and content rules.
2. Implement its adapter in a server-side function; store credentials as server secrets.
3. Persist projects and provider job IDs in the approved MEA BOKO database after reviewing the existing schema and access policies.
4. Add authenticated upload handling and private asset storage with retention and deletion controls.
5. Add a user interface for script/storyboard review, budget approval, generation progress and preview.
6. Add platform-specific export validation and official OAuth/API integrations.
7. Require a separate human approval for every destination before publishing.

Do not change production configuration, existing databases, social accounts or the separate MEA BOKO Coffee Ethiopia app as part of this stage.
