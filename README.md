# GASKEN website

Static site served by a Cloudflare Worker (`gasken-site`), test domain `gasken.ultranova.app`.

- `public/` – the pages (plain HTML/CSS; edit directly).
- `src/index.js` – serves the pages and handles `POST /api/quote` from the quote form.
- Quote requests are forwarded as JSON to `CRM_WEBHOOK_URL` when it is set (Worker variable). Until then they are only logged.

Deploy: `npx wrangler deploy`, or connect this repo in Cloudflare (Workers & Pages → Create → Import a repository) so every push deploys.
