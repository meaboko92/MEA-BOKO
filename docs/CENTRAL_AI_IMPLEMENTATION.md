# MEA BOKO CENTRAL AI — Implementation Foundation

## Delivery scope

This feature branch introduces the first server-side Central AI gateway. It does not replace the existing app shell, modules, databases, bots, Make scenarios, or deployment configuration.

## Architecture

- **Central AI gateway:** Supabase Edge Function at `supabase/functions/mea-boko-central-ai`.
- **Authentication:** every request must carry a valid Supabase Auth access token. The function verifies the token with Supabase Auth before calling a model provider.
- **Model provider:** OpenAI by default; xAI/Grok can be selected through server-side environment configuration.
- **Secrets:** provider API keys remain in Supabase Edge Function secrets. They must never be added to Vite environment variables, browser code, or Git.
- **Data boundary:** this first phase is stateless and does not query or mutate business tables. COFDEE / MEA BOKO Coffee Ethiopia remains independent.
- **Actions:** no external tools are enabled in this initial gateway. Repository writes, deployments, publishing, payments, and customer-record changes remain outside its authority until separately implemented with role checks, audit logging, and approval gates.

## Supabase Edge Function configuration

Deploy the function from the repository root using the Supabase CLI after reviewing the branch:

```bash
supabase functions deploy mea-boko-central-ai
```

Configure secrets in the Supabase project (never commit their values):

- `OPENAI_API_KEY` — required when using OpenAI.
- `XAI_API_KEY` — required when using xAI.
- `CENTRAL_AI_PROVIDER` — optional; `openai` (default) or `xai`.
- `OPENAI_MODEL` — optional; defaults to `gpt-4o-mini`.
- `XAI_MODEL` — optional; defaults to `grok-3-mini`.
- `CENTRAL_AI_ALLOWED_ORIGINS` — optional comma-separated exact browser origins. If omitted, CORS allows all origins; authentication is still required.
- Supabase supplies `SUPABASE_URL` and the publishable/anon key in the Edge Function environment. The function does not require the service-role key.

## Request contract

POST JSON:

```json
{
  "messages": [
    { "role": "user", "content": "Help me plan a marketplace launch." }
  ]
}
```

The caller must send `Authorization: Bearer <Supabase access token>`. The response contains `answer`, `provider`, and `model`. Requests are limited to 12 messages, 6,000 characters per message, 1,200 model output tokens, and a 30-second provider timeout.

## Rollout checklist

- [ ] Review this feature branch and run the existing Vite build.
- [ ] Confirm the Supabase project and its Edge Function secret configuration.
- [ ] Deploy the function to a non-production/test environment first.
- [ ] Test authenticated, unauthenticated, malformed, timeout, and provider-error cases.
- [ ] Add the chat UI and verify the session flow.
- [ ] Add specialist tools only behind server-side authorization and human approval for consequential actions.
- [ ] Open a pull request; do not merge or deploy production without owner approval.

## Existing integrations

- GitHub remains the source repository.
- Cloudflare Worker deployment remains configured by the existing workflow and is not changed by this phase.
- Supabase remains the application database and authentication provider.
- Make and Telegram workflows are preserved; reconnect and scenario permissions must be verified before modifying or activating them.
- The Coffee Ethiopia app and its data remain separate.
