# MEA BOKO Central AI — Algorithm Engine

## Status
Initial shared algorithm primitives, added on an isolated feature branch. This is not a deployed AI model or a production integration.

## Included
- Explainable weighted scoring and ranking
- Attribute-based buyer/seller/service matching
- Small-sample weighted demand estimate
- Human-review risk flags (never automatic fraud verdicts or account blocks)
- Unicode-aware search normalization and substring matching

## Architecture
Product modules call this shared, provider-agnostic TypeScript layer through their own authenticated server-side services. Keep Coffee Ethiopia in its separate repository/database; this package does not connect to or migrate its data.

## Required before production
1. Integrate through authenticated server-side endpoints; never expose privileged credentials in browser code.
2. Enforce per-user and per-module authorization and tenant isolation.
3. Add unit tests, input limits, telemetry with data minimization, rate limits and abuse controls.
4. Validate algorithms against representative, consented data; document bias and error rates.
5. Require human review for risk flags and prohibit sole reliance on scores for high-impact decisions.
6. Add dedicated model/provider adapters only after secret management, retention, privacy and cost controls are approved.
7. Run CI/build/security checks and review the diff before merging. No production deployment is performed by this change.

## API
See `src/mea-boko-algorithm-engine.ts` for exported TypeScript functions and types.
