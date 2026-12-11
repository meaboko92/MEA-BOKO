# MEA BOKO — Super App Foundation

React + Vite starter for the MEA BOKO modular platform.

## Development
- Node.js 20+
- `npm install`
- Copy `.env.example` to `.env` and configure a **dedicated MEA BOKO backend**.
- `npm run dev`
- `npm run build`

## Architecture guardrails
- MEA BOKO SUPER AI is the planned central intelligence layer.
- Specialist services are modules within one platform.
- MEA BOKO Coffee Ethiopia stays independent, with its own repository and database. Do not merge this Super App project into the Coffee app or apply migrations to its database.
- Never commit credentials. Authentication, database policies, admin permissions, AI execution, payments, mobile packaging and production deployment require further implementation and security review.

This is a foundation scaffold, not a production-ready application.
