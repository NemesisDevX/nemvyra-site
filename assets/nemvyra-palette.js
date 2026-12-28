/**
 * Nemvyra Innovation Pass — Lightweight Zero-Dependency Bilingual Command Palette (Ctrl+K / Cmd+K)
 * - Instant keyboard-first navigation across all pages, theme toggle, and AR/EN language toggle.
 * - Zero network requests, zero tracking, zero layout shift, full Escape/Arrow/Enter accessibility.
 */
(function () {
  "use strict";

  var ITEMS = [
    { en: "Home", ar: "الرئيسية", href: "/", kw: "home start nemvyra" },
    { en: "Arcforge Product Tour", ar: "جولة Arcforge", href: "/arcforge/", kw: "arcforge ide windows editor screenshots" },
    { en: "VEX Engineering Engine", ar: "محرك VEX", href: "/vex/", kw: "vex syvra runtime pipeline" },
    { en: "Sign in / Create Account", ar: "تسجيل الدخول / حساب جديد", href: "/auth/", kw: "login auth register password oauth" },
    { en: "First-Run Onboarding", ar: "الإعداد الأول", href: "/onboarding/", kw: "onboarding setup start" },
    { en: "Account Workspace", ar: "مساحة الحساب", href: "/workspace/", kw: "account profile devices privacy" },
    { en: "Usage Dashboard", ar: "لوحة الاستخدام", href: "/dashboard/", kw: "usage credits quota ledger" },
    { en: "VEX Usage Popover", ar: "مؤشر استخدام VEX", href: "/popover/", kw: "popover 5h weekly rolling quota" },
    { en: "VEX Token Analytics", ar: "تحليلات التوكنز", href: "/analytics/", kw: "analytics tokens raw weighted" },
    { en: "Referrals & Invite Link", ar: "الدعوات والمكافآت", href: "/referrals/", kw: "referral invite bonus" },
    { en: "Documentation & Search", ar: "التوثيق والبحث", href: "/docs/", kw: "docs guide setup dpapi" },
    { en: "Support, FAQ & Bug Report", ar: "الدعم والأسئلة", href: "/support/", kw: "help faq bug feedback" },
    { en: "Pricing & Beta Plans", ar: "الخطط والأسعار", href: "/pricing/", kw: "pricing free beta plans" },
    { en: "Download Status", ar: "حالة التحميل", href: "/download/", kw: "download installer windows" },
    { en: "Benchmarks", ar: "القياسات", href: "/bench/", kw: "bench metrics performance" },
    { en: "Open Source", ar: "المصدر المفتوح", href: "/open-source/", kw: "open source license oss" },
    { en: "System Status", ar: "حالة الأنظمة", href: "/status/", kw: "status uptime incident" },
    { en: "Toggle Dark / Light Theme", ar: "تبديل المظهر الداكن / الفاتح", action: "theme", kw: "theme dark light mode" },
    { en: "Switch Language (EN / AR)", ar: "تبديل اللغة (عربي / إنجليزي)", action: "lang", kw: "language arabic english rtl" },
  ];

  var backdrop = null;
  var input = null;
  var list = null;
  var activeIdx = 0;
  var filtered = ITEMS.slice();
  var opener = null;

  function isAr() { return document.documentElement.lang === "ar"; }

  function render() {
    if (!list) return;
    list.innerHTML = "";
    if (!filtered.length) {
      var empty = document.createElement("div");
      empty.style.cssText = "padding:18px;text-align:center;color:var(--dim);font-size:13px";
      empty.textContent = isAr() ? "لا توجد نتائج مطابقة" : "No matching commands";
      list.appendChild(empty);
      return;
    }
    filtered.forEach(function (item, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(idx === activeIdx));
      btn.style.cssText =
        "width:100%;display:flex;justify-content:space-between;align-items:center;padding:11px 14px;border:0;border-radius:8px;cursor:pointer;font-family:inherit;font-size:13.5px;text-align:start;color:var(--text);background:" +
        (idx === activeIdx ? "var(--accent-soft)" : "transparent");
      btn.textContent = isAr() ? item.ar : item.en;
      var hint = document.createElement("span");
      hint.style.cssText = "font-family:var(--font-mono);font-size:11px;color:var(--dim-2)";
      hint.textContent = item.href || "action";
      btn.appendChild(hint);
      btn.addEventListener("mouseenter", function () { activeIdx = idx; render(); });
      btn.addEventListener("click", function () { execute(item); });
      list.appendChild(btn);
    });
  }

  function execute(item) {
    close();
    if (item.action === "theme") {
      var tb = document.querySelector("[data-theme-toggle]");
      if (tb) tb.click();
    } else if (item.action === "lang") {
      var lb = document.querySelector("[data-lang-toggle]");
      if (lb) lb.click();
    } else if (item.href) {
      window.location.assign(item.href);
    }
  }

  function build() {
    backdrop = document.createElement("div");
    backdrop.setAttribute("data-cmd-palette", "1");
    backdrop.style.cssText =
      "position:fixed;inset:0;z-index:200;background:rgba(4,7,6,0.68);backdrop-filter:blur(6px);display:flex;align-items:flex-start;justify-content:center;padding:12vh 16px 16px";
    backdrop.hidden = true;

    var dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-label", "Command palette");
    dialog.style.cssText =
      "width:min(100%,540px);background:var(--panel);border:1px solid var(--line-strong);border-radius:16px;box-shadow:var(--shadow-lg);overflow:hidden";

    input = document.createElement("input");
    input.type = "search";
    input.autocomplete = "off";
    input.placeholder = isAr() ? "ابحث عن صفحة أو إجراء… (Esc للإغلاق)" : "Jump to page or action… (Esc to close)";
    input.style.cssText =
      "width:100%;border:0;border-bottom:1px solid var(--line);background:transparent;color:var(--text);padding:16px 18px;font-family:inherit;font-size:15px;outline:none";

    list = document.createElement("div");
    list.setAttribute("role", "listbox");
    list.style.cssText = "max-height:340px;overflow-y:auto;padding:8px";

    dialog.appendChild(input);
    dialog.appendChild(list);
    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);

    backdrop.addEventListener("click", function (e) { if (e.target === backdrop) close(); });
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      filtered = !q ? ITEMS.slice() : ITEMS.filter(function (i) {
        return (i.en + " " + i.ar + " " + i.kw + " " + (i.href || "")).toLowerCase().indexOf(q) !== -1;
      });
      activeIdx = 0;
      render();
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowDown" && filtered.length) { e.preventDefault(); activeIdx = (activeIdx + 1) % filtered.length; render(); }
      else if (e.key === "ArrowUp" && filtered.length) { e.preventDefault(); activeIdx = (activeIdx - 1 + filtered.length) % filtered.length; render(); }
      else if (e.key === "Enter" && filtered[activeIdx]) { e.preventDefault(); execute(filtered[activeIdx]); }
    });
  }

  function open() {
    if (!backdrop) build();
    opener = document.activeElement;
    input.value = "";
    input.placeholder = isAr() ? "ابحث عن صفحة أو إجراء… (Esc للإغلاق)" : "Jump to page or action… (Esc to close)";
    filtered = ITEMS.slice();
    activeIdx = 0;
    backdrop.hidden = false;
    render();
    input.focus();
  }

  function close() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    if (opener && opener.focus) opener.focus();
  }

  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (backdrop && !backdrop.hidden) close();
      else open();
    } else if (e.key === "Escape" && backdrop && !backdrop.hidden) {
      close();
    }
  });
})();
