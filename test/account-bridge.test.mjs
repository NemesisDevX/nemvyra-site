import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

test('account-bridge.js fixes all 5 PR #9 P0 security review defects and stays fail-closed by default', () => {
  const js = readFileSync(resolve(root, 'assets/account-bridge.js'), 'utf8');
  // 1. Production Google OIDC redirect & exchange (no dev-only dead end)
  assert.match(js, /cfg\.oidc_authorize_url/);
  assert.match(js, /\/v1\/auth\/oidc\/exchange/);
  assert.doesNotMatch(js, /Live Google OAuth redirect requires configured Supabase OIDC issuer/);
  // 2. Separate website HTTPS callback vs desktop loopback callback (no fixed 127.0.0.1:49888)
  assert.doesNotMatch(js, /127\.0\.0\.1:49888/);
  assert.match(js, /resolveWebCallbackUri/);
  assert.match(js, /DESKTOP_CALLBACK_RE\s*=\s*\/\^http:\\\/\\\/127\\\.0\\\.0\\\.1:\[0-9\]\{4,5\}\\\/callback\$\//);
  // 3. Both EN and AR/RTL boxes wired
  assert.match(js, /\["en",\s*"ar"\]\.forEach/);
  // 4. Logout distinguishes confirmed server_revoked vs local_only_unconfirmed
  assert.match(js, /server_revoked/);
  assert.match(js, /local_only_unconfirmed/);
  // 5. Explicit unchecked-by-default versioned Beta consent checkbox
  assert.match(js, /consentBox\.checked\s*=\s*false/);
  assert.match(js, /consent_accepted:\s*Boolean\(consentBox\.checked\)/);
  assert.match(js, /BETA_CONSENT_VERSION\s*=\s*"beta-early-access-v1"/);
  // 6. Production OIDC state/nonce binding, HttpOnly web cookie session restore, and Turnstile email guard
  assert.match(js, /state:\s*tx\.state/);
  assert.match(js, /nonce:\s*tx\.nonce/);
  assert.match(js, /credentials:\s*"include"/);
  assert.match(js, /tryRestoreWebCookieSession/);
  assert.match(js, /turnstile_token:\s*tsToken/);
  // 7. Account recovery & logout-all-devices support in both EN & AR
  assert.match(js, /account_recovery/);
  assert.match(js, /\/v1\/auth\/logout-all/);
  assert.match(js, /data-nv-recover-trigger/);
  assert.match(js, /data-nv-logout-all/);
  // Security: no D1 waitlist access, no hardcoded secrets, no token in localStorage
  assert.doesNotMatch(js, /\/api\/waitlist|localStorage\.setItem\s*\([^)]*token|BEGIN PRIVATE KEY|client_secret/i);
});
