(function () {
  'use strict';

  var STORAGE_KEY = 'midfd.lang';

  function normalizeLang(value) {
    if (value === 'ja' || value === 'en') {
      return value;
    }
    return null;
  }

  function readQueryLang() {
    try {
      if (typeof window.URLSearchParams === 'function') {
        var params = new window.URLSearchParams(window.location.search);
        return normalizeLang(params.get('lang'));
      }
      var match = /[?&]lang=(ja|en)(?:&|$)/i.exec(window.location.search || '');
      return match ? normalizeLang(match[1].toLowerCase()) : null;
    } catch (_err) {
      return null;
    }
  }

  function readSavedLang() {
    try {
      return normalizeLang(window.localStorage.getItem(STORAGE_KEY));
    } catch (_err) {
      return null;
    }
  }

  function saveLang(lang) {
    var normalized = normalizeLang(lang);
    if (!normalized) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, normalized);
    } catch (_err) {
      // Ignore storage errors (e.g. private browsing or disabled storage).
    }
  }

  function detectBrowserLang() {
    var nav = window.navigator;
    var raw = '';
    if (nav) {
      if (nav.languages && nav.languages.length > 0 && nav.languages[0]) {
        raw = String(nav.languages[0]);
      } else if (nav.language) {
        raw = String(nav.language);
      }
    }
    return /^ja(?:-|$)/i.test(raw) ? 'ja' : 'en';
  }

  function isAutoRedirectPath(pathname) {
    return pathname === '/midfd/' || pathname === '/midfd/index.html';
  }

  function shouldAutoRedirect(scriptEl) {
    if (!scriptEl) {
      return false;
    }
    return scriptEl.getAttribute('data-midfd-auto-lang') === 'true';
  }

  function runAutoRedirect(scriptEl) {
    if (!shouldAutoRedirect(scriptEl)) {
      return;
    }
    if (!isAutoRedirectPath(window.location.pathname)) {
      return;
    }
    var queryLang = readQueryLang();
    if (queryLang) {
      saveLang(queryLang);
    }
    var savedLang = readSavedLang();
    var targetLang = queryLang || savedLang || detectBrowserLang();
    if (targetLang !== 'en') {
      return;
    }
    var targetUrl = new URL('en/', window.location.href);
    targetUrl.search = window.location.search;
    targetUrl.hash = window.location.hash;
    if (document.documentElement) {
      document.documentElement.style.visibility = 'hidden';
    }
    window.location.replace(targetUrl.toString());
  }

  function bindManualSwitchLinks() {
    var links = document.querySelectorAll('[data-midfd-lang-switch]');
    for (var i = 0; i < links.length; i += 1) {
      links[i].addEventListener('click', function (event) {
        var lang = event.currentTarget.getAttribute('data-midfd-lang-switch');
        saveLang(lang);
      });
    }
  }

  runAutoRedirect(document.currentScript);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindManualSwitchLinks);
  } else {
    bindManualSwitchLinks();
  }
})();
