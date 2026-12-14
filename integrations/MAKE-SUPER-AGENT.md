# Make Integration — MEA-BOKO SUPER AGENT

## Target architecture
MEA-BOKO SUPER AGENT is the central orchestration layer. Make provides automation workflows and callable tools; it is not the sole source of truth for business data.

## Required connection recovery
The current ChatGPT Make connector reports an expired connection and the error "Requested scopes are not allowed for connector." No Make scenario changes or activation are confirmed until the connection is restored.

Recovery:
1. In ChatGPT, open Settings → Apps/Plugins (label may vary) and select Make.
2. Choose reconnect. If the same scope error appears, stop retrying repeatedly.
3. Check whether the Make connector is enabled and permitted by the ChatGPT workspace/account administrator.
4. Re-authorize only the requested Make permissions through the official connection screen. Never paste API keys or passwords into chat.
5. Return to ChatGPT and verify Make can list the intended team and scenarios.

## Planned workflow groups
- Central AI request gateway and response
- Telegram bot gateway
- Website and marketplace leads
- CRM and supplier/buyer follow-up
- Brand and marketing content approvals
- Operations alerts and reporting

## Agent safety and reliability
- Give the agent only the tools required for each task.
- Use deterministic modules for fixed routing, validation and notifications.
- Use an AI agent only where judgment or tool selection is needed.
- Require human approval before publishing public content, changing payment settings, issuing refunds, or making irreversible business changes.
- Keep API keys in Make connections or secret stores, never in source files.
- Log requests, outcomes and errors; return a synchronous webhook response when the caller expects one.

## Activation checklist
- [ ] Reconnect Make successfully
- [ ] Identify the correct Make organization/team
- [ ] Audit existing MEA-BOKO scenarios before editing
- [ ] Confirm AI provider connection and model
- [ ] Attach approved scenario tools to the central agent
- [ ] Add webhook response mapping where synchronous replies are expected
- [ ] Test with non-production data
- [ ] Enable scenarios only after successful tests
