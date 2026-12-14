# Nemvyra unified account — production integration contract

**Current public status: INACTIVE (PRODUCTION NO-GO until external OAuth & hosting are provisioned).**  
The `/account/` page remains safely disabled on live `nemvyra.com` (`noindex`, disabled sign-in controls, zero network calls on default load). It does not store passwords, mint client-side sessions, or touch the Cloudflare D1 `/api/waitlist` database.

## Implemented Unified Identity Architecture (`NemesisDevX/nemvyra-native` PR #49 + `/assets/account-bridge.js`)
1. **Desktop Launch (`ELVEYRA`):** Native bridge (`elveyra-cloud-bridge.exe`, protocol `nemvyra.native_account_ipc.v1`) checks `auth.status` (non-blocking DPAPI session restore) and offers **Continue with Google**, **Continue with Email**, or discreet **Continue Offline** for local workspaces.
2. **Real Production OIDC/PKCE S256 Flow (Separated Web vs Desktop Callbacks):**
   - **Desktop (`ELVEYRA`):** `auth.sign_in_google` creates an RFC 7636 PKCE `S256` transaction, binds an ephemeral `http://127.0.0.1:<port>/callback` listener, and opens the OS browser to `/account/?cloud_api=...&desktop_redirect=http://127.0.0.1:<port>/callback&state=...&nonce=...&code_challenge=...&code_challenge_method=S256`.
   - **Website (`/account/`):** Uses its own HTTPS origin callback (`window.location.origin + "/account/"`, validated by `services/cloud/src/identity.rs::validate_redirect_uri` against `CORS_ALLOWED_ORIGINS`) and exchanges production OIDC codes via `POST /v1/auth/oidc/exchange` (JWKS verified, fail-closed `503 E_OAUTH_NOT_CONFIGURED` when unconfigured). No hardcoded loopback callback port exists anywhere in web code.
3. **Fail-Closed Capability Discovery (`GET /v1/auth/config`):** Both `/account/` (`/assets/account-bridge.js`) and `elveyra-cloud-bridge.exe` verify live server readiness (`nemvyra.auth.config.v1`, including `oidc_authorize_url` and `web_callback_path`) before enabling controls. When live Google OAuth or production email delivery is unconfigured, controls remain disabled.
4. **Full Bilingual Parity (English LTR & Arabic RTL):** `/assets/account-bridge.js` wires both `[data-locale="en"] .signin-box` and `[data-locale="ar"] .signin-box` identically with localized labels, status updates, Beta consent checkboxes, and sign-out controls.
5. **Explicit User Beta Consent & Honest Server-Verified Logout:**
   - Beta invitation redemption requires the user to explicitly check an unchecked-by-default terms acceptance checkbox (`beta-early-access-v1`) before `POST /v1/beta/redeem` is called.
   - Sign-out distinguishes confirmed server revocation (`server_revoked`) from local-only sign-out (`local_only_unconfirmed`) whenever `POST /v1/auth/logout` fails or is unreachable.
6. **Single Authoritative Account Snapshot (`GET /v1/account/snapshot`):** Returns `nemvyra.account.snapshot.v1` containing stable `user_id`, verified `display_name`/`email`/`avatar_url`, server-enforced Free Beta eligibility, server-enforced `quota` (daily model requests, 5-trial SYVRA High allowance, device cap, `$0` spend ceiling, `unlimited_access: false`), session/device status, and `plan` where **Pro and Max remain Coming Soon / Inactive** (no prices, no checkout).
7. **Offline & Network-Failure Safety:** Local projects, local tools, local models, and local BYOK remain available without cloud access. Transient cloud outages transition cleanly to `cloud_unavailable` without wiping DPAPI credentials; once cloud recovers, `auth.refresh` restores the session. Logout and account deletion revoke sessions, scrub PII, and preserve local workspace files.

## Infrastructure Owner Provisioning Checklist (External Blockers for Production GO)
Public sign-in on `nemvyra.com/account/` MUST remain disabled until the infrastructure owner provides:
1. Deployed HTTPS Cloud Control Plane origin (`nemvyra-cloud`) backed by TLS PostgreSQL 16 (`sslmode=require`).
2. Google Cloud OAuth 2.0 Web Client configured inside Supabase Auth (Client Secret server-side only, never in static site or `Elveyra.exe`).
3. Supabase Auth redirect allowlist containing `http://127.0.0.1:*/callback` and `https://nemvyra.com/account/`.
4. Cloud service configured with `ENVIRONMENT=production`, `AUTH_MODE=jwks`, `AUTH_JWKS_URL`, `SUPABASE_URL`, `OAUTH_GOOGLE_ENABLED=true`, and verified Resend email delivery (`RESEND_ENABLED=true`, SPF/DKIM/DMARC).
5. Explicit owner approval to inject `window.NEMVYRA_ACCOUNT_API` and remove `noindex` after live browser-to-desktop Google OAuth acceptance passes.

## References
- Google desktop OAuth guidance: https://developers.google.com/identity/protocols/oauth2/native-app
- Backend & Native Bridge PR: `NemesisDevX/nemvyra-native` PR #49 (`antigravity/beta-convergence-01`)
