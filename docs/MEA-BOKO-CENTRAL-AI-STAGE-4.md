# Stage 4 — Central AI provider gateway

## Added
- `src/central-ai/provider-adapter.ts`: server-only adapter for OpenAI and xAI chat-completions APIs.
- `workers/central-ai-assistant.ts`: authenticated Worker handler for assistant messages and bounded conversation history.
- Central AI system instructions establishing the Super App scope and separate Coffee Ethiopia boundary.

## Required Worker secrets/configuration
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `OPENAI_API_KEY` (optional until OpenAI is selected)
- `XAI_API_KEY` (optional until xAI is selected)
- `ALLOWED_ORIGIN` (set to the exact production app origin)
- Optional model overrides: `OPENAI_MODEL`, `XAI_MODEL`

Provider keys must be stored as encrypted Worker secrets, never in Vite `VITE_*` variables, Git, browser code, or chat. Do not send credentials to the assistant in conversation.

## Safety and operational limits
- Requires a valid Supabase Auth access token.
- Bounded request size, history length and message length; fixed output token cap and request timeout.
- No conversation persistence, telemetry payload logging, database reads, external tool execution, or autonomous actions.
- The provider adapter is server-only and must not be imported by frontend code.
- Add edge rate limiting, cost budgets, abuse monitoring, privacy/retention policy and an exact allowed origin before launch.

## Not yet completed
- This Worker is a separate handler and is not deployed or wired to the current static-assets Wrangler configuration.
- No provider keys have been configured and no live provider call has been tested.
- No Telegram, Make, Supabase data or app UI connection is active.
- CI, build and Worker runtime tests remain required.
