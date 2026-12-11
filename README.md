# MEA BOKO — Super App Foundation

React + Vite starter for the MEA BOKO modular platform.

## Development
- Node.js 20+
- `npm install`
- Copy `.env.example` to `.env` and configure a **dedicated MEA BOKO backend**.
- `npm run dev`
- `npm run build`

## Cloudflare deployment

This repository supports deployment as a Cloudflare Worker serving Vite-built static assets. The root-level `wrangler.jsonc` points Wrangler at `./dist` and enables single-page-app fallback for client-side routes.

For the Cloudflare Workers Builds project connected to this repository, configure:
- Production branch: `main`
- Root directory: repository root (blank or `/`)
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

Do not leave the build command as `None`. Do not use `wrangler deploy` without first building the Vite output. The Wrangler config's `name` must match the intended Cloudflare Worker name; if the existing Worker has a different name, update `name` in `wrangler.jsonc` to that exact Worker name before deploying.

GitHub Pages remains supported separately by the existing Actions workflow. It uses the `/MEA-BOKO/` Vite base path when running in GitHub Actions; Cloudflare uses the site root.

## Architecture guardrails
- MEA BOKO SUPER AI is the planned central intelligence layer.
- Specialist services are modules within one platform.
- MEA BOKO Coffee Ethiopia stays independent, with its own repository and database. Do not merge this Super App project into the Coffee app or apply migrations to its database.
- Never commit credentials. Authentication, database policies, admin permissions, AI execution, payments, mobile packaging and production deployment require further implementation and security review.

This is a foundation scaffold, not a production-ready application.
