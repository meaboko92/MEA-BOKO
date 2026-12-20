# Make Webhook Contract Inspection — Social Approval Intake

Date: 2026-12-20
Make zone: `eu1.make.com`
Scenario: `MEA BOKO — Approved Social Post Intake (Facebook Pilot)`
Scenario ID: `9152672`
Team: `Mea's space`

## Verified configuration
- Scenario status: inactive.
- Scenario trigger: instant webhook, module `gateway:CustomWebHook`.
- The scenario contains exactly one module in the inspected flow: module 1, `Receive approved post event from MEA BOKO`.
- Module 1 is configured with webhook hook reference `4286281`.
- No downstream processing module is present.
- No Webhook Response module is present.
- No Make app connection is configured for this scenario.
- No scenario runs or incomplete executions were reported in the scenario list.

## Contract conclusion
The current scenario does not implement a processing acknowledgement. It only receives a webhook event, and it is inactive. Therefore, it cannot currently confirm successful downstream processing to the Supabase outbox.

The webhook URL and secret-bearing configuration were not retrieved or reproduced in this report.

## Safe next design
1. Keep this pilot scenario inactive.
2. Define a versioned event payload containing a stable `event_key`, `post_id`, approval-cycle identifier, and event timestamp; exclude credentials and unnecessary personal data.
3. Add the intended downstream processing path and an explicit Webhook Response module with a small acknowledgement body that echoes the event key and distinguishes accepted/processed outcomes.
4. Make the downstream action idempotent on `event_key`.
5. Use a separate staging webhook and non-production destination for tests.
6. Verify Make's response semantics: HTTP response should indicate whether the event was accepted, while a separate authenticated callback should confirm final processing if processing is asynchronous.
7. Do not activate the production pilot or enable Facebook dispatch until staging tests pass and the user approves the change.

## Disposition
Inspection only. No Make scenario, webhook, module, connection, activation state, Supabase setting, or production data was changed.
