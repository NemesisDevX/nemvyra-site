# Deploy

Hosted on Cloudflare Pages, connected to this repository through the Cloudflare
GitHub App. Production branch: `main`.

- Build command: none (static HTML at the repository root)
- Build output directory: `/`
- Functions:
  - `functions/api/waitlist.js` (`POST /api/waitlist`)
  - `functions/api/session.js` (`/api/session`)
- D1 binding: `DB` -> database `nemvyra-waitlist`
- Schema: `schema.sql` (`web_sessions` is also created idempotently by the session function)
- Secret required for the legacy waitlist endpoint: `TURNSTILE_SECRET`

## Web account activation

The account page is intentionally fail-closed. `GET /api/session` returns
`{"enabled":false}` and sign-in/start returns 503 until **all** of these
production bindings are present in the Cloudflare Pages project:

- `DB`: the existing D1 binding above
- `GOOGLE_CLIENT_ID`: Google OAuth Web-client ID configured for
  `https://nemvyra.com/api/session?op=callback`
- `GOOGLE_CLIENT_SECRET`: secret for that same Web client
- `NEMVYRA_ORIGIN`: exactly `https://nemvyra.com`

The OAuth client must use PKCE-capable Web application settings. The function
uses the authorization-code flow with S256, verifies state, exchanges the code
server-side, requests only `openid profile`, stores no Google access token, and
stores only a SHA-256-derived session key plus `sub`, display name, and expiry in
D1. A session lasts at most one hour.

One-time operator setup after creating the Google client:

1. Add the three Google/origin values to the Cloudflare Pages production
   environment. Do not commit them.
2. Apply `schema.sql` to `nemvyra-waitlist` (or let the first function request
   create `web_sessions` idempotently).
3. Deploy the commit, confirm `GET https://nemvyra.com/api/session` changes
   from `{"enabled":false}` to an enabled response, then perform one real Google
   sign-in, expiry, logout, and cancellation check in a browser.
4. Record that evidence before calling web sign-in active. Desktop application
   sign-in remains separate and is not enabled by this web session.

Every push to `main` triggers a production deployment. Pull requests and other
branches get preview deployments.
