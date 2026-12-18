// VSCL-Enhancer: frequent opponents tab on the player profile
(function () {
  'use strict';

  var SETTINGS_KEY = 'vsclEnhancerSettings';
  var STYLE_ID = 'vscl-player-profile-style';
  var MESSAGE_SET = 'vscl:set-settings';
  var CACHE_TTL = 6 * 60 * 60 * 1000;

  var css = [
    '.vscl-pp-tabs {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 4px;',
    '  margin: 0 0 14px;',
    '  padding: 4px;',
    '  border: 1px solid rgba(13, 19, 33, .1);',
    '  border-radius: 9px;',
    '  background: #fff;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 4px 12px rgba(13, 19, 33, .04);',
    '  font-family: "Manrope", "Segoe UI", system-ui, -apple-system, sans-serif;',
    '}',
    '.vscl-pp-tab {',
    '  appearance: none;',
    '  border: 0;',
    '  padding: 7px 13px;',
    '  border-radius: 6px;',
    '  color: #6b7385;',
    '  background: transparent;',
    '  font: 700 11px/1.2 "Manrope", "Segoe UI", system-ui, sans-serif;',
    '  cursor: pointer;',
    '  transition: background .15s ease, color .15s ease;',
    '}',
    '.vscl-pp-tab:hover { color: #0f3460; background: rgba(15, 52, 96, .06); }',
    '.vscl-pp-tab.is-active {',
    '  color: #fff;',
    '  background: linear-gradient(120deg, #0f3460 0%, #1c5fa8 55%, #3aa0e8 100%);',
    '  box-shadow: 0 3px 8px rgba(15, 52, 96, .18);',
    '}',
    '.vscl-pp-hidden { display: none !important; }',
    '.vscl-pp-opponents { display: none; margin: 0 0 18px; }',
    '.vscl-pp-opponents.is-visible { display: block; }',
    '.vscl-pp-opponents-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin-bottom: 8px; }',
    '.vscl-pp-opponents-title { color: #283147; font: 800 12px/1.2 "Manrope", "Segoe UI", system-ui, sans-serif; }',
    '.vscl-pp-opponents-note { color: #7b8499; font-size: 10px; font-weight: 600; }',
    '.vscl-pp-opponents-list { overflow: hidden; border: 1px solid rgba(13, 19, 33, .09); border-radius: 10px; background: #fff; box-shadow: 0 1px 2px rgba(13, 19, 33, .04); }',
    '.vscl-pp-opponent { display: flex; align-items: center; gap: 10px; padding: 9px 11px; color: #283147 !important; text-decoration: none !important; border-bottom: 1px solid rgba(13, 19, 33, .07); }',
    '.vscl-pp-opponent:last-child { border-bottom: 0; }',
    '.vscl-pp-opponent:hover { background: #f5f8fc; }',
    '.vscl-pp-opponent-logo { width: 28px; height: 28px; flex: 0 0 auto; border-radius: 7px; object-fit: cover; background: #eef2f7; }',
    '.vscl-pp-opponent-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #283147; font-size: 12px; font-weight: 800; }',
    '.vscl-pp-opponent-stat { flex: 0 0 auto; min-width: 54px; text-align: right; }',
    '.vscl-pp-opponent-stat small { display: block; color: #7b8499; font-size: 9px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; }',
    '.vscl-pp-opponent-stat b { display: block; margin-top: 1px; color: #0f3460; font-size: 12px; font-weight: 800; }',
    '.vscl-pp-empty { padding: 14px; border: 1px dashed rgba(13, 19, 33, .16); border-radius: 10px; color: #7b8499; background: #fff; font-size: 11.5px; text-align: center; }',
    '.vscl-pp-off .vscl-pp-tabs,',
    '.vscl-pp-off .vscl-pp-opponents { display: none !important; }',
    '@media (max-width: 575.98px) {',
    '  .vscl-pp-tab { padding: 6px 10px; font-size: 10px; }',
    '  .vscl-pp-opponent { gap: 7px; padding: 8px 9px; }',
    '  .vscl-pp-opponent-stat { min-width: 44px; }',
    '}'
  ].join('\n');

  var settings = { enabled: true, features: { playerProfile: true } };
  var active = true;
  var page = null;
  var styleMounted = false;
  var built = false;
  var sections = [];
  var opponentsCache = null;
  var opponentsLoaded = false;
  var opponentsLoading = false;

  function normalizeSettings(raw) {
    var source = raw && typeof raw === 'object' ? raw : {};
    var features = source.features && typeof source.features === 'object' ? source.features : {};
    return {
      enabled: source.enabled !== false,
      features: {
        playerProfile: features.playerProfile !== false
      }
    };
  }

  function isActive() {
    return settings.enabled && settings.features.playerProfile;
  }

  function clean(value) {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char];
    });
  }

  function toNumber(value) {
    var match = clean(value).replace(',', '.').match(/-?\d+(?:\.\d+)?/);
    return match ? parseFloat(match[0]) : null;
  }

  function parseIntStrict(value) {
    var number = toNumber(value);
    return number === null ? null : Math.round(number);
  }

  function formatNumber(value, digits) {
    if (value === null || value === undefined || !isFinite(value)) return '—';
    return Number(value).toFixed(digits).replace('.', ',');
  }

  function getPageContext() {
    var match = location.pathname.match(/^\/player\/(\d+)\/([^/?#]+)\/?$/);
    if (!match) return null;
    return {
      id: match[1],
      slug: match[2],
      base: '/player/' + match[1] + '/' + match[2]
    };
  }

  function readCache(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data.ts !== 'number' || Date.now() - data.ts > CACHE_TTL) return null;
      return data;
    } catch (error) {
      return null;
    }
  }

  function writeCache(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify({
        ts: Date.now(),
        value: value
      }));
    } catch (error) {
      // ignore
    }
  }

  function fetchText(url) {
    return fetch(url, { credentials: 'same-origin' }).then(function (response) {
      return response && response.ok ? response.text() : '';
    });
  }

  function parseDocument(html) {
    return new DOMParser().parseFromString(html, 'text/html');
  }

  function findHeadings(text) {
    var headings = document.querySelectorAll('h5.card-title');
    var found = [];
    for (var i = 0; i < headings.length; i++) {
      if (clean(headings[i].textContent).toLowerCase() === text.toLowerCase()) found.push(headings[i]);
    }
    return found;
  }

  function mountStyle() {
    if (styleMounted) return;
    var style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = css;
    }
    var parent = document.head || document.documentElement;
    if (parent && parent.lastElementChild !== style) parent.appendChild(style);
    styleMounted = true;
  }

  function removeStyle() {
    var style = document.getElementById(STYLE_ID);
    if (style && style.parentNode) style.parentNode.removeChild(style);
    styleMounted = false;
  }

  function parseOpponentsPage(html) {
    if (!html) return [];
    var doc = parseDocument(html);
    var table = doc.querySelector('table.table');
    if (!table) return [];
    var headers = [];
    var ths = table.querySelectorAll('thead th');
    var i;
    for (i = 0; i < ths.length; i++) headers.push(clean(ths[i].textContent).toLowerCase());
    var mapsIdx = -1;
    var killsIdx = -1;
    var ratioIdx = -1;
    for (i = 0; i < headers.length; i++) {
      if (mapsIdx === -1 && headers[i].indexOf('карт') !== -1) mapsIdx = i;
      if (killsIdx === -1 && headers[i].indexOf('убийств') !== -1) killsIdx = i;
      if (headers[i].indexOf('у/с') !== -1) ratioIdx = i;
    }
    var rows = table.querySelectorAll('tbody tr');
    var opponents = [];
    for (i = 0; i < rows.length; i++) {
      var cells = rows[i].querySelectorAll('td');
      if (!cells.length) continue;
      var link = rows[i].querySelector('a[href*="/team/"]');
      var img = rows[i].querySelector('img');
      var name = clean(link ? link.textContent : cells[0].textContent);
      if (!name) continue;
      opponents.push({
        name: name,
        href: link ? (link.getAttribute('href') || '') : '',
        logo: img ? (img.getAttribute('src') || '') : '',
        maps: mapsIdx !== -1 && cells[mapsIdx] ? parseIntStrict(cells[mapsIdx].textContent) : null,
        kills: killsIdx !== -1 && cells[killsIdx] ? parseIntStrict(cells[killsIdx].textContent) : null,
        ratio: ratioIdx !== -1 && cells[ratioIdx] ? toNumber(cells[ratioIdx].textContent) : null
      });
    }
    opponents.sort(function (a, b) {
      return (b.maps || 0) - (a.maps || 0) || (b.kills || 0) - (a.kills || 0);
    });
    return opponents.slice(0, 8);
  }

  function renderOpponents(panel, opponents) {
    if (!panel) return;
    if (!opponents.length) {
      panel.innerHTML = '<div class="vscl-pp-empty">Пока нет данных о соперниках.</div>';
      return;
    }
    var html = '<div class="vscl-pp-opponents-head"><div class="vscl-pp-opponents-title">Частые соперники</div>' +
      '<div class="vscl-pp-opponents-note">по количеству карт</div></div>' +
      '<div class="vscl-pp-opponents-list">';
    for (var i = 0; i < opponents.length; i++) {
      var item = opponents[i];
      html += '<a class="vscl-pp-opponent" href="' + escapeHtml(item.href) + '">' +
        (item.logo ? '<img class="vscl-pp-opponent-logo" src="' + escapeHtml(item.logo) + '" width="28" height="28" alt="">' : '') +
        '<span class="vscl-pp-opponent-name">' + escapeHtml(item.name) + '</span>' +
        '<span class="vscl-pp-opponent-stat"><small>Карт</small><b>' + (item.maps === null ? '—' : item.maps) + '</b></span>' +
        '<span class="vscl-pp-opponent-stat"><small>Убийств</small><b>' + (item.kills === null ? '—' : item.kills) + '</b></span>' +
        '<span class="vscl-pp-opponent-stat"><small>У/С</small><b>' + (item.ratio === null ? '—' : formatNumber(item.ratio, 2)) + '</b></span>' +
        '</a>';
    }
    html += '</div>';
    panel.innerHTML = html;
  }

  function renderOpponentsEverywhere(opponents) {
    for (var i = 0; i < sections.length; i++) {
      renderOpponents(sections[i].opponentsPanel, opponents);
    }
  }

  function loadOpponents() {
    if (opponentsLoaded || opponentsLoading) return;
    opponentsLoading = true;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].opponentsPanel) {
        sections[i].opponentsPanel.innerHTML = '<div class="vscl-pp-empty">Загружаем статистику соперников…</div>';
      }
    }
    var cacheKey = 'vsclEnhancerPlayerOpponents:' + page.id;
    var cached = readCache(cacheKey);
    var promise;
    if (cached && Array.isArray(cached.value)) {
      promise = Promise.resolve(cached.value);
    } else {
      promise = fetchText(page.base + '/stats/opponents/team').then(parseOpponentsPage).then(function (list) {
        writeCache(cacheKey, list);
        return list;
      }).catch(function () {
        return [];
      });
    }
    promise.then(function (list) {
      opponentsLoading = false;
      opponentsLoaded = true;
      opponentsCache = list;
      renderOpponentsEverywhere(list);
    });
  }

  function setTab(section, name) {
    if (!section || !section.tabs) return;
    section.tab = name;
    var buttonNodes = section.tabs.querySelectorAll('[data-pp-tab]');
    var isOpponents = name === 'opponents';
    for (var i = 0; i < buttonNodes.length; i++) {
      var on = buttonNodes[i].getAttribute('data-pp-tab') === name;
      buttonNodes[i].classList.toggle('is-active', on);
      buttonNodes[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    if (section.row) section.row.style.display = isOpponents ? 'none' : '';
    if (section.opponentsPanel) section.opponentsPanel.classList.toggle('is-visible', isOpponents);
    if (isOpponents) {
      if (opponentsLoaded) renderOpponents(section.opponentsPanel, opponentsCache || []);
      else loadOpponents();
    }
  }

  function build() {
    if (built || !page) return;
    mountStyle();
    var headings = findHeadings('Тиммейты');
    if (!headings.length) return;
    built = true;
    for (var i = 0; i < headings.length; i++) {
      var heading = headings[i];
      var row = heading.nextElementSibling;
      while (row && !(row.classList && row.classList.contains('row'))) row = row.nextElementSibling;
      if (!row) continue;
      var section = {
        heading: heading,
        row: row,
        tabs: null,
        opponentsPanel: null,
        tab: 'teammates'
      };
      section.tabs = document.createElement('div');
      section.tabs.className = 'vscl-pp-tabs';
      section.tabs.setAttribute('role', 'tablist');
      section.tabs.innerHTML =
        '<button type="button" class="vscl-pp-tab is-active" data-pp-tab="teammates" role="tab" aria-selected="true">Тиммейты</button>' +
        '<button type="button" class="vscl-pp-tab" data-pp-tab="opponents" role="tab" aria-selected="false">Частые соперники</button>';
      (function (current) {
        current.tabs.addEventListener('click', function (event) {
          var button = event.target && event.target.closest ? event.target.closest('[data-pp-tab]') : null;
          if (button) setTab(current, button.getAttribute('data-pp-tab'));
        });
      })(section);
      heading.parentNode.insertBefore(section.tabs, heading);
      section.opponentsPanel = document.createElement('div');
      section.opponentsPanel.className = 'vscl-pp-opponents';
      row.parentNode.insertBefore(section.opponentsPanel, row.nextSibling);
      sections.push(section);
    }
  }

  function applyVisibility() {
    document.documentElement.classList.toggle('vscl-pp-off', !active);
    for (var i = 0; i < sections.length; i++) {
      var section = sections[i];
      if (section.heading) section.heading.classList.toggle('vscl-pp-hidden', active);
      if (!active) {
        if (section.row) section.row.style.display = '';
        if (section.opponentsPanel) section.opponentsPanel.classList.remove('is-visible');
        setTab(section, 'teammates');
      }
    }
  }

  function applySettings(next) {
    settings = normalizeSettings(next);
    active = isActive();
    if (active) {
      if (!built) build();
      applyVisibility();
    } else {
      applyVisibility();
    }
  }

  function readLocalSettings() {
    try {
      var raw = window.localStorage.getItem(SETTINGS_KEY);
      return raw ? normalizeSettings(JSON.parse(raw)) : normalizeSettings(null);
    } catch (error) {
      return normalizeSettings(null);
    }
  }

  function listenMessages() {
    if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.onMessage) return;
    try {
      chrome.runtime.onMessage.addListener(function (message) {
        if (!message || typeof message !== 'object') return;
        if (message.type === MESSAGE_SET) applySettings(message.settings);
      });
    } catch (error) {
      // ignore
    }
  }

  function listenStorage() {
    if (!window.addEventListener) return;
    try {
      window.addEventListener('storage', function (event) {
        if (event.key !== SETTINGS_KEY) return;
        applySettings(readLocalSettings());
      });
    } catch (error) {
      // ignore
    }
  }

  function start() {
    page = getPageContext();
    if (!page) return;
    settings = readLocalSettings();
    active = isActive();
    if (active) {
      build();
      applyVisibility();
    } else {
      applyVisibility();
    }
  }

  settings = readLocalSettings();
  active = isActive();
  listenMessages();
  listenStorage();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
