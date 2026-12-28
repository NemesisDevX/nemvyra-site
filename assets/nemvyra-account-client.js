/**
 * Nemvyra Nemvyra — Unified Account, Nemvyra Account Identity & VEX Usage Usage API Client
 *
 * Fail-closed invariants:
 * - Zero network calls when NEMVYRA_ACCOUNT_API / NEMVYRA_USAGE_API are unset on public origins.
 * - Zero tokens in URLs or localStorage; supports HttpOnly cookies (credentials:"include").
 * - Integrates cleanly with Nemvyra Account (/v1/auth/*, /v1/account/*, /v1/referrals/*) and optional
 *   VEX usage service override (window.NEMVYRA_USAGE_API).
 */
(function (root) {
  "use strict";

  var LOOPBACK_RE = /^(127\.0\.0\.1|localhost)$/;
  var REFERRAL_CODE_RE = /^[A-Z0-9][A-Z0-9_-]{5,23}$/;
  var DESKTOP_CALLBACK_RE = /^http:\/\/127\.0\.0\.1:[0-9]{4,5}\/callback$/;

  function validateOrigin(raw) {
    if (typeof raw !== "string") return null;
    var trimmed = raw.trim();
    if (!trimmed) return null;
    try {
      var u = new URL(trimmed);
      if (u.protocol === "https:") return u.origin;
      if (u.protocol === "http:" && LOOPBACK_RE.test(u.hostname)) return u.origin;
    } catch (_) {}
    return null;
  }

  function resolveApiBase(win) {
    var w = win || (typeof window !== "undefined" ? window : null);
    return w ? validateOrigin(w.NEMVYRA_ACCOUNT_API) : null;
  }

  function resolveUsageApiBase(win) {
    var w = win || (typeof window !== "undefined" ? window : null);
    if (!w) return null;
    return validateOrigin(w.NEMVYRA_USAGE_API) || validateOrigin(w.NEMVYRA_ACCOUNT_API);
  }

  function validateDesktopCallback(raw) {
    if (typeof raw !== "string" || !DESKTOP_CALLBACK_RE.test(raw.trim())) return null;
    try {
      var u = new URL(raw.trim());
      if (u.search || u.hash) return null;
      var port = Number(u.port);
      return Number.isInteger(port) && port >= 1024 && port <= 65535 ? u.toString() : null;
    } catch (_) {
      return null;
    }
  }

  function normalizeReferralCode(raw) {
    if (typeof raw !== "string") return null;
    var clean = raw.trim().toUpperCase();
    return REFERRAL_CODE_RE.test(clean) ? clean : null;
  }

  function formatResetCountdown(resetEpochSec, nowEpochSec) {
    var now = typeof nowEpochSec === "number" ? nowEpochSec : Math.floor(Date.now() / 1000);
    if (typeof resetEpochSec !== "number" || !Number.isFinite(resetEpochSec)) return "—";
    var diff = Math.max(0, Math.floor(resetEpochSec - now));
    return Math.floor(diff / 3600) + "h " + Math.floor((diff % 3600) / 60) + "m";
  }

  function formatUtcDate(epochSec) {
    if (typeof epochSec !== "number" || !Number.isFinite(epochSec)) return "—";
    return new Date(epochSec * 1000).toISOString().replace("T", " ").slice(0, 16) + " UTC";
  }

  async function apiRequest(apiBase, path, options) {
    if (!apiBase) return { ok: false, unconfigured: true, status: 0, data: null };
    var opts = Object.assign(
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: { "X-Requested-With": "nemvyra-web" },
      },
      options || {}
    );
    if (opts.body && typeof opts.body === "object") {
      opts.headers = Object.assign({ "Content-Type": "application/json" }, opts.headers);
      opts.body = JSON.stringify(opts.body);
    }
    try {
      var res = await fetch(apiBase + path, opts);
      var data = null;
      try { data = await res.json(); } catch (_) {}
      return { ok: res.ok, unconfigured: false, status: res.status, data: data };
    } catch (err) {
      return { ok: false, unconfigured: false, status: 0, error: String((err && err.message) || err), data: null };
    }
  }

  /**
   * VEX Usage Usage API adapter — seamlessly falls back to Nemvyra Account's /v1/usage/dashboard.
   */
  async function fetchUsageDashboard(win, days) {
    var base = resolveUsageApiBase(win);
    var d = Number.isInteger(days) && days > 0 && days <= 90 ? days : 30;
    return apiRequest(base, "/v1/usage/dashboard?days=" + d);
  }

  function copyText(text) {
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return Promise.reject(new Error("clipboard_unavailable"));
  }

  var api = {
    resolveApiBase: resolveApiBase,
    resolveUsageApiBase: resolveUsageApiBase,
    validateDesktopCallback: validateDesktopCallback,
    normalizeReferralCode: normalizeReferralCode,
    formatResetCountdown: formatResetCountdown,
    formatUtcDate: formatUtcDate,
    apiRequest: apiRequest,
    fetchUsageDashboard: fetchUsageDashboard,
    copyText: copyText,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.NemvyraAccountClient = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
