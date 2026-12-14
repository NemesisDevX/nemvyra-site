# Nemvyra unified account — production integration contract

**Current public status: INACTIVE (PRODUCTION NO-GO until external OAuth, HTTPS hosting, TLS PostgreSQL & Resend are provisioned).**  
The `/account/` page remains safely disabled on live `nemvyra.com` (`noindex`, 4 disabled sign-in controls, 0 `<form>` elements, 0 network calls on default load). It never stores passwords, never writes tokens to `localStorage`/`sessionStorage`, and never touches the Cloudflare D1 `/api/waitlist` database.

## Implemented Non-Dev `AUTH_MODE=jwks` Identity Architecture (`NemesisDevX/nemvyra-native` PR #49 + `/assets/account-bridge.js`)
1. **Desktop Launch (`ELVEYRA`):** `elveyra-cloud-bridge.exe` (`nemvyra.native_account_ipc.v1`) restores DPAPI sessions non-blockingly and offers **Continue with Google**, **Continue with Email**, or discreet **Continue Offline** for local workspaces.
2. **Separated Callbacks & Real Production OIDC/PKCE S256:**
   - **Desktop (`ELVEYRA`):** Uses ephemeral `http://127.0.0.1:<port>/callback`, PKCE `S256`, `state`, and `nonce`, exchanging live OIDC authorization codes via `POST /v1/auth/oidc/exchange` (routed automatically when `mode == "oidc_live"`).
   - **Website (`/account/`):** Uses its own HTTPS origin callback (`window.location.origin + "/account/"`, strictly validated against `CORS_ALLOWED_ORIGINS`), sends `state` + `nonce` + `code_verifier` to `POST /v1/auth/oidc/exchange`, and receives an **`HttpOnly` rotating refresh cookie** (`__Host-nemvyra_rt; Secure; Path=/; SameSite=None` in production HTTPS) with `credentials: "include"` so sessions persist across page reloads with zero tokens exposed to browser storage.
3. **Asymmetric Ed25519 Session JWTs & Instant Revocation:** Both Google OIDC and Resend Email OTP issue short-lived `EdDSA` session JWTs (`sid`-bound to `auth_sessions` in PostgreSQL) and rotating `nvr_rt_*` refresh tokens. Logout (`POST /v1/auth/logout`) clears the `HttpOnly` cookie and immediately revokes active tokens (`401 E_SESSION_REVOKED`). Cookie-authenticated mutations require an allowlisted `Origin` + `X-Requested-With: nemvyra-web` (`403 E_CSRF_REJECTED`).
4. **Full EN LTR & AR RTL Parity, Explicit Beta Consent & Honest Logout:**
   - Both `[data-locale="en"] .signin-box` and `[data-locale="ar"] .signin-box` are wired identically, including optional Cloudflare Turnstile widgets for email OTP when `turnstile_enabled: true`.
   - Beta redemption requires actively checking an unchecked-by-default `beta-early-access-v1` checkbox before `POST /v1/beta/redeem`.
   - Logout explicitly distinguishes confirmed `server_revoked` from `local_only_unconfirmed` on network/server failure.
   - Pro and Max stay strictly **Coming Soon / Inactive** (`checkout_enabled: false`, no prices, no unlimited claims).

## Owner Provisioning Checklist (Required Before Public Activation)
1. Configure Google Cloud OAuth 2.0 Web Client inside Supabase Auth (Client Secret server-side only) and allowlist `https://nemvyra.com/account/` and `http://127.0.0.1:*/callback`.
2. Deploy `infrastructure/cloud/docker-compose.production.yml` behind HTTPS (e.g. `api.nemvyra.com`) with TLS PostgreSQL 16 (`sslmode=require`) and secret-managed `RECEIPT_SIGNING_PRIVATE_KEY_B64`.
3. Enable Cloudflare Turnstile (`TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`) and verified Resend email delivery (`RESEND_ENABLED=true`, `RESEND_API_KEY`, SPF/DKIM/DMARC for `noreply@nemvyra.com`).
4. Verify one live browser-to-desktop Google + Email sign-in against the deployed HTTPS API before injecting `window.NEMVYRA_ACCOUNT_API` and removing `noindex` on `nemvyra.com/account/`.
