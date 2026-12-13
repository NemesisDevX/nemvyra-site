import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost, onRequestGet } from '../functions/api/waitlist.js';

function makeEnv(opts = {}) {
  const rows = new Set(opts.existing || []);
  const limit = { hits: opts.hits || 0 };
  const db = {
    prepare(sql) {
      return {
        args: [],
        bind(...args) { this.args = args; return this; },
        async run() {
          if (opts.failDb) throw new Error('D1_ERROR: no such table');
          if (sql.startsWith('INSERT INTO waitlist')) {
            const email = this.args[0];
            if (rows.has(email)) throw new Error('D1_ERROR: UNIQUE constraint failed: waitlist.email');
            rows.add(email);
          }
          if (sql.startsWith('INSERT INTO rate_limit')) limit.hits += 1;
          return { success: true };
        },
        async first() {
          if (opts.failDb) throw new Error('D1_ERROR: no such table');
          if (sql.startsWith('SELECT COUNT(*)')) return { n: limit.hits };
          return null;
        },
      };
    },
  };
  return { env: { DB: db, TURNSTILE_SECRET: opts.noSecret ? undefined : 'test-secret' }, rows };
}

const req = (body, ip = '203.0.113.7') => new Request('https://nemvyra.com/api/waitlist', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'CF-Connecting-IP': ip },
  body: JSON.stringify(body),
});

const turnstile = (success) => async () => new Response(JSON.stringify({ success }), { status: 200 });

test('stores a valid email and returns ok', async () => {
  const { env, rows } = makeEnv();
  const res = await onRequestPost({ request: req({ email: 'a@example.com', token: 't' }), env, fetch: turnstile(true) });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.ok(rows.has('a@example.com'));
});

test('rejects a duplicate email with 409', async () => {
  const { env } = makeEnv({ existing: ['a@example.com'] });
  const res = await onRequestPost({ request: req({ email: 'A@example.com', token: 't' }), env, fetch: turnstile(true) });
  assert.equal(res.status, 409);
  assert.equal((await res.json()).error, 'duplicate');
});

test('rejects a failed Turnstile check', async () => {
  const { env, rows } = makeEnv();
  const res = await onRequestPost({ request: req({ email: 'b@example.com', token: 'bad' }), env, fetch: turnstile(false) });
  assert.equal(res.status, 400);
  assert.equal(rows.size, 0);
});

test('rejects a missing Turnstile token', async () => {
  const { env } = makeEnv();
  const res = await onRequestPost({ request: req({ email: 'c@example.com' }), env, fetch: turnstile(true) });
  assert.equal((await res.json()).error, 'missing_token');
});

test('rejects an invalid email', async () => {
  const { env } = makeEnv();
  const res = await onRequestPost({ request: req({ email: 'nope', token: 't' }), env, fetch: turnstile(true) });
  assert.equal((await res.json()).error, 'invalid_email');
});

test('honeypot stores nothing', async () => {
  const { env, rows } = makeEnv();
  const res = await onRequestPost({ request: req({ email: 'd@example.com', token: 't', company: 'bot' }), env, fetch: turnstile(true) });
  assert.equal(res.status, 200);
  assert.equal(rows.size, 0);
});

test('rate limits after the allowance is used', async () => {
  const { env } = makeEnv({ hits: 10 });
  const res = await onRequestPost({ request: req({ email: 'e@example.com', token: 't' }), env, fetch: turnstile(true) });
  assert.equal(res.status, 429);
});

test('fails closed with 503 when D1 is down', async () => {
  const { env } = makeEnv({ failDb: true });
  const res = await onRequestPost({ request: req({ email: 'g@example.com', token: 't' }), env, fetch: turnstile(true) });
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, 'limiter_unavailable');
});

test('rejects GET', async () => {
  const res = await onRequestGet();
  assert.equal(res.status, 405);
});
