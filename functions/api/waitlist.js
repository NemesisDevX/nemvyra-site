// POST /api/waitlist - Cloudflare Pages Function
// Turnstile is verified server-side, submissions are rate limited per IP,
// duplicate emails are rejected by a UNIQUE constraint, and the browser only
// sees {ok:true} after the row is committed to D1.

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_MAX = 10;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

async function verifyTurnstile(token, ip, env, fetchImpl) {
  if (!env.TURNSTILE_SECRET) return { success: false, error: 'missing_secret' };
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const res = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form,
  });
  if (!res.ok) return { success: false, error: 'siteverify_http_' + res.status };
  return res.json();
}

// Fails closed on purpose: if the limiter cannot read or write D1, the caller
// answers 503 instead of letting the submission through unprotected.
async function withinRateLimit(env, ip) {
  const now = Date.now();
  await env.DB.prepare('INSERT INTO rate_limit (ip, ts) VALUES (?, ?)').bind(ip, now).run();
  const row = await env.DB
    .prepare('SELECT COUNT(*) AS n FROM rate_limit WHERE ip = ? AND ts > ?')
    .bind(ip, now - RATE_WINDOW_MS)
    .first();
  if (Math.random() < 0.02) {
    await env.DB.prepare('DELETE FROM rate_limit WHERE ts < ?').bind(now - 86400000).run();
  }
  return (row && row.n ? row.n : 0) <= RATE_MAX;
}

export async function onRequestPost({ request, env, fetch: fetchOverride }) {
  const fetchImpl = fetchOverride || fetch;
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }

  const email = String(body.email || '').trim().toLowerCase();
  const lang = body.lang === 'ar' ? 'ar' : 'en';
  if (!EMAIL_RE.test(email) || email.length > 254) return json({ ok: false, error: 'invalid_email' }, 400);

  // Honeypot: humans never fill the hidden field.
  if (body.company) return json({ ok: true }, 200);

  const token = String(body.token || '');
  if (!token) return json({ ok: false, error: 'missing_token' }, 400);

  const ip = request.headers.get('CF-Connecting-IP') || '';

  let verdict;
  try {
    verdict = await verifyTurnstile(token, ip, env, fetchImpl);
  } catch {
    return json({ ok: false, error: 'verification_unavailable' }, 503);
  }
  if (!verdict || verdict.success !== true) return json({ ok: false, error: 'turnstile_failed' }, 400);

  let withinLimit;
  try {
    withinLimit = await withinRateLimit(env, ip || 'unknown');
  } catch {
    return json({ ok: false, error: 'limiter_unavailable' }, 503);
  }
  if (!withinLimit) return json({ ok: false, error: 'rate_limited' }, 429);

  try {
    await env.DB
      .prepare('INSERT INTO waitlist (email, lang, created_at) VALUES (?, ?, ?)')
      .bind(email, lang, new Date().toISOString())
      .run();
  } catch (err) {
    if (String((err && err.message) || '').includes('UNIQUE')) return json({ ok: false, error: 'duplicate' }, 409);
    return json({ ok: false, error: 'storage_unavailable' }, 503);
  }

  return json({ ok: true }, 200);
}

export async function onRequestGet() {
  return json({ ok: false, error: 'method_not_allowed' }, 405);
}
