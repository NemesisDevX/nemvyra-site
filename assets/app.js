(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var API_BASE = params.get("api") || "https://api.nemvyra.com";
  var ACCOUNT_BASE = params.get("account") || "https://account.nemvyra.com";

  var COPY = {
    en: {
      skip: "Skip to main content",
      nav_home: "Overview",
      nav_elveyra: "ELVEYRA",
      nav_syvra: "SYVRA",
      nav_security: "Security",
      nav_docs: "Docs",
      nav_support: "Help & Unsubscribe",
      nav_account: "Account",
      eyebrow: "PRE-RELEASE · NATIVE WINDOWS ARCHITECTURE",
      hero_title: "ELVEYRA — Powered by SYVRA.",
      hero_tagline: "Built to think. Engineered to execute.",
      hero_lede: "ELVEYRA Agent Code is a native Windows AI coding agent built with a C++/Win32/Direct2D/DirectWrite desktop shell and a Rust Core — no Electron, no WebView2, and no hidden browser runtime. Currently in pre-release verification; no public installer is published yet.",
      cta_waitlist: "Join launch list",
      cta_account: "Open Account Portal",
      cta_docs: "Read Architecture Docs",
      arch_k: "Verified Architecture",
      arch_h2: "Native C++ Desktop + Rust Core. Zero Browser Shell.",
      arch_lede: "Every active subsystem is verified in native code. ELVEYRA does not use Electron, WebView2, or a proprietary VYRA language — it runs directly on Windows Win32/Direct2D/DirectWrite paired with an isolated Rust Core.",
      c1_k: "Desktop Shell",
      c1_h3: "C++ / Win32 / Direct2D",
      c1_p: "PARALLAX-P2 native workbench with explorer, native editor, ConPTY terminal, transactional diff review, and low idle memory footprint.",
      c2_k: "Execution Core",
      c2_h3: "Rust Core & Typed Tools",
      c2_p: "Authenticated Windows named-pipe IPC to a Rust Core owning deterministic local tools, verification checks, context accounting, and DPAPI secret storage.",
      c3_k: "Privacy & Spend Ceiling",
      c3_h3: "Local-First & $0 Default",
      c3_p: "Use local projects, local tools, GGUF/Ollama models, or BYOK keys without an account. Unknown-price and paid routes fail closed at $0 by default.",
      syvra_k: "SYVRA 1 Intelligence Engine",
      syvra_h2: "One Compact Model Library: Local | Cloud | NEMVYRA",
      syvra_lede: "SYVRA is NEMVYRA's proprietary orchestration and intelligence layer over eligible underlying models — not independently trained model weights. Local deterministic tools are preferred whenever sufficient.",
      m1_k: "Local Tab",
      m1_h3: "Connect API & Import Model",
      m1_p: "Connect your own API keys (stored locally in Windows DPAPI) or import GGUF / Ollama models with hardware-aware configuration.",
      m2_k: "Cloud Tab (Default)",
      m2_h3: "Canonical Deduplicated Models",
      m2_p: "Each verified canonical model revision appears once, grouped by developer family, with truthful availability and capability-gated controls.",
      m3_k: "NEMVYRA Tab",
      m3_h3: "SYVRA 1 Fast · Medium · High",
      m3_p: "Fast and Medium operate without High entitlement. SYVRA 1 High includes 5 server-authoritative trial logical tasks per user, plus promo-code entitlement.",
      demo_k: "Interactive Architecture Demo",
      demo_h2: "Truthful Developer Workflow Walkthrough",
      demo_badge: "DEMO — SIMULATED WALKTHROUGH (NOT LIVE EXECUTION)",
      demo_lede: "Inspect how ELVEYRA separates planning, typed tool execution, transactional diff review, and verification evidence before claiming completion.",
      demo_t1: "1. Plan & Policy",
      demo_t2: "2. Local Tools",
      demo_t3: "3. Diff & Approval",
      demo_t4: "4. Verification",
      dl_k: "Download Status",
      dl_h2: "Pre-Release Engineering — No Public Download Yet",
      dl_badge: "NOT YET PUBLICLY RELEASED",
      dl_p: "ELVEYRA Agent Code targets Windows 10 and Windows 11 (x64). Public binaries will only be published after independent acceptance passes. Join the one-time launch notification list below to be notified when an authorized build is available.",
      plans_k: "Plans & Access",
      plans_h2: "Transparent Tiers — Commercial Pricing Pending Owner Approval",
      plans_lede: "Local projects, local tools, local models, and BYOK remain usable without a NEMVYRA account. A product plan never silently authorizes unknown-price external provider spend.",
      p_free_s: "Free · Available in Sandbox",
      p_free_p: "Local workspace, local tools, GGUF/Ollama, BYOK, SYVRA 1 Fast & Medium, and 5 authoritative SYVRA 1 High trial logical tasks.",
      p_plus_s: "Plus · Pricing Pending Approval",
      p_plus_p: "Expanded SYVRA 1 High quota and optional opt-in metadata sync. Live billing is disabled.",
      p_pro_s: "Pro · Pricing Pending Approval",
      p_pro_p: "Higher monthly High capacity, multi-device policy limits, and priority support. Live billing is disabled.",
      p_max_s: "Max · Pricing Pending Approval",
      p_max_p: "Maximum individual quota limits and opt-in sync bounds. Live billing is disabled.",
      wl_k: "Early Access Notification",
      wl_h2: "Join the One-Time Launch List",
      wl_lede: "Persisted directly to NEMVYRA's authoritative PostgreSQL waitlist API. One email when an authorized Windows release is ready to run — never a marketing newsletter.",
      wl_btn: "Join launch list",
      wl_fine: "Consent scope: one-time launch notification (v1). Self-service unsubscribe is available at any time on the Help & Unsubscribe page. Security inquiries: security@nemvyra.com.",
      ok_new: "Confirmed and persisted. You will receive one email when an authorized ELVEYRA build is ready.",
      ok_dup: "This email is already registered on the one-time launch notification list.",
      err_email: "Please enter a valid email address.",
      err_rate: "Too many requests. Please wait a moment before trying again.",
      err_net: "Waitlist service is temporarily unreachable. Your local ELVEYRA workflow is unaffected; please retry shortly.",
      unsub_h2: "Self-Service Waitlist Unsubscribe",
      unsub_lede: "Paste the unsubscribe token returned during registration (or open your unsubscribe link) to immediately remove yourself from the one-time launch notification list.",
      unsub_btn: "Unsubscribe",
      unsub_ok: "Removed from the active launch notification list.",
      unsub_err: "Invalid or already used unsubscribe token. Please check your token or email support@nemvyra.com."
    },
    ar: {
      skip: "تخطّ إلى المحتوى الرئيسي",
      nav_home: "نظرة عامة",
      nav_elveyra: "ELVEYRA",
      nav_syvra: "SYVRA",
      nav_security: "الأمان",
      nav_docs: "التوثيق",
      nav_support: "الدعم وإلغاء الاشتراك",
      nav_account: "الحساب",
      eyebrow: "ما قبل الإطلاق · معمارية ويندوز أصلية",
      hero_title: "ELVEYRA — مدعوم بمحرك SYVRA.",
      hero_tagline: "صُمّم للتفكير. هُندس للتنفيذ.",
      hero_lede: "ELVEYRA Agent Code هو إيجنت برمجة أصلي لنظام ويندوز مبني بواجهة C++/Win32/Direct2D/DirectWrite ونواة Rust — بدون Electron أو WebView2 أو متصفح مخفي. المشروع حالياً في مرحلة التحقق قبل الإطلاق ولا يوجد مُثبّت عام بعد.",
      cta_waitlist: "سجّل لإشعار الإطلاق",
      cta_account: "فتح بوابة الحساب",
      cta_docs: "قراءة توثيق المعمارية",
      arch_k: "المعمارية المُتحقَّق منها",
      arch_h2: "واجهة C++ أصلية + نواة Rust. بدون قشرة متصفح.",
      arch_lede: "كل مكوّن فعّال مُتحقَّق منه بالكود الأصلي. لا يعتمد ELVEYRA على Electron أو WebView2 ولا على لغة VYRA — بل يعمل مباشرة على Win32/Direct2D/DirectWrite مع نواة Rust معزولة.",
      c1_k: "واجهة سطح المكتب",
      c1_h3: "C++ / Win32 / Direct2D",
      c1_p: "بيئة عمل PARALLAX-P2 أصلية تضم مستكشف الملفات، محرر الكود، طرفية ConPTY، مراجعة الفروقات المعاملاتية، واستهلاك ذاكرة منخفض.",
      c2_k: "نواة التنفيذ",
      c2_h3: "نواة Rust وأدوات مُحقَّقة",
      c2_p: "اتصال عبر أنابيب ويندوز موثّقة بنواة Rust تدير الأدوات المحلية الحتمية، التحقق، حساب السياق، وتشفير المفاتيح عبر Windows DPAPI.",
      c3_k: "الخصوصية وسقف الإنفاق",
      c3_h3: "محلي أولاً وسقف $0 افتراضي",
      c3_p: "استخدم مشاريعك وأدواتك المحلية ونماذج GGUF/Ollama أو مفاتيحك الخاصة بدون حساب. المسارات المدفوعة أو مجهولة السعر محظورة افتراضياً عند $0.",
      syvra_k: "محرك الذكاء SYVRA 1",
      syvra_h2: "مكتبة نماذج واحدة مركّزة: Local | Cloud | NEMVYRA",
      syvra_lede: "SYVRA هو نظام تنسيق وذكاء مملوك لشركة NEMVYRA يعمل فوق نماذج مؤهلة — ولا يدّعي أوزان نماذج مدرّبة بشكل مستقل. تُفضَّل الأدوات المحلية الحتمية متى كانت كافية.",
      m1_k: "تبويب Local",
      m1_h3: "ربط API واستيراد النماذج",
      m1_p: "اربط مفاتيح API الخاصة بك (محفوظة محلياً بـ Windows DPAPI) أو استورد نماذج GGUF / Ollama بتهيئة تلقائية للعتاد.",
      m2_k: "تبويب Cloud (الافتراضي)",
      m2_h3: "نماذج أصلية بدون تكرار",
      m2_p: "يظهر كل إصدار نموذج مُتحقَّق مرة واحدة فقط، مُجمَّعاً حسب المطور الأصلي، مع حالة توفر صادقة وتحكمات حسب قدرات النموذج.",
      m3_k: "تبويب NEMVYRA",
      m3_h3: "SYVRA 1 Fast · Medium · High",
      m3_p: "يعمل Fast وMedium بدون صلاحية High. يتضمن SYVRA 1 High عدد 5 مهام منطقية تجريبية مُوثّقة خادمياً لكل مستخدم بالإضافة إلى أكواد التفعيل.",
      demo_k: "عرض تفاعلي للمعمارية",
      demo_h2: "جولة صادقة في سير عمل المطوّر",
      demo_badge: "عرض توضيحي مُحاكى — ليس تنفيذاً حياً",
      demo_lede: "استعرض كيف يفصل ELVEYRA بين التخطيط، تنفيذ الأدوات، مراجعة الفروقات المعاملاتية، وأدلة التحقق قبل إعلان الإنجاز.",
      demo_t1: "1. التخطيط والسياسة",
      demo_t2: "2. الأدوات المحلية",
      demo_t3: "3. الفروقات والموافقة",
      demo_t4: "4. التحقق والأدلة",
      dl_k: "حالة التحميل",
      dl_h2: "هندسة ما قبل الإطلاق — لا يوجد تحميل عام بعد",
      dl_badge: "غير مُطلق للعامة بعد",
      dl_p: "يستهدف ELVEYRA Agent Code نظامي Windows 10 وWindows 11 (x64). لن تُنشر ملفات التنفيذ العامة إلا بعد اجتياز القبول المستقل. سجّل في قائمة إشعار الإطلاق أدناه لتصلك رسالة واحدة عند التوفر.",
      plans_k: "الخطط والوصول",
      plans_h2: "فئات واضحة — التسعير التجاري بانتظار اعتماد المالك",
      plans_lede: "تبقى المشاريع المحلية والأدوات والنماذج المحلية وBYOK متاحة بدون حساب NEMVYRA. ولا تمنح أي خطة إذناً صامتاً للإنفاق على مزودين خارجيين.",
      p_free_s: "Free · متاح في بيئة الاختبار",
      p_free_p: "مساحة عمل محلية، أدوات محلية، GGUF/Ollama، BYOK، SYVRA 1 Fast وMedium، و5 مهام منطقية تجريبية لـ SYVRA 1 High.",
      p_plus_s: "Plus · التسعير بانتظار الاعتماد",
      p_plus_p: "حصص أوسع لـ SYVRA 1 High ومزامنة بيانات وصفية اختيارية. الفوترة الحية معطّلة.",
      p_pro_s: "Pro · التسعير بانتظار الاعتماد",
      p_pro_p: "سعة شهرية أعلى لـ High وحدود أجهزة أوسع ودعم ذو أولوية. الفوترة الحية معطّلة.",
      p_max_s: "Max · التسعير بانتظار الاعتماد",
      p_max_p: "أعلى حدود استخدام فردية وخيارات مزامنة موسّعة. الفوترة الحية معطّلة.",
      wl_k: "إشعار الوصول المبكر",
      wl_h2: "سجّل في قائمة الإطلاق لمرة واحدة",
      wl_lede: "يُحفظ التسجيل مباشرة عبر واجهة NEMVYRA المعتمدة على PostgreSQL. رسالة واحدة فقط عند توفر إصدار ويندوز معتمد — وليست نشرة تسويقية.",
      wl_btn: "سجّل لإشعار الإطلاق",
      wl_fine: "نطاق الموافقة: إشعار إطلاق لمرة واحدة (v1). يتوفر إلغاء الاشتراك الذاتي في أي وقت من صفحة الدعم وإلغاء الاشتراك. استفسارات الأمان: security@nemvyra.com.",
      ok_new: "تم التأكيد والحفظ بنجاح. ستصلك رسالة واحدة عند توفر إصدار ELVEYRA المعتمد.",
      ok_dup: "هذا البريد مسجّل بالفعل في قائمة إشعار الإطلاق لمرة واحدة.",
      err_email: "يرجى إدخال بريد إلكتروني صحيح.",
      err_rate: "طلبات كثيرة جداً. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.",
      err_net: "خدمة قائمة الانتظار غير متاحة مؤقتاً. عملك المحلي على ELVEYRA لا يتأثر؛ يرجى المحاولة لاحقاً.",
      unsub_h2: "إلغاء الاشتراك الذاتي من قائمة الانتظار",
      unsub_lede: "ألصق رمز إلغاء الاشتراك الذي ظهر عند التسجيل لإزالة بريدك فوراً من قائمة إشعار الإطلاق.",
      unsub_btn: "إلغاء الاشتراك",
      unsub_ok: "تمت إزالتك من قائمة إشعار الإطلاق النشطة.",
      unsub_err: "رمز إلغاء الاشتراك غير صالح أو مُستخدم بالفعل. يرجى التحقق أو مراسلة support@nemvyra.com."
    }
  };

  var DEMO_STEPS = [
    {
      title_en: "Intent classification + $0 spend policy check (Demo)",
      title_ar: "تصنيف القصد + فحص سقف الإنفاق $0 (عرض توضيحي)",
      code: "{\n  \"mode\": \"Code\",\n  \"spending_policy\": { \"default_ceiling_usd\": 0, \"unknown_price_blocked\": true },\n  \"selected_tier\": \"SYVRA 1 Medium\",\n  \"plan\": [\n    \"1. Inspect target module with deterministic local search\",\n    \"2. Prepare transactional diff proposal\",\n    \"3. Run unit & integration verification before reporting done\"\n  ]\n}"
    },
    {
      title_en: "Typed local deterministic tools executed in Rust Core (Demo)",
      title_ar: "أدوات محلية حتمية مُحقَّقة داخل نواة Rust (عرض توضيحي)",
      code: "[tool:workspace.search] query=\"verify_receipt_with_keyring\" -> 2 matches (1.4 ms)\n[tool:workspace.read]   path=\"services/cloud/native-bridge/src/entitlement_client.rs\"\n[policy] external_code_disclosure = false (local-first satisfied)"
    },
    {
      title_en: "Transactional diff review with explicit user approval (Demo)",
      title_ar: "مراجعة فروقات معاملاتية بموافقة صريحة من المستخدم (عرض توضيحي)",
      code: "Proposal #tx_01J9...\n  file: services/cloud/native-bridge/src/entitlement_client.rs\n  status: PROPOSED (awaiting explicit Accept / Reject)\n  conflict_check: clean (base SHA unchanged)"
    },
    {
      title_en: "Verification evidence recorded before completion (Demo)",
      title_ar: "تسجيل أدلة التحقق قبل إعلان الإنجاز (عرض توضيحي)",
      code: "$ cargo clippy --all-targets -- -D warnings  -> 0 warnings\n$ cargo test                                 -> 5 passed, 0 failed\n[evidence] classification = COMPONENT_PASS | RUNTIME_PASS\n[status]   READY FOR USER REVIEW"
    }
  ];

  var savedLang = "";
  try { savedLang = localStorage.getItem("nemvyra_lang") || ""; } catch (_) {}
  var lang = params.get("lang") === "ar" ? "ar" : (params.get("lang") === "en" ? "en" : (savedLang === "ar" ? "ar" : "en"));
  var savedTheme = "";
  try { savedTheme = localStorage.getItem("nemvyra_theme") || ""; } catch (_) {}
  var theme = params.get("theme") === "light" ? "light" : (params.get("theme") === "dark" ? "dark" : (savedTheme === "light" ? "light" : "dark"));
  var activeDemo = 0;

  function setTheme(next) {
    theme = next === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("nemvyra_theme", theme); } catch (_) {}
    var tbtn = document.getElementById("btn-theme-toggle");
    if (tbtn) {
      tbtn.setAttribute("aria-pressed", String(theme === "light"));
      tbtn.textContent = theme === "light" ? (lang === "ar" ? "داكن" : "Dark") : (lang === "ar" ? "فاتح" : "Light");
    }
  }

  function applyAccountLinks() {
    document.querySelectorAll("[data-account-path]").forEach(function (a) {
      var p = a.getAttribute("data-account-path") || "/account/";
      var url = ACCOUNT_BASE.replace(/\/$/, "") + p;
      if (params.get("api")) {
        url += (url.indexOf("?") >= 0 ? "&" : "?") + "api=" + encodeURIComponent(params.get("api"));
      }
      a.setAttribute("href", url);
    });
  }

  function renderDemo() {
    var titleEl = document.getElementById("demo-step-title");
    var codeEl = document.getElementById("demo-step-code");
    if (!titleEl || !codeEl) return;
    var step = DEMO_STEPS[activeDemo] || DEMO_STEPS[0];
    titleEl.textContent = lang === "ar" ? step.title_ar : step.title_en;
    codeEl.textContent = step.code;
    document.querySelectorAll(".demo-tab").forEach(function (btn, idx) {
      btn.setAttribute("aria-selected", String(idx === activeDemo));
    });
  }

  function setLang(next) {
    lang = next === "ar" ? "ar" : "en";
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    try { localStorage.setItem("nemvyra_lang", lang); } catch (_) {}
    var btnEn = document.getElementById("btn-lang-en");
    var btnAr = document.getElementById("btn-lang-ar");
    if (btnEn) btnEn.setAttribute("aria-pressed", String(lang === "en"));
    if (btnAr) btnAr.setAttribute("aria-pressed", String(lang === "ar"));
    var dict = COPY[lang];
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    setTheme(theme);
    renderDemo();
  }

  function wireWaitlistForm() {
    var form = document.getElementById("waitlist-form");
    if (!form) return;
    form.addEventListener("submit", async function (ev) {
      ev.preventDefault();
      var input = document.getElementById("wl-email");
      var status = document.getElementById("wl-status");
      var btn = document.getElementById("wl-submit");
      var email = (input.value || "").trim();
      status.className = "status-msg";
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) {
        status.className = "status-msg err";
        status.textContent = COPY[lang].err_email;
        input.focus();
        return;
      }
      btn.disabled = true;
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, 10000);
      try {
        var res = await fetch(API_BASE.replace(/\/$/, "") + "/v1/public/waitlist", {
          method: "POST",
          signal: ctrl.signal,
          headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
          body: JSON.stringify({ email: email, lang: lang, consent_version: "one-time-launch-v1" })
        });
        var data = await res.json().catch(function () { return {}; });
        if (res.status === 429) {
          status.className = "status-msg err";
          status.textContent = COPY[lang].err_rate;
          return;
        }
        if (!res.ok || data.persisted !== true) {
          throw new Error((data.error && data.error.message) || COPY[lang].err_net);
        }
        status.className = "status-msg ok";
        status.textContent = data.status === "already_registered" ? COPY[lang].ok_dup : COPY[lang].ok_new;
        if (data.unsubscribe_token) {
          try { sessionStorage.setItem("nemvyra_last_unsub_token", data.unsubscribe_token); } catch (_) {}
          status.setAttribute("data-unsub-token", data.unsubscribe_token);
        }
        input.value = "";
      } catch (e) {
        status.className = "status-msg err";
        status.textContent = (e && e.message) || COPY[lang].err_net;
      } finally {
        clearTimeout(timer);
        btn.disabled = false;
      }
    });
  }

  function wireUnsubscribeForm() {
    var form = document.getElementById("unsubscribe-form");
    if (!form) return;
    var input = document.getElementById("unsub-token");
    var qTok = params.get("token");
    if (qTok && input) {
      input.value = qTok;
    } else if (input) {
      try {
        var saved = sessionStorage.getItem("nemvyra_last_unsub_token");
        if (saved) input.value = saved;
      } catch (_) {}
    }
    form.addEventListener("submit", async function (ev) {
      ev.preventDefault();
      var status = document.getElementById("unsub-status");
      var btn = document.getElementById("unsub-submit");
      var tok = (input.value || "").trim();
      status.className = "status-msg";
      if (tok.length < 16) {
        status.className = "status-msg err";
        status.textContent = COPY[lang].unsub_err;
        input.focus();
        return;
      }
      btn.disabled = true;
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, 10000);
      try {
        var res = await fetch(API_BASE.replace(/\/$/, "") + "/v1/public/waitlist/unsubscribe", {
          method: "POST",
          signal: ctrl.signal,
          headers: { "Content-Type": "application/json", "X-Requested-With": "nemvyra-web" },
          body: JSON.stringify({ unsubscribe_token: tok })
        });
        if (!res.ok) {
          throw new Error(COPY[lang].unsub_err);
        }
        status.className = "status-msg ok";
        status.textContent = COPY[lang].unsub_ok;
        input.value = "";
        try { sessionStorage.removeItem("nemvyra_last_unsub_token"); } catch (_) {}
      } catch (e) {
        status.className = "status-msg err";
        status.textContent = (e && e.message) || COPY[lang].unsub_err;
      } finally {
        clearTimeout(timer);
        btn.disabled = false;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var btnEn = document.getElementById("btn-lang-en");
    var btnAr = document.getElementById("btn-lang-ar");
    var btnTheme = document.getElementById("btn-theme-toggle");
    if (btnEn) btnEn.addEventListener("click", function () { setLang("en"); });
    if (btnAr) btnAr.addEventListener("click", function () { setLang("ar"); });
    if (btnTheme) btnTheme.addEventListener("click", function () { setTheme(theme === "dark" ? "light" : "dark"); });

    document.querySelectorAll(".demo-tab").forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        activeDemo = idx;
        renderDemo();
      });
    });

    applyAccountLinks();
    wireWaitlistForm();
    wireUnsubscribeForm();
    setLang(lang);
  });
})();
