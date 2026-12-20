# Social Approval Intake — Staging Build Status

Date: 2026-12-20
Scenario: MEA BOKO — Social Approval Intake (STAGING)
Make scenario ID: 9305369
Team: private staging team

## Implemented and verified

- Existing generic custom webhook trigger retained as module 1.
- Added `gateway:WebhookRespond` as module 2, directly after the trigger.
- Response status: HTTP 202 Accepted.
- Response body:
  `{"accepted":true,"environment":"staging","message":"Event received for staging review; no publishing action was performed."}`
- Scenario is inactive. It has not been activated.
- Scenario has no external app connections and no Facebook publishing module.
- Reusable Make data structure created: `MEA BOKO Social Approval STAGING Event` (Make data structure ID 773310).
- Data structure fields: `event_key`, `event_type`, `post_id`, `approval_cycle`, `environment`.

## Not yet verified / outstanding

- The custom webhook's actual payload schema has not been learned from a valid JSON POST.
- The reusable data structure has not been confirmed as attached to the custom webhook. Do not treat its creation as webhook schema binding.
- No end-to-end POST test has been completed.
- No event validation, persistence, retry, or Make acknowledgement callback has been implemented.
- No production scenario, Supabase object, Facebook setting, or deployment was changed.

## Safe next sequence

1. Send a non-sensitive JSON POST to the staging webhook while Make is in webhook learning mode:
   ```json
   {
     "event_key": "staging-test-001",
     "event_type": "social_post_approved",
     "post_id": "test-post-001",
     "approval_cycle": "test-cycle-001",
     "environment": "staging"
   }
   ```
2. Inspect the detected webhook data structure.
3. Add validation against the five required fields and ensure `environment` is `staging`.
4. Return 400 for invalid requests and 202 for valid staging receipts, using the webhook response module.
5. Test the valid and invalid payloads. Keep the scenario inactive until the tests and a human review are complete.
6. Only then prepare the GitHub PR and consider any Supabase integration. Production publishing remains disabled.

## Safety boundary

This staging intake only acknowledges receipt. It must not publish, dispatch to Facebook, or call production endpoints. Secrets and the webhook URL are intentionally excluded from this document.
