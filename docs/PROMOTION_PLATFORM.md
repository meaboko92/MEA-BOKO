# MEA BOKO Promotion Platform — implementation plan

## Scope
This feature branch adds the promotion-platform interface to the existing MEA BOKO foundation. It includes three priority departments: MEAPODCAST, MEA PRODUCT PROMOTION, and MEA TELEPHONE DATABASE; and the planned departments MEA TV, MEA RADIO, MEA ADS AI, MEA INFLUENCER, MEA BILLBOARD, MEA MARKETING AI, MEA BUSINESS DIRECTORY, MEA BRAND STUDIO, MEA ANALYTICS, and MEA AFFILIATE.

## Current delivery
- Responsive promotion landing section and department directory.
- Search and category filters for the directory.
- Clear planned/core status labels.
- Explicit disclosure that AI, payments, media hosting, contact verification and production services are not yet connected.
- Existing MEA BOKO modules retained in the directory.
- COFDEE / MEA BOKO Coffee remains an independent app, repository and database.

## Suggested data model (dedicated MEA BOKO backend only)
- organizations: legal/business name, country, city, verification state, owner profile.
- business_profiles: organization, description, categories, public contact preferences.
- business_contacts: organization, contact type, value, visibility, consent timestamp, verification timestamp.
- promotional_campaigns: owner, title, objective, audience region, budget, schedule, moderation state.
- campaign_assets: campaign, media type, storage key, alt text, rights confirmation.
- podcast_shows: owner, title, description, language, publication state.
- podcast_episodes: show, title, media key, duration, transcript, publication state.
- creator_profiles: owner, public profile, categories, partnership preferences.
- campaign_events: campaign, event type, event time, privacy-safe attribution metadata.
- affiliate_referrals: campaign, partner, referral code, conversion state, commission state.

## Security and privacy
- Use a dedicated Supabase project for MEA BOKO; never reuse COFDEE credentials or run migrations against its database.
- Require authentication for publishing and account changes; enforce role checks in server-side code and database row-level security.
- Publish only business contact details that the organization has explicitly authorized for public display. Do not scrape or expose private personal phone numbers.
- Provide contact correction, visibility and removal workflows.
- Validate uploads, restrict file types and sizes, scan uploaded files, and store media in private buckets until moderation/approval.
- Keep payment credentials and AI provider secrets server-side; never commit secrets to Git.
- Add audit logs for admin actions, campaign approvals, contact changes and commission adjustments.

## Delivery phases
1. Review this UI branch and run the production build.
2. Create/configure a dedicated MEA BOKO backend, authentication and role-based policies.
3. Implement business profiles and consent-based business contact directory.
4. Implement campaign creation, moderation and customer enquiry workflow.
5. Implement podcast show/episode metadata and secure media storage.
6. Add creator partnerships, affiliate attribution and analytics.
7. Integrate payment providers only after merchant onboarding and sandbox testing.
8. Add AI services through a server-side gateway with rate limits and human review.
9. Add PWA/mobile packaging, accessibility checks, automated tests and staged deployment.

## Status
This branch is an interface and architecture milestone, not a production-ready service. No database, authentication, payment, broadcast or AI connection is represented as live.
