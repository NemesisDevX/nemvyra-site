# Deploy

Hosted on Cloudflare Pages, connected to this repository through the Cloudflare
GitHub App. Production branch: `main`.

- Build command: none (static HTML at the repository root)
- Build output directory: `/`
- Functions: `functions/api/waitlist.js` (`POST /api/waitlist`)
- D1 binding: `DB` -> database `nemvyra-waitlist`
- Secret required: `TURNSTILE_SECRET` (Turnstile widget `nemvyra-waitlist`)
- Schema: `schema.sql`

Every push to `main` triggers a production deployment. Pull requests and other
branches get preview deployments.
