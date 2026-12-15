# MEA BOKO Social Platform Integration Plan

Branch: feature/mea-boko-central-ai-foundation

This document records the integration boundary for the Social Media Department. Listing a platform in the UI is not proof that an account is connected. The workspace must show Connected only after successful provider OAuth/API verification and a persisted connection record.

## Requested platforms

| Platform | Workspace key | Integration route | Minimum prerequisites |
|---|---|---|---|
| YouTube | youtube | Google OAuth 2.0 and YouTube Data API | Google Cloud project, OAuth consent configuration, approved scopes, channel owner consent |
| TikTok | tiktok | TikTok Login Kit / Content Posting API | TikTok developer app, approved products/scopes, creator authorization and posting eligibility |
| X (Twitter) | x | X OAuth 2.0 with PKCE and X API | Developer project/app, OAuth callback, API access tier and scopes |
| WhatsApp Business | whatsapp_business | Meta WhatsApp Business Platform Cloud API | Meta Business portfolio, WhatsApp Business Account, business phone number, app/webhook setup, required permissions and message-template approval where applicable |
| WeChat | wechat | WeChat Open Platform / Official Account APIs | Verified developer account or Official Account, app credentials, approved API permissions and callback/domain configuration |
| Linktree | linktree | Provider-supported API or approved partner integration; otherwise safe outbound management link | Linktree account and documented API/partner access for requested operations |

Existing workspace entries also include Facebook, Instagram, Telegram and LinkedIn.

## Security and consent requirements

- Use OAuth authorization-code flow with state validation; use PKCE where supported.
- Keep provider client secrets and refresh/access tokens on the server only (Supabase Edge Function secrets or an approved secret manager). Never place them in Vite variables, browser storage, GitHub source, chat, or logs.
- Store encrypted tokens server-side, scope each connection to the authenticated MEA BOKO owner/admin, and support disconnect/revoke.
- Request minimum scopes. Display provider, account identity, granted scopes, expiry/health and last verification time.
- Do not label an account connected until a provider API call verifies it.
- Publishing and outbound WhatsApp messaging remain disabled until the account owner explicitly authorizes the action and the MEA BOKO approval workflow is satisfied.
- WhatsApp messaging must follow opt-in, approved template and applicable platform policy requirements. Do not use bulk unsolicited messaging.
- Do not scrape Linktree or automate its website as a substitute for an official supported API.
- Respect provider rate limits, content rules, privacy terms, and data retention requirements.

## Implementation sequence

1. Register/verify provider developer apps and callback URLs.
2. Add server-side OAuth start/callback handlers and token encryption/rotation.
3. Create or validate a private social_provider_connections table with row-level security; tokens must never be readable by browser clients.
4. Add provider-specific account verification and disconnect flows.
5. Test with a sandbox/test account and confirm account identity/scopes.
6. Enable content publishing one platform at a time after explicit owner approval and compliance checks.

## Current state

The Social Media workspace currently supports drafts, approval queues and a connection-status display. This branch update adds WhatsApp Business, WeChat and Linktree to its platform catalog. It does not complete OAuth, connect any real social account, or enable publishing. Existing Make/Zernio references are not evidence of an active provider connection.
