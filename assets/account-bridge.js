/**
 * Nemvyra Unified Account Portal Bridge (/account/)
 *
 * PRODUCTION SAFETY INVARIANTS:
 * - On live nemvyra.com with no verified production identity backend configured,
 *   this script performs ZERO network calls and leaves all sign-in controls strictly
 *   DISABLED (matching docs/ACCOUNT-PRODUCTION-CONTRACT.md).
 * - Resolves all 5 P0 PR #9 security review requirements:
 *   1. Real production Google OIDC/PKCE S256 redirect & exchange (/v1/auth/oidc/exchange)
 *      for both ELVEYRA desktop and website flows (no dev-only dead ends).
 *   2. Strict separation between website HTTPS callback (window.location.origin + /account/)
 *      and ELVEYRA desktop loopback callback (http://127.0.0.1:<port>/callback).
 *   3. Full English LTR & Arabic RTL wiring for both [data-locale="en"] and [data-locale="ar"].
 *   4. Honest logout distinguishing confirmed server revocation (server_revoked) from
 *      local-only sign-out when network/server revocation fails (local_only_unconfirmed).
 *   5. Explicit unchecked-by-default versioned Beta consent checkbox (beta-early-access-v1)
 *      required before POST /v1/beta/redeem.
 * - Never touches the Cloudflare D1 marketing waitlist endpoint, never stores passwords
 *   or tokens in browser storage, and never puts tokens in URLs.
 */
(function () {
  "use strict";

  var LOOPBACK_HOST = /^(127\.0\.0\.1|localhost)$/;
  var DESKTOP_CALLBACK_RE = /^http:\/\/127\.0\.0\.1:[0-9]{4,5}\/callback$/;
  var PKCE_STORAGE_KEY = "nemvyra_web_pkce_tx_v1";
  var BETA_CONSENT_VERSION = "beta-early-access-v1";

  var COPY = {
    en: {
      pillDesktop: "ELVEYRA DESKTOP SIGN-IN · ",
      pillWeb: "NEMVYRA IDENTITY · ",
      googleDesktop: "Continue with Google → Return to ELVEYRA",
      googleWeb: "Continue with Google",
      emailBtn: "Continue with email",
      unreachable: "Identity service unreachable. Sign-in remains disabled.",
      unprovisioned: "Sign-in disabled: live OAuth/email identity provider is not yet provisioned.",
      badDesktopRedirect: "Rejected untrusted desktop callback URI (loopback 127.0.0.1 required).",
      missingDesktopParams: "Missing state, nonce, or PKCE code_challenge for ELVEYRA desktop sign-in.",
      badWebOrigin: "Website sign-in requires an HTTPS origin outside local staging.",
      oauthStateMismatch: "OAuth callback state mismatch — sign-in aborted for security.",
      signedInGoogle: "Signed in with verified Nemvyra identity.",
      signedInEmail: "Signed in via verified email.",
      betaActive: "Free Beta Active",
      betaInviteReq: "Beta Invitation Required",
      proMaxNote: "Pro & Max: Coming Soon / Inactive (no prices, no checkout, no unlimited claims).",
      invitePlaceholder: "NVR-BETA-...",
      consentLabel: "I accept the Nemvyra Free Beta Terms (beta-early-access-v1): invite-gated Free tier, $0 spend ceiling, Pro/Max inactive.",
      consentRequired: "You must explicitly check the Free Beta Terms consent box before redeeming.",
      inviteEmpty: "Enter your single-use Beta invitation code.",
      redeemBtn: "Redeem Beta Invite",
      betaActivated: "Free Beta activated.",
      logoutBtn: "Sign out this session",
      logoutAllBtn: "Sign out all devices",
      logoutConfirmed: "Signed out. Server session revocation confirmed.",
      logoutAllConfirmed: "Signed out of all devices. Server revocation confirmed.",
      logoutLocalOnly: "Signed out locally only; server session revocation could not be confirmed. Retry when online or revoke from another device.",
      recoverBtn: "Recover account",
      recoverHint: "Account recovery sends a 6-digit code and revokes all prior active sessions upon verification.",
      recoverDone: "Account recovered and prior sessions revoked.",
      sessionsLabel: "Active sessions",
      emailPlaceholder: "you@company.com",
      sendCodeBtn: "Send verification code",
      otpPlaceholder: "6-digit verification code",
      verifyCodeBtn: "Verify code",
      otpSent: "Verification code initiated",
      netErr: "Network error communicating with Nemvyra identity service.",
      dailyLabel: "Daily requests",
      highLabel: "SYVRA High trials",
      devicesLabel: "Devices",
      spendLabel: "Spend ceiling: $0",
    },
    ar: {
      pillDesktop: "تسجيل دخول ELVEYRA لسطح المكتب · ",
      pillWeb: "هوية Nemvyra · ",
      googleDesktop: "المتابعة باستخدام Google ← العودة إلى ELVEYRA",
      googleWeb: "المتابعة باستخدام Google",
      emailBtn: "المتابعة بالبريد الإلكتروني",
      unreachable: "خدمة الهوية غير متاحة حالياً. يبقى تسجيل الدخول معطلاً.",
      unprovisioned: "تسجيل الدخول معطّل: مزوّد Google/البريد الإنتاجي غير مفعّل بعد.",
      badDesktopRedirect: "تم رفض رابط رجوع غير موثوق لتطبيق سطح المكتب (مطلوب 127.0.0.1).",
      missingDesktopParams: "بيانات state أو nonce أو PKCE code_challenge مفقودة لطلب سطح المكتب.",
      badWebOrigin: "يتطلب تسجيل دخول الموقع اتصال HTTPS آمن خارج بيئة الاختبار المحلية.",
      oauthStateMismatch: "تعارض في قيمة state لطلب OAuth — تم إيقاف تسجيل الدخول لحماية حسابك.",
      signedInGoogle: "تم تسجيل الدخول بهوية Nemvyra الموثّقة.",
      signedInEmail: "تم تسجيل الدخول عبر البريد الإلكتروني الموثّق.",
      betaActive: "النسخة التجريبية المجانية مفعّلة",
      betaInviteReq: "مطلوب دعوة للنسخة التجريبية",
      proMaxNote: "خطتا Pro وMax: قريباً / غير مفعّلتين (بلا أسعار أو دفع أو استخدام غير محدود).",
      invitePlaceholder: "NVR-BETA-...",
      consentLabel: "أوافق على شروط Free Beta من Nemvyra (beta-early-access-v1): باقة مجانية بدعوة، سقف إنفاق $0، وPro/Max غير مفعّلتين.",
      consentRequired: "يجب الموافقة الصريحة على شروط Free Beta قبل تفعيل كود الدعوة.",
      inviteEmpty: "أدخل كود الدعوة أحادي الاستخدام أولاً.",
      redeemBtn: "تفعيل دعوة Free Beta",
      betaActivated: "تم تفعيل Free Beta بنجاح.",
      logoutBtn: "تسجيل الخروج من هذه الجلسة",
      logoutAllBtn: "تسجيل الخروج من جميع الأجهزة",
      logoutConfirmed: "تم تسجيل الخروج وتأكيد إلغاء الجلسة من الخادم.",
      logoutAllConfirmed: "تم تسجيل الخروج من جميع الأجهزة وتأكيد الإلغاء من الخادم.",
      logoutLocalOnly: "تم تسجيل الخروج محلياً فقط؛ تعذّر تأكيد إلغاء الجلسة على الخادم. أعد المحاولة عند عودة الاتصال أو ألغها من جهاز آخر.",
      recoverBtn: "استعادة الحساب",
      recoverHint: "تُرسل استعادة الحساب رمزاً من 6 أرقام وتلغي جميع الجلسات النشطة السابقة فور التحقق.",
      recoverDone: "تمت استعادة الحساب وإلغاء الجلسات السابقة.",
      sessionsLabel: "الجلسات النشطة",
      emailPlaceholder: "you@company.com",
      sendCodeBtn: "إرسال رمز التحقق",
      otpPlaceholder: "رمز التحقق المكوّن من 6 أرقام",
      verifyCodeBtn: "تأكيد الرمز",
      otpSent: "تم إرسال طلب رمز التحقق",
      netErr: "تعذّر الاتصال بخدمة هوية Nemvyra.",
      dailyLabel: "الطلبات اليومية",
      highLabel: "تجارب SYVRA High",
      devicesLabel: "الأجهزة",
      spendLabel: "سقف الإنفاق: $0",
    },
  };

  function resolveAuthorizedApiBase() {
    var configured = typeof window.NEMVYRA_ACCOUNT_API === "string" ? window.NEMVYRA_ACCOUNT_API.trim() : "";
    if (configured) {
      try {
        var u = new URL(configured);
        if (u.protocol === "https:") return u.origin;
      } catch (_) {}
      return null;
    }
    if (!LOOPBACK_HOST.test(window.location.hostname)) {
      return null;
    }
    var params = new URLSearchParams(window.location.search);
    var qApi = (params.get("cloud_api") || "").trim();
    if (!qApi) return null;
    try {
      var parsed = new URL(qApi);
      if (parsed.protocol === "https:" || (parsed.protocol === "http:" && LOOPBACK_HOST.test(parsed.hostname))) {
        return parsed.origin;
      }
    } catch (_) {}
    return null;
  }

  function validateDesktopRedirect(raw) {
    if (!raw || !DESKTOP_CALLBACK_RE.test(raw)) return null;
    try {
      var u = new URL(raw);
      if (u.search || u.hash) return null;
      var port = Number(u.port);
      if (!Number.isInteger(port) || port < 1024 || port > 65535) return null;
      return u.toString();
    } catch (_) {
      return null;
    }
  }

  function resolveWebCallbackUri() {
    var isLoopback = LOOPBACK_HOST.test(window.location.hostname);
    if (!isLoopback && window.location.protocol !== "https:") {
      return null;
    }
    return window.location.origin + "/account/";
  }

  function randomBase64Url(byteLen) {
    var bytes = new Uint8Array(byteLen);
    window.crypto.getRandomValues(bytes);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  async function sha256Base64Url(input) {
    var data = new TextEncoder().encode(input);
    var digest = await window.crypto.subtle.digest("SHA-256", data);
    var bytes = new Uint8Array(digest);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function setStatus(container, text, isError, stateAttr) {
    var el = container.querySelector("[data-nv-live-status]");
    if (!el) {
      el = document.createElement("p");
      el.setAttribute("data-nv-live-status", "1");
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      el.className = "micro-note";
      el.style.marginTop = "12px";
      container.appendChild(el);
    }
    if (stateAttr) {
      el.setAttribute("data-nv-logout-state", stateAttr);
    } else {
      el.removeAttribute("data-nv-logout-state");
    }
    el.style.color = isError ? "#f27474" : "#5ec28f";
    el.textContent = text;
  }

  function renderAccountSnapshotAll(boxes, apiBase, stateObj) {
    boxes.forEach(function (entry) {
      renderAccountSnapshot(entry.box, entry.locale, boxes, apiBase, stateObj);
    });
  }

  function renderAccountSnapshot(container, locale, allBoxes, apiBase, stateObj) {
    var t = COPY[locale] || COPY.en;
    var snap = stateObj.snapshot;
    var oldPanel = container.querySelector("[data-nv-account-panel]");
    if (oldPanel) oldPanel.remove();
    if (!snap) return;

    var panel = document.createElement("div");
    panel.setAttribute("data-nv-account-panel", "1");
    panel.style.marginTop = "16px";
    panel.style.padding = "14px";
    panel.style.border = "1px solid rgba(122,162,247,0.3)";
    panel.style.borderRadius = "10px";

    var betaText = snap.beta && snap.beta.eligible
      ? t.betaActive + " (" + (snap.beta.cohort_id || "enrolled") + ")"
      : t.betaInviteReq;
    var q = snap.quota || {};
    var sess = snap.session || {};
    var quotaText =
      t.dailyLabel + ": " + (q.daily_model_requests_used || 0) + "/" + (q.daily_model_requests_limit || 60) +
      " | " + t.highLabel + ": " + (q.high_trial_remaining != null ? q.high_trial_remaining : 5) + "/" + (q.high_trial_limit || 5) +
      " | " + t.devicesLabel + ": " + (q.active_devices || 0) + "/" + (q.max_devices || 3) +
      " | " + t.sessionsLabel + ": " + (sess.active_session_count || 0) +
      " | " + t.spendLabel;

    var heading = document.createElement("h3");
    heading.textContent = snap.display_name + " (" + (snap.email || snap.user_id) + ")";
    panel.appendChild(heading);

    var pUid = document.createElement("p");
    pUid.className = "micro-note";
    pUid.setAttribute("data-nv-user-id", snap.user_id);
    pUid.textContent = "ID: " + snap.user_id + " | Plan: " + (snap.plan ? snap.plan.plan_id : "free") + " | " + betaText;
    panel.appendChild(pUid);

    var pQuota = document.createElement("p");
    pQuota.className = "micro-note";
    pQuota.setAttribute("data-nv-quota", "1");
    pQuota.textContent = quotaText;
    panel.appendChild(pQuota);

    var pPlans = document.createElement("p");
    pPlans.className = "micro-note";
    pPlans.textContent = t.proMaxNote;
    panel.appendChild(pPlans);

    if (snap.beta && !snap.beta.eligible) {
      var consentLabel = document.createElement("label");
      consentLabel.style.display = "flex";
      consentLabel.style.alignItems = "flex-start";
      consentLabel.style.gap = "8px";
      consentLabel.style.marginTop = "10px";
      consentLabel.style.fontSize = "12px";

      var consentBox = document.createElement("input");
      consentBox.type = "checkbox";
      consentBox.checked = false; // Explicit unchecked-by-default versioned consent
      consentBox.setAttribute("data-nv-beta-consent", "1");

      var consentText = document.createElement("span");
      consentText.textContent = t.consentLabel;
      consentLabel.appendChild(consentBox);
      consentLabel.appendChild(consentText);
      panel.appendChild(consentLabel);

      var invWrap = document.createElement("div");
      invWrap.style.marginTop = "10px";
      invWrap.style.display = "flex";
      invWrap.style.gap = "8px";
      invWrap.style.flexWrap = "wrap";

      var invInput = document.createElement("input");
      invInput.type = "text";
      invInput.dir = "ltr";
      invInput.placeholder = t.invitePlaceholder;
      invInput.setAttribute("data-nv-invite-input", "1");
      invInput.setAttribute("aria-label", t.redeemBtn);

      var invBtn = document.createElement("button");
      invBtn.type = "button";
      invBtn.className = "btn-n primary";
      invBtn.setAttribute("data-nv-invite-submit", "1");
      invBtn.textContent = t.redeemBtn;

      invBtn.addEventListener("click", async function () {
        if (!consentBox.checked) {
          return setStatus(container, t.consentRequired, true);
        }
        var code = (invInput.value || "").trim();
        if (!code) {
          return setStatus(container, t.inviteEmpty, true);
        }
        try {
          var res = await fetch(apiBase + "/v1/beta/redeem", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": "Bearer " + stateObj.bearer,
              "X-Requested-With": "nemvyra-web",
            },
            body: JSON.stringify({
              invite_code: code,
              consent_accepted: Boolean(consentBox.checked),
              beta_consent_version: BETA_CONSENT_VERSION,
              marketing_opt_in: false,
            }),
          });
          var body = await res.json().catch(function () { return {}; });
          if (!res.ok) {
            return setStatus(container, (body.error && body.error.message) || t.netErr, true);
          }
          var sRes = await fetch(apiBase + "/v1/account/snapshot", {
            headers: { "Authorization": "Bearer " + stateObj.bearer },
          });
          if (sRes.ok) {
            stateObj.snapshot = await sRes.json();
            renderAccountSnapshotAll(allBoxes, apiBase, stateObj);
          }
          allBoxes.forEach(function (entry) {
            setStatus(entry.box, (COPY[entry.locale] || COPY.en).betaActivated, false);
          });
        } catch (_) {
          setStatus(container, t.netErr, true);
        }
      });

      invWrap.appendChild(invInput);
      invWrap.appendChild(invBtn);
      panel.appendChild(invWrap);
    }

    var actRow = document.createElement("div");
    actRow.style.marginTop = "12px";
    actRow.style.display = "flex";
    actRow.style.gap = "8px";
    actRow.style.flexWrap = "wrap";

    var loBtn = document.createElement("button");
    loBtn.type = "button";
    loBtn.className = "btn-n";
    loBtn.setAttribute("data-nv-logout", "1");
    loBtn.textContent = t.logoutBtn;
    loBtn.addEventListener("click", async function () {
      var serverRevoked = false;
      try {
        var r = await fetch(apiBase + "/v1/auth/logout", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + stateObj.bearer,
            "Idempotency-Key": "web-logout-" + randomBase64Url(12),
            "X-Requested-With": "nemvyra-web",
          },
          body: JSON.stringify({ session_id: stateObj.sessionId }),
        });
        var body = await r.json().catch(function () { return {}; });
        serverRevoked = Boolean(r.ok && body && body.revoked === true);
      } catch (_) {
        serverRevoked = false;
      }
      stateObj.bearer = null;
      stateObj.sessionId = null;
      stateObj.snapshot = null;
      allBoxes.forEach(function (entry) {
        var oldP = entry.box.querySelector("[data-nv-account-panel]");
        if (oldP) oldP.remove();
        var ct = COPY[entry.locale] || COPY.en;
        if (serverRevoked) {
          setStatus(entry.box, ct.logoutConfirmed, false, "server_revoked");
        } else {
          setStatus(entry.box, ct.logoutLocalOnly, true, "local_only_unconfirmed");
        }
      });
    });

    var loAllBtn = document.createElement("button");
    loAllBtn.type = "button";
    loAllBtn.className = "btn-n";
    loAllBtn.setAttribute("data-nv-logout-all", "1");
    loAllBtn.textContent = t.logoutAllBtn;
    loAllBtn.addEventListener("click", async function () {
      var serverRevoked = false;
      try {
        var r = await fetch(apiBase + "/v1/auth/logout-all", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + stateObj.bearer,
            "Idempotency-Key": "web-logout-all-" + randomBase64Url(12),
            "X-Requested-With": "nemvyra-web",
          },
          body: "{}",
        });
        var body = await r.json().catch(function () { return {}; });
        serverRevoked = Boolean(r.ok && typeof body.revoked_count === "number");
      } catch (_) {
        serverRevoked = false;
      }
      stateObj.bearer = null;
      stateObj.sessionId = null;
      stateObj.snapshot = null;
      allBoxes.forEach(function (entry) {
        var oldP = entry.box.querySelector("[data-nv-account-panel]");
        if (oldP) oldP.remove();
        var ct = COPY[entry.locale] || COPY.en;
        if (serverRevoked) {
          setStatus(entry.box, ct.logoutAllConfirmed, false, "server_revoked");
        } else {
          setStatus(entry.box, ct.logoutLocalOnly, true, "local_only_unconfirmed");
        }
      });
    });

    actRow.appendChild(loBtn);
    actRow.appendChild(loAllBtn);
    panel.appendChild(actRow);
    container.appendChild(panel);
  }

  async function tryCompleteWebOAuthReturn(boxes, apiBase, stateObj) {
    var params = new URLSearchParams(window.location.search);
    var code = (params.get("code") || "").trim();
    var returnedState = (params.get("state") || "").trim();
    if (!code || params.get("desktop_redirect")) return false;

    var rawTx = null;
    try {
      rawTx = sessionStorage.getItem(PKCE_STORAGE_KEY);
      sessionStorage.removeItem(PKCE_STORAGE_KEY);
    } catch (_) {}

    // Strip code & state from URL bar immediately so auth codes never persist in history
    try {
      var cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete("code");
      cleanUrl.searchParams.delete("state");
      window.history.replaceState({}, document.title, cleanUrl.toString());
    } catch (_) {}

    if (!rawTx) return false;
    var tx;
    try {
      tx = JSON.parse(rawTx);
    } catch (_) {
      return false;
    }
    if (!tx.state || returnedState !== tx.state) {
      boxes.forEach(function (entry) {
        setStatus(entry.box, (COPY[entry.locale] || COPY.en).oauthStateMismatch, true);
      });
      return true;
    }

    var exchangePath = tx.auth_mode === "jwks" ? "/v1/auth/oidc/exchange" : "/v1/auth/pkce/exchange";
    try {
      var exRes = await fetch(apiBase + exchangePath, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
        body: JSON.stringify({
          code: code,
          code_verifier: tx.code_verifier,
          redirect_uri: tx.redirect_uri,
          state: tx.state,
          nonce: tx.nonce,
          device_name: "Nemvyra Web Browser",
          platform: "web",
          device_fingerprint_hash: await sha256Base64Url("nemvyra-web-" + navigator.userAgent),
        }),
      });
      var exBody = await exRes.json().catch(function () { return {}; });
      if (!exRes.ok || !exBody.access_token) {
        boxes.forEach(function (entry) {
          setStatus(entry.box, (exBody.error && exBody.error.message) || (COPY[entry.locale] || COPY.en).netErr, true);
        });
        return true;
      }
      stateObj.bearer = exBody.access_token;
      stateObj.sessionId = exBody.session_id;
      var snapRes = await fetch(apiBase + "/v1/account/snapshot", {
        headers: { "Authorization": "Bearer " + stateObj.bearer },
      });
      if (snapRes.ok) {
        stateObj.snapshot = await snapRes.json();
        renderAccountSnapshotAll(boxes, apiBase, stateObj);
        boxes.forEach(function (entry) {
          setStatus(entry.box, (COPY[entry.locale] || COPY.en).signedInGoogle, false);
        });
      }
    } catch (_) {
      boxes.forEach(function (entry) {
        setStatus(entry.box, (COPY[entry.locale] || COPY.en).netErr, true);
      });
    }
    return true;
  }

  async function tryRestoreWebCookieSession(boxes, apiBase, stateObj) {
    try {
      var res = await fetch(apiBase + "/v1/auth/session/refresh", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
        body: "{}",
      });
      if (!res.ok) return false;
      var body = await res.json().catch(function () { return {}; });
      if (!body || !body.access_token) return false;
      stateObj.bearer = body.access_token;
      stateObj.sessionId = body.session_id;
      var snapRes = await fetch(apiBase + "/v1/account/snapshot", {
        headers: { "Authorization": "Bearer " + stateObj.bearer },
      });
      if (!snapRes.ok) {
        stateObj.bearer = null;
        stateObj.sessionId = null;
        return false;
      }
      stateObj.snapshot = await snapRes.json();
      renderAccountSnapshotAll(boxes, apiBase, stateObj);
      return true;
    } catch (_) {
      return false;
    }
  }

  function wireLocaleBox(entry, allBoxes, apiBase, cfg, desktopCtx, stateObj) {
    var box = entry.box;
    var locale = entry.locale;
    var t = COPY[locale] || COPY.en;
    var params = new URLSearchParams(window.location.search);

    var pill = box.querySelector(".status-pill");
    if (pill) {
      pill.textContent = (desktopCtx.redirect ? t.pillDesktop : t.pillWeb) + String(cfg.environment || "staging").toUpperCase();
    }

    var buttons = box.querySelectorAll("button.signin-choice");
    var googleBtn = buttons[0];
    var emailBtn = buttons[1];

    if (googleBtn && cfg.google_oauth_enabled) {
      googleBtn.disabled = false;
      googleBtn.textContent = desktopCtx.redirect ? t.googleDesktop : t.googleWeb;
      googleBtn.addEventListener("click", async function () {
        googleBtn.disabled = true;
        try {
          // Path A: ELVEYRA Desktop loopback flow (http://127.0.0.1:<port>/callback)
          if (desktopCtx.redirect) {
            if (!desktopCtx.state || !desktopCtx.nonce || (cfg.auth_mode === "jwks" && !desktopCtx.codeChallenge)) {
              setStatus(box, t.missingDesktopParams, true);
              return;
            }
            if (cfg.auth_mode === "jwks" && cfg.oidc_authorize_url) {
              var liveUrl = new URL(cfg.oidc_authorize_url);
              liveUrl.searchParams.set("provider", "google");
              liveUrl.searchParams.set("response_type", "code");
              liveUrl.searchParams.set("code_challenge", desktopCtx.codeChallenge);
              liveUrl.searchParams.set("code_challenge_method", "S256");
              liveUrl.searchParams.set("state", desktopCtx.state);
              liveUrl.searchParams.set("nonce", desktopCtx.nonce);
              liveUrl.searchParams.set("redirect_uri", desktopCtx.redirect);
              liveUrl.searchParams.set("redirect_to", desktopCtx.redirect);
              window.location.assign(liveUrl.toString());
              return;
            }
            if (cfg.auth_mode === "dev_hs256" && LOOPBACK_HOST.test(window.location.hostname)) {
              var testEmail = (params.get("sandbox_email") || "desktop-user@example.com").trim();
              var testSub = (params.get("sandbox_sub") || "google-desktop-sandbox-user").trim();
              var testName = (params.get("sandbox_name") || "ELVEYRA Beta User").trim();
              var cbRes = await fetch(apiBase + "/v1/auth/pkce/callback", {
                method: "POST",
                headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
                body: JSON.stringify({
                  state: desktopCtx.state,
                  nonce: desktopCtx.nonce,
                  subject: testSub,
                  email: testEmail,
                  email_verified: true,
                  display_name: testName,
                }),
              });
              var cbBody = await cbRes.json().catch(function () { return {}; });
              if (!cbRes.ok || !cbBody.code) {
                setStatus(box, (cbBody.error && cbBody.error.message) || t.netErr, true);
                return;
              }
              window.location.assign(
                desktopCtx.redirect +
                  "?code=" + encodeURIComponent(cbBody.code) +
                  "&state=" + encodeURIComponent(desktopCtx.state)
              );
              return;
            }
            setStatus(box, t.unprovisioned, true);
            return;
          }

          // Path B: Regular Website HTTPS callback flow (NEVER uses desktop loopback!)
          var webRedirect = resolveWebCallbackUri();
          if (!webRedirect) {
            setStatus(box, t.badWebOrigin, true);
            return;
          }
          var verifier = randomBase64Url(48);
          var challenge = await sha256Base64Url(verifier);
          var st = randomBase64Url(24);
          var nc = randomBase64Url(24);
          var devFp = await sha256Base64Url("nemvyra-web-" + navigator.userAgent);

          var startRes = await fetch(apiBase + "/v1/auth/pkce/start", {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
            body: JSON.stringify({
              provider: "google",
              code_challenge: challenge,
              code_challenge_method: "S256",
              state: st,
              nonce: nc,
              redirect_uri: webRedirect,
              device_name: "Nemvyra Web Browser",
              platform: "web",
              device_fingerprint_hash: devFp,
            }),
          });
          var startBody = await startRes.json().catch(function () { return {}; });
          if (!startRes.ok) {
            setStatus(box, (startBody.error && startBody.error.message) || t.netErr, true);
            return;
          }

          // Persist ephemeral PKCE transaction in sessionStorage (never tokens!)
          try {
            sessionStorage.setItem(
              PKCE_STORAGE_KEY,
              JSON.stringify({
                code_verifier: verifier,
                state: st,
                nonce: nc,
                redirect_uri: webRedirect,
                auth_mode: cfg.auth_mode,
              })
            );
          } catch (_) {}

          if (startBody.mode === "oidc_live" && startBody.authorization_url) {
            window.location.assign(startBody.authorization_url);
            return;
          }
          if (cfg.auth_mode === "dev_hs256" && LOOPBACK_HOST.test(window.location.hostname)) {
            var webEmail = (params.get("sandbox_email") || "web-user@example.com").trim();
            var webSub = (params.get("sandbox_sub") || "google-web-sandbox-user").trim();
            var cb2 = await fetch(apiBase + "/v1/auth/pkce/callback", {
              method: "POST",
              headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
              body: JSON.stringify({
                state: st,
                nonce: nc,
                subject: webSub,
                email: webEmail,
                email_verified: true,
                display_name: "Nemvyra Web User",
              }),
            });
            var cb2Body = await cb2.json().catch(function () { return {}; });
            if (!cb2.ok || !cb2Body.code) {
              setStatus(box, (cb2Body.error && cb2Body.error.message) || t.netErr, true);
              return;
            }
            var returnWeb = new URL(webRedirect);
            returnWeb.searchParams.set("cloud_api", apiBase);
            returnWeb.searchParams.set("code", cb2Body.code);
            returnWeb.searchParams.set("state", st);
            window.location.assign(returnWeb.toString());
            return;
          }
          setStatus(box, t.unprovisioned, true);
        } catch (_) {
          setStatus(box, t.netErr, true);
        } finally {
          googleBtn.disabled = false;
        }
      });
    }

    if (emailBtn && cfg.email_otp_enabled) {
      function openEmailOtpFlow(purpose) {
        var existing = box.querySelector("[data-nv-email-panel]");
        if (existing) existing.remove();
        var wrap = document.createElement("div");
        wrap.setAttribute("data-nv-email-panel", purpose);
        wrap.style.marginTop = "12px";
        wrap.style.display = "flex";
        wrap.style.flexDirection = "column";
        wrap.style.gap = "8px";

        if (purpose === "account_recovery") {
          var hint = document.createElement("p");
          hint.className = "micro-note";
          hint.textContent = t.recoverHint;
          wrap.appendChild(hint);
        }

        var emIn = document.createElement("input");
        emIn.type = "email";
        emIn.dir = "ltr";
        emIn.placeholder = t.emailPlaceholder;
        emIn.setAttribute("data-nv-email-input", "1");
        emIn.setAttribute("aria-label", purpose === "account_recovery" ? t.recoverBtn : t.emailBtn);

        var sendBtn = document.createElement("button");
        sendBtn.type = "button";
        sendBtn.className = "btn-n primary";
        sendBtn.setAttribute("data-nv-email-send", "1");
        sendBtn.textContent = t.sendCodeBtn;

        var codeIn = document.createElement("input");
        codeIn.type = "text";
        codeIn.dir = "ltr";
        codeIn.placeholder = t.otpPlaceholder;
        codeIn.setAttribute("data-nv-otp-input", "1");
        codeIn.setAttribute("aria-label", t.otpPlaceholder);
        codeIn.hidden = true;

        var verifyBtn = document.createElement("button");
        verifyBtn.type = "button";
        verifyBtn.className = "btn-n primary";
        verifyBtn.setAttribute("data-nv-otp-verify", "1");
        verifyBtn.textContent = t.verifyCodeBtn;
        verifyBtn.hidden = true;

        var turnstileBox = null;
        var turnstileWidgetId = null;
        if (cfg.turnstile_enabled && cfg.turnstile_site_key) {
          turnstileBox = document.createElement("div");
          turnstileBox.setAttribute("data-nv-turnstile", "1");
          turnstileBox.style.margin = "4px 0";
        }

        sendBtn.addEventListener("click", async function () {
          var em = (emIn.value || "").trim();
          var tsToken = null;
          if (turnstileBox) {
            var tsIn = turnstileBox.querySelector('input[name="cf-turnstile-response"]');
            if (tsIn && tsIn.value) tsToken = tsIn.value;
            else if (window.turnstile && turnstileWidgetId != null) {
              try { tsToken = window.turnstile.getResponse(turnstileWidgetId) || null; } catch (_) {}
            }
          }
          try {
            var r = await fetch(apiBase + "/v1/auth/email/start", {
              method: "POST",
              headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
              body: JSON.stringify({
                email: em,
                purpose: purpose,
                turnstile_token: tsToken,
              }),
            });
            var b = await r.json().catch(function () { return {}; });
            if (!r.ok) {
              setStatus(box, (b.error && b.error.message) || t.netErr, true);
              return;
            }
            codeIn.hidden = false;
            verifyBtn.hidden = false;
            setStatus(box, t.otpSent + " (" + (b.delivery_mode || "verified") + ").", false);
          } catch (_) {
            setStatus(box, t.netErr, true);
          }
        });

        verifyBtn.addEventListener("click", async function () {
          var em = (emIn.value || "").trim();
          var code = (codeIn.value || "").trim();
          try {
            var r = await fetch(apiBase + "/v1/auth/email/verify", {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
              body: JSON.stringify({
                email: em,
                purpose: purpose,
                code: code,
                device_name: "Nemvyra Web Browser",
                platform: "web",
                device_fingerprint_hash: await sha256Base64Url("nemvyra-web-" + navigator.userAgent),
              }),
            });
            var b = await r.json().catch(function () { return {}; });
            if (!r.ok || !b.access_token) {
              setStatus(box, (b.error && b.error.message) || t.netErr, true);
              return;
            }
            stateObj.bearer = b.access_token;
            stateObj.sessionId = b.session_id;
            var snapRes = await fetch(apiBase + "/v1/account/snapshot", {
              headers: { "Authorization": "Bearer " + stateObj.bearer },
            });
            if (snapRes.ok) {
              stateObj.snapshot = await snapRes.json();
              wrap.remove();
              renderAccountSnapshotAll(allBoxes, apiBase, stateObj);
              allBoxes.forEach(function (e2) {
                var ct2 = COPY[e2.locale] || COPY.en;
                setStatus(e2.box, purpose === "account_recovery" ? ct2.recoverDone : ct2.signedInEmail, false);
              });
            }
          } catch (_) {
            setStatus(box, t.netErr, true);
          }
        });

        wrap.appendChild(emIn);
        if (turnstileBox) {
          wrap.appendChild(turnstileBox);
          if (window.turnstile && typeof window.turnstile.render === "function") {
            try {
              turnstileWidgetId = window.turnstile.render(turnstileBox, {
                sitekey: cfg.turnstile_site_key,
                theme: document.documentElement.dataset.theme === "light" ? "light" : "dark",
                language: locale,
              });
            } catch (_) {}
          }
        }
        wrap.appendChild(sendBtn);
        wrap.appendChild(codeIn);
        wrap.appendChild(verifyBtn);
        box.appendChild(wrap);
      }

      emailBtn.disabled = false;
      emailBtn.textContent = t.emailBtn;
      emailBtn.addEventListener("click", function () { openEmailOtpFlow("email_otp"); });

      if (!desktopCtx.redirect && !box.querySelector("[data-nv-recover-trigger]")) {
        var recBtn = document.createElement("button");
        recBtn.type = "button";
        recBtn.className = "btn-n";
        recBtn.style.marginTop = "8px";
        recBtn.setAttribute("data-nv-recover-trigger", "1");
        recBtn.textContent = t.recoverBtn;
        recBtn.addEventListener("click", function () { openEmailOtpFlow("account_recovery"); });
        box.appendChild(recBtn);
      }
    }
  }

  async function init() {
    var apiBase = resolveAuthorizedApiBase();
    if (!apiBase) {
      // Production default: leave sign-in strictly disabled with zero network calls.
      return;
    }

    var boxes = [];
    ["en", "ar"].forEach(function (loc) {
      var b = document.querySelector('[data-locale="' + loc + '"] .signin-box');
      if (b) boxes.push({ locale: loc, box: b });
    });
    if (!boxes.length) return;

    var cfg;
    try {
      var res = await fetch(apiBase + "/v1/auth/config", { cache: "no-store" });
      if (!res.ok) throw new Error("config unavailable");
      cfg = await res.json();
    } catch (_) {
      boxes.forEach(function (e) { setStatus(e.box, (COPY[e.locale] || COPY.en).unreachable, true); });
      return;
    }

    if (!cfg || !cfg.cloud_ready) {
      boxes.forEach(function (e) { setStatus(e.box, (COPY[e.locale] || COPY.en).unprovisioned, true); });
      return;
    }

    var params = new URLSearchParams(window.location.search);
    var rawDesktopRedirect = (params.get("desktop_redirect") || "").trim();
    var desktopRedirect = validateDesktopRedirect(rawDesktopRedirect);
    if (rawDesktopRedirect && !desktopRedirect) {
      boxes.forEach(function (e) { setStatus(e.box, (COPY[e.locale] || COPY.en).badDesktopRedirect, true); });
      return;
    }

    var desktopCtx = {
      redirect: desktopRedirect,
      state: (params.get("state") || "").trim(),
      nonce: (params.get("nonce") || "").trim(),
      codeChallenge: (params.get("code_challenge") || "").trim(),
    };
    var stateObj = { bearer: null, sessionId: null, snapshot: null };

    boxes.forEach(function (entry) {
      wireLocaleBox(entry, boxes, apiBase, cfg, desktopCtx, stateObj);
    });

    var handledCallback = await tryCompleteWebOAuthReturn(boxes, apiBase, stateObj);
    if (!handledCallback && !desktopCtx.redirect && cfg.web_cookie_session_supported) {
      await tryRestoreWebCookieSession(boxes, apiBase, stateObj);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
