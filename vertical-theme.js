// VSCL-Enhancer: activates the alternate dark VERTICAL-style redesign layer.
// The CSS itself is shipped in vertical-theme.css and gated by data-vscl-theme.
(function () {
  'use strict';

  var SETTINGS_KEY = 'vsclEnhancerSettings';
  var MESSAGE_SET = 'vscl:set-settings';
  var THEME_ATTR = 'data-vscl-theme';

  var settings = normalizeSettings(readLocalSettings());

  function normalizeSettings(raw) {
    var source = raw && typeof raw === 'object' ? raw : {};
    var features = source.features && typeof source.features === 'object' ? source.features : {};
    return {
      enabled: source.enabled !== false,
      theme: source.theme && source.theme !== 'classic' ? 'vertical' : 'classic',
      features: { redesign: features.redesign !== false }
    };
  }

  function readLocalSettings() {
    try {
      var raw = window.localStorage.getItem(SETTINGS_KEY);
      return raw ? normalizeSettings(JSON.parse(raw)) : normalizeSettings(null);
    } catch (error) {
      return normalizeSettings(null);
    }
  }

  function isAdminPage() {
    return /^\/admin(?:\/|$)/.test(location.pathname);
  }

  function isVerticalTheme() {
    return settings.enabled && settings.features.redesign && settings.theme === 'vertical' && !isAdminPage();
  }

  function ensureEarlyStyle() {
    if (document.getElementById('vscl-vertical-early-style')) return;
    var root = document.head || document.documentElement;
    if (!root) return;
    var style = document.createElement('style');
    style.id = 'vscl-vertical-early-style';
    style.textContent = 'html[data-vscl-theme="vertical"]:not(.vscl-vertical-ready) body{visibility:hidden!important}';
    root.appendChild(style);
  }

  function apply() {
    if (!document.documentElement) return;
    if (isVerticalTheme()) {
      document.documentElement.setAttribute(THEME_ATTR, 'vertical');
      ensureEarlyStyle();
    }
    else if (document.documentElement.getAttribute(THEME_ATTR) === 'vertical') document.documentElement.removeAttribute(THEME_ATTR);
  }

  function applySettings(next) {
    settings = normalizeSettings(next);
    apply();
  }

  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    try {
      chrome.runtime.onMessage.addListener(function (message) {
        if (!message || typeof message !== 'object') return;
        if (message.type === MESSAGE_SET) applySettings(message.settings);
      });
    } catch (error) {}
  }

  window.addEventListener('storage', function (event) {
    if (event.key === SETTINGS_KEY) applySettings(readLocalSettings());
  });

  apply();
})();
