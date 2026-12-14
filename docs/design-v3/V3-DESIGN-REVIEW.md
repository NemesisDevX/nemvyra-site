# NEMVYRA — WEBSITE DESIGN V3 REVIEW PACKAGE

**Status:** **DESIGN REVIEW READY (DRAFT PR — DO NOT MERGE TO `main` BEFORE OWNER VISUAL APPROVAL)**  
**Branch:** `design/nemvyra-v3-review` (branched cleanly from `origin/main` `4e95d80f69767e01482ca47cc4837f9aeef5d487`)  
**Strict Separation:** Zero Priority A authentication changes are included in this PR (`/account/` remains strictly `noindex,follow` with all 4 sign-in controls disabled and zero forms). Priority A authentication fixes live exclusively in PR #9 (`antigravity/prod-identity-convergence`) and `NemesisDevX/nemvyra-native` PR #49.

---

## 1. Visual Craft & Architecture Upgrades (V2 → V3)

1. **Unified Design System (`assets/platform.css` — Obsidian Deep & Porcelain Studio):**
   - Eliminated the split inline stylesheet between `index.html` and subpages (`--bg:#07070a` vs `--bg:#090d14`, mismatched header bars and container widths).
   - Introduced refined **Obsidian Deep** (`#07090e`) and **Porcelain Studio** (`#f7f9fc`) surfaces with restrained Nemvyra Cobalt (`#4f86f7` / `#2254d1`), verified Teal (`#2dd4bf`), and Beta Amber (`#e6a94e`) signals — zero neon purple clutter or generic AI SaaS gradients.
   - Added crisp typography pairing (`Space Grotesk`, `Inter`, `IBM Plex Sans Arabic`, `JetBrains Mono`) with instant system fallbacks and reduced-motion support.
2. **Product-First Hero & Flagship ELVEYRA Workbench Presentation:**
   - Expanded hero layout on `/` and `/elveyra/` featuring an engineering-facts grid (`C++/Win32 + Rust Core`, `SYVRA 1 Orchestration`, `Diff & Test Evidence`, `Pre-Release Beta`) and a full-width `460px+` **PARALLAX-P2 Native Workbench** showcase (Explorer, multi-tab Scintilla editor with syntax & diff hunk review bar, native ConPTY terminal, SYVRA geometric mark, and Signature Composer).
   - Explicitly disclosed as `ILLUSTRATIVE CONCEPT · NOT LIVE` — zero fabricated downloads, customer logos, benchmarks, or testimonials.
3. **Precision Vector Artwork Replacing Flat Single-Character Boxes:**
   - Replaced all `.art-letter` single-character boxes (`◆`, `⌘`, `ت`) across `/`, `/products/`, `/apps/`, `/games/`, and `/tools/` with bespoke architectural SVG schematics.
4. **Honest Product Portfolio & Preserved Real Waitlist:**
   - **Tasbehati** featured in `/apps/` and `/` with verified Google Play link (`com.tasbehati.ai.pr`).
   - **ELVEYRA Games** and **ELVEYRA Tools** clearly marked `Coming Soon` with no fabricated builds or release dates.
   - **Pro** and **Max** on `/pricing/` remain visibly `Coming Soon · Inactive` with zero prices or checkout forms.
   - **Real Cloudflare D1 + Turnstile waitlist** (`#waitlist-en`, `#waitlist-ar`, `functions/api/waitlist.js`) preserved 100% untouched.

---

## 2. Verification & Accessibility Evidence

- **Node Unit & Security Tests (`node --test test/*.test.mjs`):** **27 / 27 PASS** (`platform.test.mjs`, `seo.test.mjs`, `showcase.test.mjs`, `waitlist.test.mjs`).
- **Live Chromium Browser Suite (Playwright, replicating `test/browser/platform.spec.mjs`):** **6 / 6 PASS** (`SPEC-01`..`SPEC-06`).
- **Responsive Overflow & Structural Accessibility Audit (`docs/design-v3/v3-audit-report.json`):**
  - **16 / 16 captures** (`1440x900` and `390x844`, EN LTR and AR RTL, Dark and Light): **0px horizontal overflow** (`scrollWidth == viewportWidth`), single visible `<h1>`, valid `<header>/<nav>/<main>/<footer>` landmarks, `.skip-link`, 0 images missing `alt`, 0 unlabeled buttons.
  - Caught & fixed two real visual/RTL defects during browser inspection: (1) RTL `.skip-link { left: -9999px }` causing `10374px` RTL horizontal overflow → replaced with `position: fixed; top: -120px; inset-inline-start: 16px`, (2) mobile nav wrapping & stretched `.status-pill` inside flex cards → fixed with `flex-wrap: nowrap` mobile nav rail and `align-self: flex-start`.
  - *(Note: Local `127.0.0.1` captures report expected Cloudflare Turnstile error `110200` on `/` because Turnstile sitekey is allowlisted for `nemvyra.com`; zero application JS errors across all routes.)*

---

## 3. Captured Screenshot Inventory (`docs/design-v3/screenshots/`)

| File | Route | Viewport | Language / Dir | Theme |
| :--- | :--- | :---: | :---: | :---: |
| `home-1440-en-dark.png` | `/` | 1440×900 | EN (LTR) | Dark |
| `home-1440-en-light.png` | `/` | 1440×900 | EN (LTR) | Light |
| `home-1440-ar-dark.png` | `/` | 1440×900 | AR (RTL) | Dark |
| `home-1440-ar-light.png` | `/` | 1440×900 | AR (RTL) | Light |
| `home-390-en-dark.png` | `/` | 390×844 | EN (LTR) | Dark |
| `home-390-en-light.png` | `/` | 390×844 | EN (LTR) | Light |
| `home-390-ar-dark.png` | `/` | 390×844 | AR (RTL) | Dark |
| `home-390-ar-light.png` | `/` | 390×844 | AR (RTL) | Light |
| `elveyra-1440-en-dark.png` | `/elveyra/` | 1440×900 | EN (LTR) | Dark |
| `elveyra-1440-ar-dark.png` | `/elveyra/` | 1440×900 | AR (RTL) | Dark |
| `elveyra-1440-en-light.png` | `/elveyra/` | 1440×900 | EN (LTR) | Light |
| `elveyra-390-ar-dark.png` | `/elveyra/` | 390×844 | AR (RTL) | Dark |
| `products-1440-en-dark.png` | `/products/` | 1440×900 | EN (LTR) | Dark |
| `products-1440-ar-light.png` | `/products/` | 1440×900 | AR (RTL) | Light |
| `pricing-1440-en-dark.png` | `/pricing/` | 1440×900 | EN (LTR) | Dark |
| `apps-1440-en-dark.png` | `/apps/` | 1440×900 | EN (LTR) | Dark |
