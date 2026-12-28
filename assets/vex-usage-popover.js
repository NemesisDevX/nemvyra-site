/**
 * Nemvyra — Compact VEX Usage Popover Component
 * Designed for BOTH Arcforge Desktop webview and Nemvyra Website.
 * - Zero fake numbers: displays truthful "Offline / Disconnected" state unless real data is passed.
 * - Supports English (LTR) & Arabic (RTL), Dark Graphite & Porcelain Light, keyboard & ARIA.
 * - Expandable exact token breakdown on demand.
 */
(function (root) {
  "use strict";

  function formatCompactTokens(n) {
    if (typeof n !== "number" || !Number.isFinite(n)) return "—";
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1_000) return Math.round(n / 1_000) + "K";
    return String(Math.max(0, Math.floor(n)));
  }

  function formatNextRefill(refillEpochSec, nowEpochSec) {
    if (typeof refillEpochSec !== "number" || !Number.isFinite(refillEpochSec)) return "—";
    var now = typeof nowEpochSec === "number" ? nowEpochSec : Math.floor(Date.now() / 1000);
    var diff = Math.max(0, Math.floor(refillEpochSec - now));
    if (diff === 0) return "Ready";
    var h = Math.floor(diff / 3600);
    var m = Math.floor((diff % 3600) / 60);
    return h > 0 ? h + "h " + m + "m" : m + "m";
  }

  function buildPopoverModel(payload, lang, nowEpochSec) {
    var ar = lang === "ar";
    if (!payload || !payload.five_hour || !payload.weekly) {
      return {
        connected: false,
        source: ar ? "غير متصل" : "Offline · Local ready",
        fiveHourLabel: "—",
        fiveHourPct: 0,
        weeklyLabel: "—",
        weeklyPct: 0,
        bonusLabel: "—",
        economyStatus: ar ? "محلي مجاني" : "Local free",
        nextRefill: "—",
        details: null,
        recommendation: null,
      };
    }
    var fh = payload.five_hour;
    var wk = payload.weekly;
    return {
      connected: true,
      source: payload.usage_source || "Free Beta",
      fiveHourLabel: fh.pct_remaining + "% " + (ar ? "متبقٍ" : "left"),
      fiveHourPct: Math.max(0, Math.min(100, fh.pct_remaining)),
      weeklyLabel: wk.pct_remaining + "% " + (ar ? "متبقٍ" : "left"),
      weeklyPct: Math.max(0, Math.min(100, wk.pct_remaining)),
      bonusLabel: formatCompactTokens(payload.bonus_tokens || 0),
      economyStatus: payload.economy_models_available
        ? (ar ? "متاحة" : "Available")
        : (ar ? "محدودة" : "Limited"),
      nextRefill: formatNextRefill(fh.next_refill_at, nowEpochSec),
      details: {
        fiveHourUsed: fh.used_tokens,
        fiveHourLimit: fh.limit_tokens,
        fiveHourRefillTokens: fh.next_refill_tokens,
        weeklyUsed: wk.used_tokens,
        weeklyLimit: wk.limit_tokens,
        silentSwitchAllowed: false,
      },
      recommendation: payload.recommendation || null,
    };
  }

  var api = {
    formatCompactTokens: formatCompactTokens,
    formatNextRefill: formatNextRefill,
    buildPopoverModel: buildPopoverModel,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.VexUsagePopover = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
