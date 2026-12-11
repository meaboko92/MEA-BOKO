# MEA BOKO — Super App Foundation

React + Vite starter for the MEA BOKO modular platform.

## Development
- Node.js 20+
- `npm install`
- Copy `.env.example` to `.env` and configure a **dedicated MEA BOKO backend**.
- `npm run dev`
- `npm run build`

## Cloudflare Pages deployment
Connect this repository (`meaboko92/MEA-BOKO`) to Cloudflare Pages using Git integration:
- Production branch: `main`
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: leave blank (use the repository root)

The Vite config uses `/` for Cloudflare Pages and retains `/MEA-BOKO/` when building in GitHub Actions for GitHub Pages. Once Git integration is connected, pushes to `main` trigger deployments automatically.

## Architecture guardrails
- MEA BOKO SUPER AI is the planned central intelligence layer.
- Specialist services are modules within one platform.
- MEA BOKO Coffee Ethiopia stays independent, with its own repository and database. Do not merge this Super App project into the Coffee app or apply migrations to its database.
- Never commit credentials. Authentication, database policies, admin permissions, AI execution, payments, mobile packaging and production deployment require further implementation and security review.

This is a foundation scaffold, not a production-ready application.
