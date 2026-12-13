# Nemvyra unified account — production integration contract

**Current public status: INACTIVE (PRODUCTION NO-GO until external OAuth & hosting are provisioned).**  
The `/account/` page remains safely disabled on live `nemvyra.com` (`noindex`, disabled sign-in controls, zero network calls on default load). It does not store passwords, mint client-side sessions, or touch the Cloudflare D1 `/api/waitlist` database.

## Implemented Unified Identity Architecture (`NemesisDevX/nemvyra-native` PR #49 + `/assets/account-bridge.js`)
1. **Desktop Launch (`ELVEYRA`):** Native bridge (`elveyra-cloud-bridge.exe`, protocol `nemvyra.native_account_ipc.v1`) checks `auth.status` (non-blocking DPAPI session restore) and offers **Continue with Google**, **Continue with Email**, or discreet **Continue Offline** for local workspaces.
2. **Default System Browser Flow:** `auth.sign_in_google` creates an RFC 7636 PKCE `S256` transaction (`POST /v1/auth/pkce/start`), binds a single-use ephemeral `127.0.0.1:<port>/callback` listener, and opens the default OS browser to the official identity flow (`/account/?cloud_api=...&desktop_redirect=http://127.0.0.1:<port>/callback&state=...&nonce=...`).
3. **Fail-Closed Capability Discovery (`GET /v1/auth/config`):** Both `/account/` (`/assets/account-bridge.js`) and `elveyra-cloud-bridge.exe` verify live server readiness (`nemvyra.auth.config.v1`) before enabling controls. When live Google OAuth or production email delivery is unconfigured, controls remain disabled (`503 E_OAUTH_NOT_CONFIGURED` / `503 E_EMAIL_PROVIDER_UNCONFIGURED`).
4. **Loopback Callback & DPAPI Storage:** After verification, the browser returns ONLY a short-lived single-use authorization `code` and `state` to `127.0.0.1:<port>/callback` (never tokens in URLs). The native bridge validates constant-time `state`, exchanges `code` + `code_verifier` (`POST /v1/auth/pkce/exchange`), registers the Windows device, and persists the rotating refresh token exclusively via Windows DPAPI.
5. **Single Authoritative Account Snapshot (`GET /v1/account/snapshot`):** Returns `nemvyra.account.snapshot.v1` containing stable `user_id`, verified `display_name`/`email`/`avatar_url`, server-enforced Free Beta eligibility, server-enforced `quota` (daily model requests, 5-trial SYVRA High allowance, device cap, `$0` spend ceiling, `unlimited_access: false`), session/device status, and `plan` where **Pro and Max remain Coming Soon / Inactive** (no prices, no checkout).
6. **Offline & Network-Failure Safety:** Local projects, local tools, local models, and local BYOK remain available without cloud access. Transient cloud outages transition cleanly to `cloud_unavailable` without wiping DPAPI credentials; once cloud recovers, `auth.refresh` restores the session. Logout and account deletion revoke sessions, scrub PII, and preserve local workspace files.

## Infrastructure Owner Provisioning Checklist (External Blockers for Production GO)
Public sign-in on `nemvyra.com/account/` MUST remain disabled until the infrastructure owner provides:
1. Deployed HTTPS Cloud Control Plane origin (`nemvyra-cloud`) backed by TLS PostgreSQL 16 (`sslmode=require`).
2. Google Cloud OAuth 2.0 Web Client configured inside Supabase Auth (Client Secret server-side only, never in static site or `Elveyra.exe`).
3. Supabase Auth redirect allowlist containing `http://127.0.0.1:*/callback` and the production web callback URL.
4. Cloud service configured with `ENVIRONMENT=production`, `AUTH_MODE=jwks`, `AUTH_JWKS_URL`, `SUPABASE_URL`, `OAUTH_GOOGLE_ENABLED=true`, and verified Resend email delivery (`RESEND_ENABLED=true`, SPF/DKIM/DMARC).
5. Explicit owner approval to inject `window.NEMVYRA_ACCOUNT_API` and remove `noindex` after live browser-to-desktop Google OAuth acceptance passes.

## References
- Google desktop OAuth guidance: https://developers.google.com/identity/protocols/oauth2/native-app
- Backend & Native Bridge PR: `NemesisDevX/nemvyra-native` PR #49 (`antigravity/beta-convergence-01`)
