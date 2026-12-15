# YouTube channel integration — phase 1

## Scope

This phase prepares the MEA BOKO Social Media module for an official YouTube connection. It does not connect an account, store a token, upload a video, or change production.

The Coffee Ethiopia application remains separate.

## Provider setup

1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a Google Cloud project owned by the MEA BOKO administrator.
3. Enable **YouTube Data API v3** for that project.
4. Configure the OAuth consent screen with the correct organization/app identity and support contact.
5. Create an OAuth 2.0 **Web application** client.
6. Add only the exact callback URL configured by the deployed MEA BOKO OAuth callback function. Do not guess a callback URL or use a frontend route as a substitute.
7. Keep the OAuth client secret in Supabase Edge Function secrets. Never commit it to GitHub, put it in Vite environment variables, or paste it into ChatGPT.

Official references:
- [YouTube Data API overview](https://developers.google.com/youtube/v3)
- [Google OAuth 2.0 for web server applications](https://developers.google.com/identity/protocols/oauth2/web-server)
- [YouTube API Services policies](https://developers.google.com/youtube/terms/developer-policies)

## Required implementation before account connection

- Add a server-side OAuth start and callback flow using Google authorization-code exchange.
- Generate and validate a cryptographically random state value; bind it to the signed-in MEA BOKO user and expire it quickly.
- Request minimum scopes first: `openid`, `email`, `profile`, and read-only YouTube channel access (`https://www.googleapis.com/auth/youtube.readonly`).
- Store refresh/access tokens only server-side, encrypted at rest; never return tokens to the browser.
- Add per-user connection ownership, provider account/channel ID, granted scopes, expiry, revocation and connection status.
- Add row-level security so users can see only their own connection metadata. Service credentials must never be exposed to client code.
- Verify the channel identity through the YouTube API before showing **Connected**.
- Add disconnect/revoke and token-refresh handling, audit events, rate limits and error handling.
- Add a separate, explicit publishing scope and approval flow only after read-only connection is tested. Do not request upload permissions in the first consent step.

## Acceptance checks

- OAuth state mismatch, expired state, missing code, denied consent and token-exchange errors fail closed.
- No access or refresh token appears in browser responses, logs, source files or database rows readable by ordinary users.
- A successful connection displays the verified channel identity and granted scopes.
- Disconnect revokes the provider grant where supported and marks the connection disconnected.
- No upload or publish action is available during read-only phase.

## Status

**Phase 1 documentation only.** No Google Cloud project, OAuth client, callback endpoint, Supabase schema, secret, or live channel connection has been configured by this commit. Account authorization must be completed by the account owner in Google's consent flow.
