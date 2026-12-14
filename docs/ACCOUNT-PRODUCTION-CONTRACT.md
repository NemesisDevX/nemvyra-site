# Nemvyra unified account — production integration contract

**Current public status: INACTIVE (PRODUCTION NO-GO until external OAuth, HTTPS hosting, TLS PostgreSQL & Resend are provisioned).**  
The `/account/` page remains safely disabled on live `nemvyra.com` (`noindex`, 4 disabled sign-in controls, 0 `<form>` elements, 0 network calls on default load). It never stores passwords, never writes tokens to `localStorage`/`sessionStorage`, and never touches the Cloudflare D1 `/api/waitlist` database.

## Implemented OMEGA IDENTITY Architecture (`NemesisDevX/nemvyra-native` PR #49 + `/assets/account-bridge.js`)
1. **Desktop Launch (`ELVEYRA` / Astra Contract):** `elveyra-cloud-bridge.exe` (`nemvyra.native_account_ipc.v1`, documented in `NemesisDevX/nemvyra-native/docs/cloud/ASTRA-IDENTITY-IPC-CONTRACT.md`) restores Windows DPAPI sessions non-blockingly and supports Google OIDC, Email OTP, Account Recovery (`auth.recover_account`), Device Revocation (`account.revoke_device`), Atomic High Admission (`entitlement.admit_high`), and discreet offline local workspaces (`auth.continue_offline`).
2. **Separated Callbacks & Non-Dev OIDC/PKCE S256:**
   - **Desktop (`ELVEYRA`):** Ephemeral `http://127.0.0.1:<port>/callback`, PKCE `S256`, `state`, `nonce` → `POST /v1/auth/oidc/exchange` (rejects tokens in callback URL with `400`).
   - **Website (`/account/`):** HTTPS origin callback `window.location.origin + "/account/"`, `state` + `nonce` + `code_verifier` → `POST /v1/auth/oidc/exchange` → **`HttpOnly` rotating refresh cookie** (`__Host-nemvyra_rt; Secure; Path=/; SameSite=None` in production HTTPS) with `credentials: "include"` and silent reload session restore (`tryRestoreWebCookieSession`).
3. **Asymmetric Ed25519 Session JWTs, Recovery & Revocation:** Both Google OIDC and Resend Email OTP issue short-lived `EdDSA` session JWTs bound to `auth_sessions.session_id` + rotating `nvr_rt_*` refresh tokens (reuse triggers family revocation). Account recovery (`purpose: "account_recovery"`) atomically revokes ALL prior active sessions across devices. Logout (`POST /v1/auth/logout`) and Logout All Devices (`POST /v1/auth/logout-all`) clear the `HttpOnly` cookie and immediately invalidate active tokens (`401 E_SESSION_REVOKED`). Cookie-authenticated mutations enforce allowlisted `Origin` + `X-Requested-With: nemvyra-web` (`403 E_CSRF_REJECTED`).
4. **Complete EN LTR & AR RTL Parity, Consent & Plan Boundaries:**
   - Both `[data-locale="en"] .signin-box` and `[data-locale="ar"] .signin-box` wire Google OIDC, Email OTP (+ Turnstile when configured), Account Recovery, active session summary, single logout, and Logout All Devices.
   - Beta redemption requires actively checking an unchecked-by-default `beta-early-access-v1` checkbox before `POST /v1/beta/redeem`.
   - Pro and Max stay strictly **Coming Soon / Inactive** (`checkout_enabled: false`, no prices, no unlimited claims).

## Owner Provisioning Checklist (Required Before Public Activation)
1. Configure Google Cloud OAuth 2.0 Web Client inside Supabase Auth (Client Secret server-side only) and allowlist `https://nemvyra.com/account/` and `http://127.0.0.1:*/callback`.
2. Deploy `infrastructure/cloud/docker-compose.production.yml` behind HTTPS (e.g. `api.nemvyra.com`) with TLS PostgreSQL 16 (`sslmode=require`) and secret-managed `RECEIPT_SIGNING_PRIVATE_KEY_B64`.
3. Enable Cloudflare Turnstile (`TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`) and verified Resend email delivery (`RESEND_ENABLED=true`, `RESEND_API_KEY`, SPF/DKIM/DMARC for `noreply@nemvyra.com`).
4. Execute live browser + desktop sign-in acceptance against the deployed HTTPS API before injecting `window.NEMVYRA_ACCOUNT_API` and removing `noindex` on `nemvyra.com/account/`.
