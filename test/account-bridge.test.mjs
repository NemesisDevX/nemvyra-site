import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

test('account-bridge.js enforces fail-closed production defaults and strict loopback redirect validation', () => {
  const js = readFileSync(resolve(root, 'assets/account-bridge.js'), 'utf8');
  assert.match(js, /DESKTOP_CALLBACK_RE\s*=\s*\/\^http:\\\/\\\/127\\\.0\\\.0\\\.1:\[0-9\]\{4,5\}\\\/callback\$\//);
  assert.match(js, /\/v1\/auth\/config/);
  assert.match(js, /\/v1\/account\/snapshot/);
  assert.match(js, /Pro & Max: Coming Soon \/ Inactive/);
  // Never touches D1 waitlist, never embeds secrets, never stores tokens in localStorage
  assert.doesNotMatch(js, /\/api\/waitlist|localStorage\.setItem\s*\([^)]*token|BEGIN PRIVATE KEY|client_secret/i);
});
