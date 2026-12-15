# MEA BOKO Global Information API — Stage 2

A separate, read-only Cloudflare Worker for allowlisted public RSS feeds. It is isolated from the existing production Worker configuration.

## Endpoints

- GET /health — service health.
- GET /feeds — combined feed items.
- GET /feeds?topic=trade — topic-filtered items. Supported topics: all, world, trade, politics, religion, economy, science, resources, law, education.

## Initial publisher feeds

- UN News: https://news.un.org/feed/subscribe/en/news/all/rss.xml
- WTO: https://www.wto.org/library/rss/latest_news_e.xml
- FAO: https://www.fao.org/feeds/fao-newsroom-rss
- WHO Regional Office for Africa: https://www.afro.who.int/rss/featured-news.xml

The Worker fetches only these hard-coded HTTPS feed URLs. It does not accept arbitrary feed URLs, preventing an open proxy/SSRF endpoint. Requests are read-only, use a 10-second upstream timeout, cap XML response size, and return source attribution, original article URLs, timestamps where supplied, and publisher-feed status. Feed inclusion is not independent verification.

## Deploy separately

After review, from this directory:

    npx wrangler deploy --config wrangler.jsonc

This creates a separate Worker named mea-boko-global-information-api; it does not change the existing mea-boko Worker or its routes. Deployment requires an authorized Cloudflare login.

After deployment, configure the Super App build environment:

    VITE_GLOBAL_INFORMATION_API_URL=https://mea-boko-global-information-api.<your-workers-subdomain>.workers.dev

The front end remains in directory-only mode when this value is absent. Never put a Cloudflare API token in a VITE_* variable.

## Limits and editorial rules

RSS is publisher-controlled and may be delayed or unavailable. This release does not scrape article bodies, store articles, translate content, generate summaries, send notifications or publish to mini-apps. Political and religious coverage must remain pluralistic and non-discriminatory. Do not treat a feed headline as a verified fact. Respect publisher attribution and reuse terms.
