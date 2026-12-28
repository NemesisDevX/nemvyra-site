/**
 * Nemvyra Nemvyra — Interactive Client Logic for Auth, Onboarding, Support & Doc Search
 * Fail-closed: zero network requests unless NEMVYRA_ACCOUNT_API is explicitly configured.
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    // 1. Show/hide password toggle (accessible aria-pressed)
    document.querySelectorAll("[data-pw-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var input = btn.parentElement && btn.parentElement.querySelector("input");
        if (!input) return;
        var isHidden = input.type === "password";
        input.type = isHidden ? "text" : "password";
        btn.setAttribute("aria-pressed", String(isHidden));
        var isAr = document.documentElement.lang === "ar";
        btn.textContent = isHidden ? (isAr ? "إخفاء" : "HIDE") : (isAr ? "إظهار" : "SHOW");
      });
    });

    // 2. Onboarding stepper (optional, skippable, local persistence)
    document.querySelectorAll("[data-onboarding]").forEach(function (box) {
      var steps = box.querySelectorAll("[data-ob-step]");
      var dots = box.querySelectorAll(".step-dot");
      var prev = box.querySelector("[data-ob-prev]");
      var next = box.querySelector("[data-ob-next]");
      var skip = box.querySelector("[data-ob-skip]");
      var idx = 0;

      function render() {
        steps.forEach(function (el, i) { el.hidden = i !== idx; });
        dots.forEach(function (d, i) { d.classList.toggle("active", i <= idx); });
        if (prev) prev.hidden = idx === 0;
        if (next) {
          var isAr = document.documentElement.lang === "ar";
          next.textContent = idx === steps.length - 1
            ? (isAr ? "إنهاء ←" : "Finish →")
            : (isAr ? "التالي ←" : "Continue →");
        }
      }
      if (prev) prev.addEventListener("click", function () { if (idx > 0) { idx--; render(); } });
      if (next) next.addEventListener("click", function () {
        if (idx < steps.length - 1) { idx++; render(); }
        else window.location.assign("/workspace/");
      });
      if (skip) skip.addEventListener("click", function () { window.location.assign("/arcforge/"); });

      box.querySelectorAll("[data-ob-theme]").forEach(function (b) {
        b.addEventListener("click", function () {
          var th = b.getAttribute("data-ob-theme");
          try { localStorage.setItem("nemvyra-theme", th); } catch (_) {}
          document.documentElement.setAttribute("data-theme", th);
          box.querySelectorAll("[data-ob-theme]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        });
      });
      box.querySelectorAll("[data-ob-lang]").forEach(function (b) {
        b.addEventListener("click", function () {
          var lg = b.getAttribute("data-ob-lang");
          try { localStorage.setItem("nemvyra-lang", lg); } catch (_) {}
          document.querySelectorAll("[data-lang-toggle]").forEach(function (t) {
            if (document.documentElement.lang !== lg) t.click();
          });
        });
      });
      box.querySelectorAll("[data-ob-stack]").forEach(function (b) {
        b.addEventListener("click", function () {
          var on = b.getAttribute("aria-pressed") === "true";
          b.setAttribute("aria-pressed", String(!on));
        });
      });
      ["data-ob-exec", "data-ob-mode"].forEach(function (attr) {
        box.querySelectorAll("[" + attr + "]").forEach(function (b) {
          b.addEventListener("click", function () {
            box.querySelectorAll("[" + attr + "]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          });
        });
      });
    });

    // 3. Support mailto structured draft builder
    document.querySelectorAll("[data-sup-mailto]").forEach(function (link) {
      var card = link.closest(".card-n");
      if (!card) return;
      var cat = card.querySelector("[data-sup-cat]");
      var txt = card.querySelector("[data-sup-text]");
      function sync() {
        var subject = encodeURIComponent("[Nemvyra " + (cat ? cat.value : "support") + "] Report");
        var body = encodeURIComponent(txt ? txt.value : "");
        link.href = "mailto:support@nemvyra.com?subject=" + subject + "&body=" + body;
      }
      if (cat) cat.addEventListener("change", sync);
      if (txt) txt.addEventListener("input", sync);
    });

    // 4. Client-side Docs search (with "/" shortcut)
    var searchInput = document.querySelector("[data-doc-search]");
    if (searchInput) {
      var rows = document.querySelectorAll(".ledger-row");
      var countEl = document.querySelector("[data-doc-count]");
      function filter() {
        var q = searchInput.value.trim().toLowerCase();
        var shown = 0;
        rows.forEach(function (r) {
          var hit = !q || r.textContent.toLowerCase().indexOf(q) !== -1;
          r.hidden = !hit;
          if (hit) shown++;
        });
        if (countEl) countEl.textContent = q ? (shown + " matching section(s)") : "";
      }
      searchInput.addEventListener("input", filter);
      document.addEventListener("keydown", function (e) {
        if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
          e.preventDefault();
          searchInput.focus();
        }
      });
    }
  });
})();
