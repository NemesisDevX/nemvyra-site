# NEMVYRA — Website V3 Final Design Review Package

**Status:** **DESIGN REVIEW READY — DRAFT PR / DO NOT MERGE BEFORE OWNER VISUAL APPROVAL**  
**Branch:** `design/nemvyra-v3-review`  
**Base `main` SHA:** `4e95d80f69767e01482ca47cc4837f9aeef5d487`  
**Previous V3 checkpoint SHA:** `b87c77a44787b0c42b6e54745b3949ed3e7dc532`

> **Strict separation:** this package contains no authentication launch work, no DNS changes, no Spacemail changes, no account-bridge changes, and no production deployment. `/account/` remains disabled and `noindex,follow`. The real Cloudflare D1/Turnstile waitlist implementation in `functions/api/waitlist.js` is untouched.

---

## 1. What changed in this final pass

### A. One coherent Nemvyra design system

`assets/platform.css` is now a single consolidated design system rather than parallel page-specific treatments:

- **Obsidian Deep** dark surface: `#06090d`
- **Porcelain Studio** light surface: `#f5f4f0`
- Restrained semantic accents: cobalt, verified teal, and beta amber — no neon purple SaaS template treatment.
- Shared typography stack: **Space Grotesk** for display, **Inter** for English UI, **IBM Plex Sans Arabic** for Arabic UI, **JetBrains Mono** for engineering labels.
- Shared shells, radii, borders, shadows, focus rings, reduced-motion behavior, logical RTL properties, responsive breakpoints, navigation, footer, cards, editorial rails, and the ELVEYRA workbench component.
- The stylesheet was reduced and deduplicated from the prior V3 draft while preserving the shared public-page component contracts.

### B. Home is now product-first

`/` was recomposed around the product promise and the actual signup path:

- New positioning line: **“A Windows coding workbench that proves its work.”**
- The real D1/Turnstile waitlist moved into the hero’s right rail on desktop instead of sitting as a detached full-width block below the hero.
- The large PARALLAX workbench concept now enters the first 1440×900 viewport instead of appearing only after a long abstract introduction.
- The showcase copy remains honest: **“ILLUSTRATIVE CONCEPT · NOT LIVE”** and **“Not a product screenshot or a live task recording.”**
- Repetitive generic portfolio cards were replaced with a compact **release ledger**: ELVEYRA Agent Code, Tasbehati, and ELVEYRA Games & Tools are presented as clear product-state rows rather than three repeated marketing cards.
- Arabic RTL receives equivalent hierarchy, typography, alignment, and mobile behavior rather than a mirrored afterthought.

### C. ELVEYRA is now a flagship product page

`/elveyra/` was tightened into a more believable product narrative:

- Hero spacing reduced so the central editor artifact appears in the first desktop viewport.
- The engineering-status strip moved directly beneath the workbench artifact, tying claims to the interface instead of interrupting the hero.
- Sections now progress clearly: **interface → workspace architecture → controlled execution → model routes → transparent release state**.
- Existing honest constraints remain visible: no public installer, no fabricated customer proof, no unverified benchmarks, no fake download.

### D. Shared pages refined without unnecessary rewrites

Products, Apps/Tasbehati, SYVRA, Games, Tools, Docs, Beta plans, Download status, Security, Contact, About, Privacy, and Account keep their existing content and honest product states. They now inherit the same tightened hero rhythm, header, footer, cards, focus states, color tokens, typography, and RTL behavior.

---

## 2. Accessibility and contrast evidence

Key token combinations meet WCAG AA for normal text, including the smallest engineering labels:

| Token pairing | Ratio |
| :--- | ---: |
| Dark ink on dark background | 18.38:1 |
| Dark secondary text on dark background | 9.20:1 |
| Dark muted text on raised dark surface | 5.03:1 |
| Dark cobalt accent on dark background | 7.01:1 |
| Dark teal on dark background | 9.61:1 |
| Dark amber on dark background | 8.85:1 |
| Light ink on light background | 16.21:1 |
| Light secondary text on light background | 6.95:1 |
| Light muted text on raised light surface | 4.93:1 |
| Light cobalt accent on light background | 5.73:1 |
| Light teal on light background | 5.08:1 |
| Light amber on light background | 5.56:1 |

Additional structural checks in `v3-audit-report.json`:

- exactly one visible `<h1>` per localized page state;
- valid `header` / `nav` / `main` / `footer` landmarks;
- keyboard-visible `:focus-visible` treatment;
- skip link present;
- zero images missing `alt`;
- zero unlabeled visible buttons;
- zero document horizontal overflow in every capture.

---

## 3. Verification results

| Check | Result |
| :--- | :--- |
| Node unit/security tests (`npm test`) | **28 / 28 PASS** |
| Chromium browser regression suite (`test/browser/platform.spec.mjs`) | **8 / 8 PASS** |
| Required visual matrix | **16 / 16 captured** |
| Supplementary secondary-page captures | **4 / 4 captured** |
| Horizontal overflow | **0 px in all 20 captures** |
| Structural accessibility audit | **20 / 20 PASS** |

The browser suite now includes two flagship visual regression checks:

1. the ELVEYRA workbench enters the first desktop viewport on `/` and `/elveyra/` without horizontal overflow;
2. the Arabic mobile release ledger remains visible, countable, and free of horizontal overflow.

Local note: the installed Playwright package expects a newer browser revision than this machine has cached, so verification was run with the same specs against the locally available Chromium headless-shell binary. No browser binary or large cache download was added to the repository.

---

## 4. Required Chromium screenshot matrix

All required captures are real Chromium full-page screenshots in `docs/design-v3/screenshots/`:

| Page | Viewport | Languages / direction | Themes | Files |
| :--- | :--- | :--- | :--- | :--- |
| Home `/` | 1440×900 | EN LTR, AR RTL | Dark, Light | `home-1440-en-dark.png`, `home-1440-en-light.png`, `home-1440-ar-dark.png`, `home-1440-ar-light.png` |
| Home `/` | 390×844 | EN LTR, AR RTL | Dark, Light | `home-390-en-dark.png`, `home-390-en-light.png`, `home-390-ar-dark.png`, `home-390-ar-light.png` |
| ELVEYRA `/elveyra/` | 1440×900 | EN LTR, AR RTL | Dark, Light | `elveyra-1440-en-dark.png`, `elveyra-1440-en-light.png`, `elveyra-1440-ar-dark.png`, `elveyra-1440-ar-light.png` |
| ELVEYRA `/elveyra/` | 390×844 | EN LTR, AR RTL | Dark, Light | `elveyra-390-en-dark.png`, `elveyra-390-en-light.png`, `elveyra-390-ar-dark.png`, `elveyra-390-ar-light.png` |

Supplementary shared-page evidence:

- `products-1440-en-dark.png`
- `products-1440-ar-light.png`
- `pricing-1440-en-dark.png`
- `apps-1440-en-dark.png`

Capture transparency: Home captures use an ephemeral Chromium `--host-resolver-rules` mapping from `nemvyra.com` to the local static server so the real production Turnstile widget can render instead of showing localhost error `110200`. This is browser-local capture routing only; **no DNS, Cloudflare, Turnstile, waitlist, or production configuration was modified**.

---

## 5. Before / after comparison

Before captures are from `main` at `4e95d80f69767e01482ca47cc4837f9aeef5d487`.

### Home — desktop English dark

| Before (`main`) | After (this PR) |
| :---: | :---: |
| ![Home before](before/home-1440-en-dark-main.png) | ![Home after](screenshots/home-1440-en-dark.png) |

### ELVEYRA — desktop English dark

| Before (`main`) | After (this PR) |
| :---: | :---: |
| ![ELVEYRA before](before/elveyra-1440-en-dark-main.png) | ![ELVEYRA after](screenshots/elveyra-1440-en-dark.png) |

Principal visible differences:

- the generic “AI coding agent” positioning is replaced by a Windows-native workbench promise;
- the signup path is integrated into the hero rather than isolated below it;
- the small flat mock window is replaced with a denser, more credible native workbench concept;
- repetitive product cards on Home are replaced with a precise release-state ledger;
- page rhythm is tighter, shared navigation is consistent, and secondary pages no longer feel like separate templates.

---

## 6. Protected functionality confirmation

- `functions/api/waitlist.js` — **unchanged**.
- Two waitlist forms remain: `#waitlist-en` and `#waitlist-ar`.
- Cloudflare Turnstile sitekey and backend verification flow remain present.
- No `account.nemvyra.com` or `api.nemvyra.com` waitlist substitution was introduced.
- Tasbehati remains linked only to the verified Google Play package `com.tasbehati.ai.pr`.
- Games, Tools, Pro, and Max remain explicitly inactive / Coming Soon.
- No customer claims, benchmark claims, fake testimonials, fake release dates, or fabricated live-product screenshots were added.

---

## 7. Review focus requested from owner

Please review visually before merge:

1. Home hero and waitlist rail in dark/light, English/Arabic.
2. Whether the larger PARALLAX workbench is believable enough as a concept without implying a live product capture.
3. Arabic line-breaking and hierarchy on desktop and mobile.
4. The release ledger versus the prior repeated card grid.
5. Whether tightened secondary-page spacing feels premium or too dense.

**Do not merge or deploy before explicit owner visual approval.**

