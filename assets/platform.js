/**
 * Nemvyra Design System v2.0 — Platform Runtime
 * - Lightweight theme switcher (Dark Graphite / Porcelain Light)
 * - Bilingual EN/AR native RTL/LTR switcher
 * - Responsive mobile drawer navigation
 * - Scroll reveals with IntersectionObserver (respects prefers-reduced-motion)
 * - Interactive product tour tabs & VEX pipeline explorer
 * - Zero cookies, zero tracking, zero credentials collected.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var html = root;
  root.classList.add("js-ready");

  function validLang(v) { return v === "ar" || v === "en" ? v : null; }
  function readStorage(key) {
    try { return window.localStorage.getItem(key); } catch (_) { return null; }
  }
  function writeStorage(key, val) {
    try { window.localStorage.setItem(key, val); } catch (_) {}
  }

  // Theme
  var initialTheme = readStorage("nemvyra-theme");
  if (!initialTheme && window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
    initialTheme = "light";
  }
  function applyTheme(theme) {
    var next = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "light" ? "#f6f7f4" : "#080b0a");
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      var isAr = root.getAttribute("lang") === "ar";
      if (isAr) {
        btn.textContent = next === "light" ? "فاتح" : "داكن";
        btn.setAttribute("aria-label", next === "light" ? "التبديل إلى الوضع الداكن" : "التبديل إلى الوضع الفاتح");
      } else {
        btn.textContent = next === "light" ? "Light" : "Dark";
        btn.setAttribute("aria-label", next === "light" ? "Switch to dark theme" : "Switch to light theme");
      }
    });
    window.dispatchEvent(new CustomEvent("nemvyra:theme", { detail: { theme: next } }));
  }
  applyTheme(initialTheme || "dark");

  // Locale
  var storedLanguage = readStorage("nemvyra-lang");
  var initialLang = validLang(storedLanguage);
  if (!initialLang) {
    var q = new URLSearchParams(window.location.search).get("lang");
    initialLang = validLang(q);
  }
  function applyLang(lang) {
    var next = lang === "ar" ? "ar" : "en";
    root.setAttribute("lang", next);
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll("[data-locale]").forEach(function (el) {
      el.hidden = el.getAttribute("data-locale") !== next;
    });
    document.querySelectorAll("[data-i18n-en]").forEach(function (el) {
      var txt = el.getAttribute("data-i18n-" + next);
      if (txt !== null) el.textContent = txt;
    });
    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      btn.textContent = next === "ar" ? "EN" : "ع";
      btn.setAttribute("aria-label", next === "ar" ? "Switch to English" : "التبديل إلى العربية");
    });
    applyTheme(html.getAttribute("data-theme") || "dark");
    window.dispatchEvent(new CustomEvent("nemvyra:lang", { detail: { lang: next } }));
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyLang(initialLang || html.getAttribute("lang") || "en");

    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = html.getAttribute("data-theme") === "light" ? "dark" : "light";
        writeStorage("nemvyra-theme", next);
        applyTheme(next);
      });
    });

    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = html.getAttribute("lang") === "ar" ? "en" : "ar";
        writeStorage("nemvyra-lang", next);
        applyLang(next);
      });
    });

    // Mobile drawer
    var burger = document.querySelector("[data-nav-burger]");
    var drawer = document.querySelector("[data-mobile-drawer]");
    if (burger && drawer) {
      burger.addEventListener("click", function () {
        var open = drawer.hidden;
        drawer.hidden = !open;
        burger.setAttribute("aria-expanded", String(open));
      });
      drawer.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          drawer.hidden = true;
          burger.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Accessible scroll reveals
    var reveals = document.querySelectorAll("[data-reveal]");
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      reveals.forEach(function (el) { el.classList.add("in-view"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
      reveals.forEach(function (el) { io.observe(el); });
    }

    // Generic accessible tab groups (Arcforge tour + VEX pipeline)
    document.querySelectorAll("[data-tab-group]").forEach(function (group) {
      var tabs = group.querySelectorAll('[role="tab"]');
      var panels = group.querySelectorAll('[role="tabpanel"]');
      function activate(idx) {
        tabs.forEach(function (t, i) {
          t.setAttribute("aria-selected", String(i === idx));
          t.tabIndex = i === idx ? 0 : -1;
        });
        panels.forEach(function (p, i) { p.hidden = i !== idx; });
      }
      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { activate(i); });
        t.addEventListener("keydown", function (e) {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            var dir = e.key === "ArrowRight" ? 1 : -1;
            var next = (i + dir + tabs.length) % tabs.length;
            activate(next);
            tabs[next].focus();
          }
        });
      });
    });
  });
})();
