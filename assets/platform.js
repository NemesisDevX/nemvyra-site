/* Nemvyra presentation controls: no auth, tracking, API calls or storage of secrets. */
(function () {
  'use strict';
  const root = document.documentElement;
  const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const validLang = v => v === 'ar' || v === 'en';
  const validTheme = v => v === 'dark' || v === 'light' || v === 'system';
  const isHomeLegacy = Boolean(document.getElementById('lang-en') && document.getElementById('btn-en'));
  function applyTheme(value) {
    const theme = validTheme(value) ? value : 'dark';
    const mode = theme === 'system'
      ? (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
      : theme;
    root.dataset.theme = mode;
    root.dataset.themePreference = theme;
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      const currentLang = root.lang === 'ar' ? 'ar' : 'en';
      const word = theme === 'dark'
        ? (currentLang === 'ar' ? 'داكن' : 'Dark')
        : theme === 'light'
          ? (currentLang === 'ar' ? 'فاتح' : 'Light')
          : (currentLang === 'ar' ? 'تلقائي' : 'Auto');
      button.textContent = currentLang === 'ar' ? 'المظهر: ' + word : 'Theme: ' + word;
      button.setAttribute('aria-label', currentLang === 'ar'
        ? 'تغيير المظهر، الحالي ' + word
        : 'Change appearance, current ' + word);
      button.title = currentLang === 'ar'
        ? 'داكن ← فاتح ← تلقائي' : 'Dark → Light → Auto';
    });
  }
  function applyLanguage(value) {
    const lang = validLang(value) ? value : 'en';
    if (isHomeLegacy) {
      // Retained only for old cached standalone homepage markup; current pages use data-locale sections.
      const button = document.getElementById('btn-' + lang);
      if (button) button.click();
    } else {
      root.lang = lang;
      root.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.querySelectorAll('[data-locale]').forEach(node => {
        node.hidden = node.getAttribute('data-locale') !== lang;
      });
      document.querySelectorAll('[data-i18n-en][data-i18n-ar]').forEach(node => {
        node.textContent = node.getAttribute(lang === 'ar' ? 'data-i18n-ar' : 'data-i18n-en');
      });
      document.querySelectorAll('[data-lang-toggle]').forEach(button => {
        button.textContent = lang === 'ar' ? 'EN' : 'ع';
        button.setAttribute('aria-label',lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
      });
    }
    write('nemvyra-lang',lang);
    applyTheme(read('nemvyra-theme') || 'dark');
  }
  const langFromUrl = new URLSearchParams(location.search).get('lang');
  const storedLanguage = read('nemvyra-lang');
  const browserLanguage = (navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en';
  const lang = validLang(langFromUrl) ? langFromUrl : validLang(storedLanguage) ? storedLanguage : browserLanguage;
  applyTheme(read('nemvyra-theme') || 'dark');
  if (!isHomeLegacy) applyLanguage(lang);
  else {
    for (const code of ['en','ar']) {
      const button = document.getElementById('btn-' + code);
      if (button) button.addEventListener('click', () => applyTheme(read('nemvyra-theme') || 'dark'));
    }
  }
  document.querySelectorAll('[data-theme-toggle]').forEach(button => {
    button.addEventListener('click',() => {
      const current = read('nemvyra-theme') || 'dark';
      const next = current === 'dark' ? 'light' : current === 'light' ? 'system' : 'dark';
      write('nemvyra-theme',next);
      applyTheme(next);
    });
  });
  document.querySelectorAll('[data-lang-toggle]').forEach(button => {
    button.addEventListener('click',() => applyLanguage(root.lang === 'ar' ? 'en' : 'ar'));
  });
  if (window.matchMedia) {
    const pref = window.matchMedia('(prefers-color-scheme: light)');
    if (pref.addEventListener) pref.addEventListener('change',() => {
      if (read('nemvyra-theme') === 'system') applyTheme('system');
    });
  }
})();
