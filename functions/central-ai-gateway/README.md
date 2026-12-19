# MEA BOKO Central AI Gateway

A first, isolated API foundation for routing trusted MEA BOKO app backends to a central assistant. It does not replace the existing React/Vite application, Supabase project, Make scenarios, Telegram bot, or Coffee Ethiopia infrastructure.

## Routes

- `GET /health` — public liveness check; contains no account or configuration details.
- `GET /v1/agents` — authenticated specialist-agent catalog.
- `POST /v1/dispatch` — authenticated AI request to the configured Workers AI model.

All `/v1/*` routes require `Authorization: Bearer <CENTRAL_AI_API_TOKEN>`. Dispatch accepts JSON: `{"agent":"general","message":"..."}`. Supported agents: `general`, `trade`, `marketplace`, `support`.

## Cloudflare configuration

Create a separate Worker service for this gateway; do not change the existing `mea-boko` Worker or its `wrangler.jsonc` in this foundation PR.

1. Bind Cloudflare Workers AI as `AI`.
2. Set `CENTRAL_AI_MODEL` to a model enabled in the account.
3. Set `CENTRAL_AI_API_TOKEN` as a Worker secret. Generate a unique high-entropy value and store it only in trusted server-side app environments.
4. Set `CENTRAL_AI_ALLOWED_ORIGINS` to exact trusted origins, comma-separated. Prefer server-to-server calls; never place the API token in browser JavaScript.
5. Apply Cloudflare rate limiting/WAF rules before production traffic.

## Security and boundaries

- No credentials, provider keys, database access, or external action tools are embedded in this Worker.
- User messages are not logged by the Worker.
- Input is size-limited; agent IDs are allowlisted.
- CORS is deny-by-default when an Origin header is present.
- The model is instructed not to claim external access or perform actions.
- Coffee Ethiopia remains a separate app, repository and database. Any future integration must use a separately authorized, documented API.
- Human approval remains mandatory for publishing, payments, account changes, and irreversible operations.

## Validation

Run `node --test functions/central-ai-gateway/index.test.js`. These tests exercise the request handler with mocked bindings; they do not prove a live Cloudflare deployment or provider connection.

## Status

Foundation only. No production Worker, secret, AI binding, database policy, Make scenario, Telegram bot, or app has been changed or activated.
