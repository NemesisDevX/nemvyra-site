# Nemvyra unified account — production integration contract (not deployed)

**Current public status: INACTIVE.**
The `/account/` page is a safely disabled visual entry into the intended product identity. It does not attempt Google/email sign-in, store passwords, or mint sessions. The D1 waitlist is not the account database.

## Desired journey
1. A Windows user chooses **Continue with Google** or **Continue with Email** in ELVEYRA.
2. The native app launches the **default system browser** with a short-lived, stateful authorization request, not an embedded webview.
3. A verified first-party Nemvyra identity backend completes Google OAuth or a verified email challenge.
4. The native app receives a one-time authorization response via an OS-approved loopback listener; validate state, PKCE S256, nonce, audience, issuer and expiration.
5. Exchange the authorization code securely and persist only protected credentials in Windows DPAPI; never pass API secrets through site static HTML or URLs.
6. Use the same `user_id` on website/account service and Windows Core; keep per-device sessions separately revocable.
7. Request **server-enforced entitlements**. Free Beta is invite-gated; Pro and Max are visible as **inactive / Coming Soon**, with no public prices/checkout.
8. A user without cloud service can select explicit **Continue Offline** for local workspace work, without acquiring fake cloud entitlement.
9. On expiry, revocation, logout, or network failure: fail closed for cloud features; preserve local projects and buffers.

## Required backend capabilities (not assumptions)
- Verified authorization origins, OAuth client IDs, approved redirect/callback URIs, server-issued sessions, refresh/revocation API and protected profile storage.
- Email sign-in through an actually configured email delivery provider plus anti-abuse rules; client-only email/password UI is unacceptable.
- User records, invite grants, plan effective dates and quotas stored and enforced server-side.
- Support for audited login events and privacy/deletion requests (without storing raw authorization codes).
- Staging URL and production origin must be explicitly provided by the infrastructure owner. **Do not assume `api.nemvyra.com`, `auth.nemvyra.com`, or `account.nemvyra.com` resolve or exist.**

## Website acceptance
- Before backend verification: buttons on `/account/` remain disabled; page is `noindex`.
- After verification: add first-party sign-in actions with CSRF protections, secure HttpOnly cookies, SameSite configuration, origin validation, rate limits and real logout.
- Never reuse the marketing `/api/waitlist` or D1 tables for user passwords, tokens or entitlements.
- Test web → desktop SSO, email challenge, expired sessions, invalid state, account logout across devices, plan changes and offline mode end-to-end.

References:
- Google's desktop OAuth guidance: https://developers.google.com/identity/protocols/oauth2/native-app
- Existing native bridge work in `NemesisDevX/nemvyra-native` PR #49 (not production accepted).
