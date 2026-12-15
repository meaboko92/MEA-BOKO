# Central AI Edge Function — Phase 1

## What this adds

`mea-boko-central-ai` is a Supabase Edge Function for the MEA BOKO Super App. It verifies the caller's Supabase session with Auth, validates a department-scoped request, and calls the AI provider from the server. Provider credentials are never sent to the browser.

This first endpoint is text-only. It has no tools for publishing, payments, messaging, account changes, database writes, signing, or deployment. It must not be treated as an execution agent.

## Deploy when ready

From the Super App repository, deploy only this function:

```sh
supabase functions deploy mea-boko-central-ai
```

Configure the provider key as a Supabase Edge Function secret using the Supabase dashboard, or from a trusted local terminal:

```sh
supabase secrets set OPENAI_API_KEY
supabase secrets set OPENAI_MODEL
supabase secrets set CENTRAL_AI_ALLOWED_ORIGINS
```

Set the secret values through the CLI's secure prompt or dashboard; never paste secret values into GitHub files, source code, or this chat. `OPENAI_MODEL` is optional and defaults to `gpt-4o-mini`. `CENTRAL_AI_ALLOWED_ORIGINS` is an optional comma-separated allowlist of exact app origins. If omitted, the function still requires a valid, confirmed Supabase user session; configure the allowlist before production use.

The function uses the Supabase project environment's `SUPABASE_URL` and `SUPABASE_ANON_KEY` to verify the user's token. It does not use the service-role key.

## Request

Send a POST to:

`https://YOUR_PROJECT_REF.supabase.co/functions/v1/mea-boko-central-ai`

Headers:
- `Authorization: Bearer <current Supabase access token>`
- `apikey: <Supabase publishable/anon key>`
- `Content-Type: application/json`

JSON body:

```json
{
  "department_id": "business",
  "language": "auto",
  "message": "Help me draft a business plan."
}
```

The caller must be signed in and have a confirmed email. Messages are limited to 4,000 characters. Department IDs are checked against the Central AI department registry.

## Response and limitations

Success returns `answer`, `request_id`, and `department_id`. Errors are sanitized and do not expose provider responses or credentials.

This is an initial authenticated AI endpoint, not the complete production security layer. Before production rollout, add distributed rate limiting and usage budgets, persistent audit events, abuse monitoring, data-retention rules, and integration-specific authorization. Do not connect write-capable tools until the approval center is implemented and tested.

## Separation boundary

This function belongs only to the MEA BOKO Super App Supabase project. It does not modify or deploy anything in the separate MEA BOKO Coffee Ethiopia project.
