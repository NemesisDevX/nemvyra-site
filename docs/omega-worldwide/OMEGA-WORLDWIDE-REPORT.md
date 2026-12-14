# NEMVYRA — OMEGA WORLDWIDE Flagship Website & Reconciled Identity Report

**Status:** **DRAFT REVIEW PR — ISOLATED PREVIEW READY · PRODUCTION MERGE REQUIRES EXPLICIT OWNER APPROVAL**  
**Branch:** `omega/worldwide-flagship` (base: `main` `4e95d80f69767e01482ca47cc4837f9aeef5d487`)  
**Reconciled Ancestors:**
- Website V3 Design Review PR #10 (`design/nemvyra-v3-review`): `cfdb62a2e7033d89f03203908ab2d881dd84dd0d`
- OMEGA IDENTITY Website PR #9 (`antigravity/prod-identity-convergence`): `eba4b3be7472b0e32d37b61ff8865c20e6033655`
- ELVEYRA Studio Native Design & Captures (`NemesisDevX/nemvyra-native` PR #60 `codex/omega-studio-8855be2`): `apps/desktop/src/shell/studio_theme.h` & Windows x64 Release 96 DPI captures

---

## 1. Key Deliverables

1. **True ELVEYRA Studio Graphite & Porcelain Design System (`assets/platform.css`):**
   - Aligned directly to `apps/desktop/src/shell/studio_theme.h` — Graphite (`#101215` ground, `#191D21` surface, `#343B40` hairline, `#E1E7EA` ink, `#80DAC3` studio jade accent, `#102321` accent ink) and Porcelain (`#F4F6F5` ground, `#FFFFFF` surface, `#D6DEDB` hairline, `#202B2A` ink, `#17695F` jade accent, `#FFFFFF` accent ink). Zero generic purple/cobalt template noise.
2. **Actual Verified Windows x64 Desktop Captures (`assets/studio/*.webp`):**
   - Six lossless WebP captures (158 KB total) from the verified MSVC Windows x64 Release build (`codex/omega-studio-8855be2`, 13/13 native CTests passing): Graphite editor & terminal, Arabic RTL Porcelain studio, live local Rust Core work modes & permissions, Model Library (`$0 Free default · Windows DPAPI`), offline-first onboarding, and transactional diff review (explicitly labeled **Real build · local fixture**).
   - Target end-to-end execution concept on `/` remains clearly labeled **ILLUSTRATIVE CONCEPT · NOT LIVE**.
3. **Complete Bilingual Architecture & Flagship Pages (15 Routes):**
   - Product-first Homepage (`/`) with one primary conversion path (existing Cloudflare D1 + Turnstile waitlist).
   - Flagship `/elveyra/` with keyboard-accessible 6-tab verified Studio capture gallery (`ArrowLeft`/`ArrowRight`/`Home`/`End`).
   - Honest `/syvra/` page detailing **Real Capabilities vs. Current Limitations**, SYVRA 1 Fast/Medium/High, and live Core modes capture.
   - Polished `/products/`, `/apps/` (verified Google Play `com.tasbehati.ai.pr`), `/games/` & `/tools/` (Coming Soon), `/docs/`, `/pricing/` (Free Beta invite-only; Pro/Max Coming Soon without prices or checkout), `/download/` (truthful pre-release gates), `/security/`, `/privacy/`, `/about/`, `/contact/`, and reconciled `/account/`.
   - Upgraded all Arabic copy to clean, natural Modern Standard Arabic with full RTL layout parity.
4. **Reconciled OMEGA IDENTITY (`/account/` + `assets/account-bridge.js`):**
   - Includes Google OIDC PKCE/nonce/state, separated web/desktop callbacks, `HttpOnly` cookie session restore, Email OTP + Turnstile, bilingual Account Recovery, Logout & Logout All Devices, and explicit Beta consent.
   - **Public `/account/` remains fail-closed (`noindex,follow`, 4 disabled buttons, 0 `<form>` elements, 0 network calls on default load).**
5. **Preserved Production Infrastructure:**
   - `functions/api/waitlist.js`, `schema.sql`, `wrangler.toml`, DNS, Spacemail, and existing Cloudflare D1 data are **100% untouched**.

---

## 2. Measured Verification Evidence

### A. Automated Regression & Real Chromium Audit (`docs/omega-worldwide/omega-worldwide-audit.json`)
- **Node Unit, Waitlist, SEO, Showcase & Identity Suite (`node --test test/*.test.mjs`):** **29 / 29 PASS** (zero production waitlist submissions).
- **15-Route Real Chromium Crawl (Desktop `1440×900` EN Graphite + Mobile `390×844` AR Porcelain):**
  - Broken internal links: **0** (15/15 routes HTTP 200)
  - Broken images: **0**
  - Console & page errors: **0**
  - Horizontal overflow: **0 px** across all 15 routes & all 22 visual captures
  - Structural accessibility landmarks (`header`/`nav`/`main`/`footer`/single visible `h1`/skip link/`alt`): **0 failures**
  - Functional & keyboard navigation specs (skip link, gallery arrow keys, EN/AR RTL persistence, exact Graphite/Porcelain RGB, waitlist DOM, fail-closed account & pricing): **8 / 8 PASS**
- **Visual Matrix Screenshots (`docs/omega-worldwide/screenshots/`):** **22 full-page captures** covering Home and ELVEYRA across `1440×900` & `390×844` × EN/AR × Graphite/Porcelain plus SYVRA, Apps, Pricing, Account, and Security.

### B. Measured Google Lighthouse 13.8.0 Audits (`docs/omega-worldwide/lighthouse-report.json`)

| Route & Profile | Performance | Accessibility | Best Practices | SEO | LCP | CLS |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` (Desktop) | **100** | **100** | **96*** | **100** | 474 ms | 0.0004 |
| `/` (Mobile) | **97** | **100** | **96*** | **100** | 2496 ms | 0.0003 |
| `/elveyra/` (Desktop) | **97** | **100** | **100** | **100** | 429 ms | 0.1039 |
| `/elveyra/` (Mobile) | **100** | **100** | **100** | **100** | 1140 ms | 0.0313 |
| `/syvra/` (Desktop) | **100** | **100** | **100** | **100** | 365 ms | 0.0031 |
| `/apps/` (Desktop) | **100** | **100** | **100** | **100** | 362 ms | 0.0359 |
| `/pricing/` (Desktop) | **100** | **100** | **100** | **100** | 362 ms | 0.0373 |
| `/account/` (Desktop) | **100** | **100** | **100** | **66**** | 320 ms | 0.0015 |

*\*Best Practices on `/` is 96 on localhost solely because the live Cloudflare Turnstile widget logs domain-mismatch `110200` on `127.0.0.1` (resolves automatically on `nemvyra.com`).*  
*\*\*SEO on `/account/` is intentionally 66 because `<meta name="robots" content="noindex,follow">` is mandated until production authentication passes live acceptance.*

### C. Real Account Integration Against Local Non-Dev Staging (`docs/omega-worldwide/staging-auth/`)
Executed `run_nondev_jwks_production_acceptance.py` directly against this reconciled `omega/worldwide-flagship` site + Release `nemvyra-cloud.exe` (`AUTH_MODE=jwks`, Ed25519 EdDSA sessions, RS256 JWKS OIDC IdP, Resend HTTP sink, PostgreSQL 16) + Release `elveyra-cloud-bridge.exe` (Windows DPAPI):
- **7 / 7 PASS (`PROD-00..PROD-06`)**: fail-closed startup guards, public `/account/` disabled zero calls, desktop RS256 OIDC + DPAPI, web `HttpOnly` cookie reload + CSRF + Arabic RTL + Beta consent + logout, Resend email OTP + refresh rotation + replay family revocation, OIDC forgery/HS256 rejections, offline & 5-trial High enforcement.

---

## 3. Launch Blockers Before Production Deployment & Public Account Activation

1. **Website Production Merge (`nemvyra.com`):** Requires explicit owner visual review and approval of the Cloudflare Pages preview deployment before merging to `main`.
2. **Public Account Activation (`nemvyra.com/account/`):** Remains **NO-GO** and disabled until the owner provisions:
   - Supabase Auth + Google Cloud OAuth 2.0 Web Client (server-side secret only, allowlisted redirects `https://nemvyra.com/account/` and `http://127.0.0.1:*/callback`)
   - Deployed HTTPS Cloud API (`api.nemvyra.com`) + TLS PostgreSQL 16 (`sslmode=require`) + secret-managed Ed25519 signing key
   - Production Cloudflare Turnstile keys (`TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY`) & verified Resend email delivery (`RESEND_API_KEY`, SPF/DKIM/DMARC for `noreply@nemvyra.com`)
   - Final live browser-to-desktop Google + Email OTP acceptance pass against the deployed HTTPS API.
3. **Public ELVEYRA Download:** Remains unpublished until signed Windows x64 Beta packaging, Core integration, and live provider/entitlement acceptance pass.
