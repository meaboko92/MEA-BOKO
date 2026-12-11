# MEA BOKO — Super App Foundation

React + Vite starter for the MEA BOKO modular platform.

## Development
- Node.js 20+
- `npm install`
- Copy `.env.example` to `.env` and configure the dedicated MEA BOKO backend.
- `npm run dev`
- `npm run build`

## Central AI chat configuration
The website chat reads `VITE_MEABOKO_AI_WEBHOOK_URL` at build time and sends a JSON POST request with `message`, `channel`, `conversation_id` and `user_name`.

**Security requirement:** Do not put the raw Make webhook URL in a public frontend build for production. Vite exposes `VITE_*` values in the browser bundle. Use a server-side proxy (for example, a Cloudflare Worker) with the Make webhook URL stored as a server-side secret, restrict allowed origins, validate message size and content, and configure rate limiting. The proxy must forward the expected JSON fields to the Make webhook and return a JSON response containing `reply` or `response`.

Make scenario `9133797` is the website chat receiver. It must learn a real POST payload, then be wired to the existing Central AI scenario and a webhook response module, tested end-to-end, and only then activated. Do not activate the receiver while it only has the incoming webhook trigger.

## Architecture guardrails
- MEA BOKO SUPER AI is the central intelligence layer.
- Specialist services are modules within one platform.
- MEA BOKO Coffee Ethiopia stays independent, with its own repository and database. Do not merge this Super App project into the Coffee app or apply migrations to its database.
- Never commit credentials. Authentication, database policies, admin permissions, AI execution, payments, mobile packaging and production deployment require further implementation and security review.

This is a foundation scaffold, not a production-ready application.
