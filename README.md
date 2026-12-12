# MEA BOKO — Super App Foundation

React + Vite starter for the MEA BOKO modular platform.

## Development
- Node.js 20+
- `npm install`
- Copy `.env.example` to `.env` and configure a **dedicated MEA BOKO backend**.
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in local and Cloudflare build environments. Use only the publishable key in browser builds; never expose a service-role/secret key.
- `npm run dev`
- `npm run build`

## Cloudflare deployment

This repository supports deployment as a Cloudflare Worker serving Vite-built static assets. The root-level `wrangler.jsonc` points Wrangler at `./dist` and enables single-page-app fallback for client-side routes.

The repository includes a self-contained `npm run deploy` command. It always builds the Vite app first, then runs Wrangler against the root `wrangler.jsonc` configuration.

For the Cloudflare Workers Builds project connected to this repository, configure:
- Production branch: `main`
- Root directory: repository root (blank or `/`)
- Build command: leave blank / `None`
- Deploy command: `npm run deploy`

The deploy script runs `npm run build` before `npx --yes wrangler@latest deploy`, so the `dist/` directory exists even when Cloudflare's separate build-command field is set to `None`. Do not replace the deploy command with `npx wrangler deploy`, because that skips the Vite build. The Wrangler config's `name` must match the intended Cloudflare Worker name; if the existing Worker has a different name, update `name` in `wrangler.jsonc` to that exact Worker name before deploying.

GitHub Pages remains supported separately by the existing Actions workflow. It uses the `/MEA-BOKO/` Vite base path when running in GitHub Actions; Cloudflare uses the site root.

## Architecture guardrails
- MEA BOKO SUPER AI is the planned central intelligence layer.
- Specialist services are modules within one platform.
- MEA BOKO Coffee Ethiopia stays independent, with its own repository and database. Do not merge this Super App project into the Coffee app or apply migrations to its database.
- Never commit credentials. Authentication, database policies, admin permissions, AI execution, payments, mobile packaging and production deployment require further implementation and security review.

The Digital Agreement module currently saves private drafts for the signed-in owner and records append-only draft activity. Its signature pads remain local draft inputs only; identity verification, authenticated multi-party signing, signed-PDF generation and legal enforceability are not implemented. An adult authorized representative and qualified local legal review are required before any real contract signing.\n\nThis is a foundation scaffold, not a production-ready application.
