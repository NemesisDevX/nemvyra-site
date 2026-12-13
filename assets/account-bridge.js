/**
 * Nemvyra Unified Account Portal Bridge (/account/)
 *
 * PRODUCTION SAFETY INVARIANT:
 * - On live nemvyra.com with no verified production identity backend configured,
 *   this script performs ZERO network calls and leaves all sign-in buttons strictly
 *   DISABLED (matching docs/ACCOUNT-PRODUCTION-CONTRACT.md).
 * - Only activates when explicitly configured via window.NEMVYRA_ACCOUNT_API (HTTPS)
 *   or on local loopback (127.0.0.1 / localhost) with ?cloud_api=http://127.0.0.1:<port>
 *   AND after GET /v1/auth/config truthfully reports cloud_ready === true.
 * - Never touches the Cloudflare D1 marketing waitlist endpoint, never stores passwords
 *   or tokens in browser storage, and never puts tokens in URLs.
 */
(function () {
  "use strict";

  var LOOPBACK_HOST = /^(127\.0\.0\.1|localhost)$/;
  var DESKTOP_CALLBACK_RE = /^http:\/\/127\.0\.0\.1:[0-9]{4,5}\/callback$/;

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

  function setStatus(container, text, isError) {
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
    el.style.color = isError ? "#f27474" : "#5ec28f";
    el.textContent = text;
  }

  function renderAccountSnapshot(container, apiBase, stateObj) {
    var snap = stateObj.snapshot;
    var oldPanel = container.querySelector("[data-nv-account-panel]");
    if (oldPanel) oldPanel.remove();

    var panel = document.createElement("div");
    panel.setAttribute("data-nv-account-panel", "1");
    panel.style.marginTop = "16px";
    panel.style.padding = "14px";
    panel.style.border = "1px solid rgba(122,162,247,0.3)";
    panel.style.borderRadius = "10px";

    var betaText = snap.beta && snap.beta.eligible
      ? "Free Beta Active (" + (snap.beta.cohort_id || "enrolled") + ")"
      : "Beta Invitation Required";
    var q = snap.quota || {};
    var quotaText =
      "Daily requests: " + (q.daily_model_requests_used || 0) + "/" + (q.daily_model_requests_limit || 60) +
      " | SYVRA High trials: " + (q.high_trial_remaining != null ? q.high_trial_remaining : 5) + "/" + (q.high_trial_limit || 5) +
      " | Devices: " + (q.active_devices || 0) + "/" + (q.max_devices || 3) +
      " | Spend ceiling: $0";

    var heading = document.createElement("h3");
    heading.textContent = snap.display_name + " (" + (snap.email || snap.user_id) + ")";
    panel.appendChild(heading);

    var pUid = document.createElement("p");
    pUid.className = "micro-note";
    pUid.setAttribute("data-nv-user-id", snap.user_id);
    pUid.textContent = "User ID: " + snap.user_id + " | Plan: " + (snap.plan ? snap.plan.plan_id : "free") + " | " + betaText;
    panel.appendChild(pUid);

    var pQuota = document.createElement("p");
    pQuota.className = "micro-note";
    pQuota.setAttribute("data-nv-quota", "1");
    pQuota.textContent = quotaText;
    panel.appendChild(pQuota);

    var pPlans = document.createElement("p");
    pPlans.className = "micro-note";
    pPlans.textContent = "Pro & Max: Coming Soon / Inactive (no prices, no checkout, no unlimited claims).";
    panel.appendChild(pPlans);

    if (snap.beta && !snap.beta.eligible) {
      var invWrap = document.createElement("div");
      invWrap.style.marginTop = "10px";
      invWrap.style.display = "flex";
      invWrap.style.gap = "8px";
      var invInput = document.createElement("input");
      invInput.type = "text";
      invInput.placeholder = "NVR-BETA-...";
      invInput.setAttribute("data-nv-invite-input", "1");
      invInput.setAttribute("aria-label", "Beta invitation code");
      var invBtn = document.createElement("button");
      invBtn.type = "button";
      invBtn.className = "btn-n primary";
      invBtn.setAttribute("data-nv-invite-submit", "1");
      invBtn.textContent = "Redeem Beta Invite";
      invBtn.addEventListener("click", async function () {
        var code = (invInput.value || "").trim();
        if (!code) return setStatus(container, "Enter your single-use Beta invitation code.", true);
        try {
          var res = await fetch(apiBase + "/v1/beta/redeem", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": "Bearer " + stateObj.bearer,
              "X-Requested-With": "nemvyra-web"
            },
            body: JSON.stringify({ invite_code: code, consent_accepted: true, marketing_opt_in: false })
          });
          var body = await res.json().catch(function () { return {}; });
          if (!res.ok) {
            return setStatus(container, (body.error && body.error.message) || "Invitation rejected.", true);
          }
          var sRes = await fetch(apiBase + "/v1/account/snapshot", {
            headers: { "Authorization": "Bearer " + stateObj.bearer }
          });
          stateObj.snapshot = await sRes.json();
          renderAccountSnapshot(container, apiBase, stateObj);
          setStatus(container, "Free Beta activated.", false);
        } catch (_) {
          setStatus(container, "Cloud service unreachable.", true);
        }
      });
      invWrap.appendChild(invInput);
      invWrap.appendChild(invBtn);
      panel.appendChild(invWrap);
    }

    var loBtn = document.createElement("button");
    loBtn.type = "button";
    loBtn.className = "btn-n";
    loBtn.style.marginTop = "12px";
    loBtn.setAttribute("data-nv-logout", "1");
    loBtn.textContent = "Sign out this session";
    loBtn.addEventListener("click", async function () {
      try {
        await fetch(apiBase + "/v1/auth/logout", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + stateObj.bearer,
            "Idempotency-Key": "web-logout-" + randomBase64Url(12),
            "X-Requested-With": "nemvyra-web"
          },
          body: JSON.stringify({ session_id: stateObj.sessionId })
        });
      } catch (_) {}
      stateObj.bearer = null;
      stateObj.sessionId = null;
      stateObj.snapshot = null;
      panel.remove();
      setStatus(container, "Signed out cleanly. Session revoked.", false);
    });
    panel.appendChild(loBtn);
    container.appendChild(panel);
  }

  async function init() {
    var apiBase = resolveAuthorizedApiBase();
    if (!apiBase) {
      // Production default: leave sign-in strictly disabled with zero network calls.
      return;
    }

    var box = document.querySelector('[data-locale="en"] .signin-box');
    if (!box) return;

    var cfg;
    try {
      var res = await fetch(apiBase + "/v1/auth/config", { cache: "no-store" });
      if (!res.ok) throw new Error("config unavailable");
      cfg = await res.json();
    } catch (_) {
      setStatus(box, "Identity service unreachable. Sign-in remains disabled.", true);
      return;
    }

    if (!cfg || !cfg.cloud_ready) {
      setStatus(box, "Sign-in disabled: live OAuth/email identity provider is not yet provisioned.", true);
      return;
    }

    var params = new URLSearchParams(window.location.search);
    var desktopRedirect = validateDesktopRedirect(params.get("desktop_redirect") || "");
    var desktopState = (params.get("state") || "").trim();
    var desktopNonce = (params.get("nonce") || "").trim();
    var rawDesktopRedirect = (params.get("desktop_redirect") || "").trim();

    if (rawDesktopRedirect && !desktopRedirect) {
      setStatus(box, "Rejected untrusted desktop callback URI (loopback 127.0.0.1 required).", true);
      return;
    }

    var pill = box.querySelector(".status-pill");
    if (pill) {
      pill.textContent = desktopRedirect
        ? "ELVEYRA DESKTOP SIGN-IN · " + String(cfg.environment || "staging").toUpperCase()
        : "NEMVYRA IDENTITY · " + String(cfg.environment || "staging").toUpperCase();
    }

    var buttons = box.querySelectorAll("button.signin-choice");
    var googleBtn = buttons[0];
    var emailBtn = buttons[1];
    var stateObj = { bearer: null, sessionId: null, snapshot: null };

    if (googleBtn && cfg.google_oauth_enabled) {
      googleBtn.disabled = false;
      googleBtn.textContent = desktopRedirect ? "Continue with Google → Return to ELVEYRA" : "Continue with Google";
      googleBtn.addEventListener("click", async function () {
        googleBtn.disabled = true;
        try {
          if (desktopRedirect) {
            if (!desktopState || !desktopNonce) {
              setStatus(box, "Missing state or nonce for ELVEYRA desktop sign-in.", true);
              return;
            }
            if (cfg.auth_mode === "dev_hs256") {
              var testEmail = (params.get("sandbox_email") || "desktop-user@example.com").trim();
              var testSub = (params.get("sandbox_sub") || "google-desktop-sandbox-user").trim();
              var testName = (params.get("sandbox_name") || "ELVEYRA Beta User").trim();
              var cbRes = await fetch(apiBase + "/v1/auth/pkce/callback", {
                method: "POST",
                headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
                body: JSON.stringify({
                  state: desktopState,
                  nonce: desktopNonce,
                  subject: testSub,
                  email: testEmail,
                  email_verified: true,
                  display_name: testName
                })
              });
              var cbBody = await cbRes.json().catch(function () { return {}; });
              if (!cbRes.ok || !cbBody.code) {
                setStatus(box, (cbBody.error && cbBody.error.message) || "Desktop sign-in failed.", true);
                return;
              }
              var returnUrl = desktopRedirect + "?code=" + encodeURIComponent(cbBody.code) + "&state=" + encodeURIComponent(desktopState);
              window.location.assign(returnUrl);
              return;
            }
            setStatus(box, "Live Google OAuth redirect requires configured Supabase OIDC issuer.", true);
            return;
          }

          // Browser-native PKCE S256 sign-in flow
          var verifier = randomBase64Url(48);
          var challenge = await sha256Base64Url(verifier);
          var st = randomBase64Url(24);
          var nc = randomBase64Url(24);
          var redir = "http://127.0.0.1:49888/callback";
          var startRes = await fetch(apiBase + "/v1/auth/pkce/start", {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
            body: JSON.stringify({
              provider: "google",
              code_challenge: challenge,
              code_challenge_method: "S256",
              state: st,
              nonce: nc,
              redirect_uri: redir,
              device_name: "Nemvyra Web Browser",
              platform: "web",
              device_fingerprint_hash: await sha256Base64Url("nemvyra-web-" + navigator.userAgent)
            })
          });
          var startBody = await startRes.json().catch(function () { return {}; });
          if (!startRes.ok) {
            setStatus(box, (startBody.error && startBody.error.message) || "Unable to start Google sign-in.", true);
            return;
          }
          if (startBody.mode === "oidc_live" && startBody.authorization_url) {
            window.location.assign(startBody.authorization_url);
            return;
          }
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
              display_name: "Nemvyra Web User"
            })
          });
          var cb2Body = await cb2.json().catch(function () { return {}; });
          if (!cb2.ok) {
            setStatus(box, (cb2Body.error && cb2Body.error.message) || "OAuth callback failed.", true);
            return;
          }
          var exRes = await fetch(apiBase + "/v1/auth/pkce/exchange", {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
            body: JSON.stringify({ code: cb2Body.code, code_verifier: verifier, redirect_uri: redir })
          });
          var exBody = await exRes.json().catch(function () { return {}; });
          if (!exRes.ok || !exBody.access_token) {
            setStatus(box, (exBody.error && exBody.error.message) || "Token exchange failed.", true);
            return;
          }
          stateObj.bearer = exBody.access_token;
          stateObj.sessionId = exBody.session_id;
          var snapRes = await fetch(apiBase + "/v1/account/snapshot", {
            headers: { "Authorization": "Bearer " + stateObj.bearer }
          });
          stateObj.snapshot = await snapRes.json();
          renderAccountSnapshot(box, apiBase, stateObj);
          setStatus(box, "Signed in with verified Nemvyra identity.", false);
        } catch (_) {
          setStatus(box, "Network error during sign-in.", true);
        } finally {
          googleBtn.disabled = false;
        }
      });
    }

    if (emailBtn && cfg.email_otp_enabled) {
      emailBtn.disabled = false;
      emailBtn.textContent = "Continue with email";
      emailBtn.addEventListener("click", function () {
        if (box.querySelector("[data-nv-email-panel]")) return;
        var wrap = document.createElement("div");
        wrap.setAttribute("data-nv-email-panel", "1");
        wrap.style.marginTop = "12px";
        wrap.style.display = "flex";
        wrap.style.flexDirection = "column";
        wrap.style.gap = "8px";

        var emIn = document.createElement("input");
        emIn.type = "email";
        emIn.placeholder = "you@company.com";
        emIn.setAttribute("data-nv-email-input", "1");
        emIn.setAttribute("aria-label", "Email address");

        var sendBtn = document.createElement("button");
        sendBtn.type = "button";
        sendBtn.className = "btn-n primary";
        sendBtn.setAttribute("data-nv-email-send", "1");
        sendBtn.textContent = "Send verification code";

        var codeIn = document.createElement("input");
        codeIn.type = "text";
        codeIn.placeholder = "6-digit verification code";
        codeIn.setAttribute("data-nv-otp-input", "1");
        codeIn.setAttribute("aria-label", "6-digit verification code");
        codeIn.hidden = true;

        var verifyBtn = document.createElement("button");
        verifyBtn.type = "button";
        verifyBtn.className = "btn-n primary";
        verifyBtn.setAttribute("data-nv-otp-verify", "1");
        verifyBtn.textContent = "Verify code";
        verifyBtn.hidden = true;

        sendBtn.addEventListener("click", async function () {
          var em = (emIn.value || "").trim();
          var r = await fetch(apiBase + "/v1/auth/email/start", {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
            body: JSON.stringify({ email: em, purpose: "email_otp" })
          });
          var b = await r.json().catch(function () { return {}; });
          if (!r.ok) {
            setStatus(box, (b.error && b.error.message) || "Unable to send verification code.", true);
            return;
          }
          codeIn.hidden = false;
          verifyBtn.hidden = false;
          setStatus(box, "Verification code initiated (" + (b.delivery_mode || "verified") + ").", false);
        });

        verifyBtn.addEventListener("click", async function () {
          var em = (emIn.value || "").trim();
          var code = (codeIn.value || "").trim();
          var r = await fetch(apiBase + "/v1/auth/email/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
            body: JSON.stringify({ email: em, purpose: "email_otp", code: code })
          });
          var b = await r.json().catch(function () { return {}; });
          if (!r.ok || !b.access_token) {
            setStatus(box, (b.error && b.error.message) || "Invalid or expired verification code.", true);
            return;
          }
          stateObj.bearer = b.access_token;
          stateObj.sessionId = b.session_id;
          var snapRes = await fetch(apiBase + "/v1/account/snapshot", {
            headers: { "Authorization": "Bearer " + stateObj.bearer }
          });
          stateObj.snapshot = await snapRes.json();
          wrap.remove();
          renderAccountSnapshot(box, apiBase, stateObj);
          setStatus(box, "Signed in via verified email.", false);
        });

        wrap.appendChild(emIn);
        wrap.appendChild(sendBtn);
        wrap.appendChild(codeIn);
        wrap.appendChild(verifyBtn);
        box.appendChild(wrap);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
