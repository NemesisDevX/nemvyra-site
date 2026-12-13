# Nemvyra platform web — production review and release sequence

Source: `production/nemvyra-platform-v1-20261213`, stacked on PR #5, stacked on PR #4.

## What can be tested now
- Root page works with the **existing** D1 + Turnstile waitlist handler, two language forms, and unchanged `/api/waitlist` route.
- Products, ELVEYRA, SYVRA, Apps, Games, Tools, Docs, Account, Pricing/Beta, Download, About, Contact, Security and Privacy are static routes.
- The published Tasbehati Google Play package is `com.tasbehati.ai.pr`, not `com.tasbeehati.ai.pr`.
- No live login, billing, fake download, AI streaming, backend proxy, or email send endpoint is introduced.
- SEO: canonical, descriptions, organization schema on the homepage, social metadata, sitemap and robots.
- Shared styles with responsive layouts and dark/light/system preference; bilingual content shown per stored choice.

## Release gates BEFORE any production merge
1. `npm test` green at the exact PR head, including all existing waitlist tests and new static-route contract tests.
2. Cloudflare Pages preview renders home and all pages without 404; inspect main and Arabic locale at 375px, 768px, 1280px, and 1920px.
3. Check the mobile nav for clipping; keyboard tab/focus visibility; dark/light/system contrast; reduced-motion preference.
4. Test English AND Arabic waitlist submissions with real Turnstile on the preview deployment, including duplicates and 429 (do not commit test emails/secrets).
5. Confirm the production D1 binding is unchanged and that preview uses safe D1 environment isolation; **never write test data into production without authorization**.
6. Verify real Google Play link and the three `mailto` addresses work; sign-in buttons remain disabled until real auth.
7. Independently review security/privacy copy and ensure there are no unverified claims of shipping, pricing or certification.
8. Merge in branch order: **SEO PR #4 → showcase PR #5 → platform PR**. Verify Cloudflare successful build after each, then check https://nemvyra.com/ real live URLs.
9. If automated deploy or live smoke fails, roll back the last site commit in GitHub/Cloudflare; do not change DNS or Spacemail.

## Known non-goals and blockers
- The public user account is NOT online. See `docs/ACCOUNT-PRODUCTION-CONTRACT.md`.
- A Windows Beta installer is NOT publicly available and no fake download CTA is included.
- The two existing marketing email aliases may share one mailbox; filters require mailbox administrator action.
- Static HTML previews are design illustrations, not screenshots or proof of agent execution.
