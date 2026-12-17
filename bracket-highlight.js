// VSCL-Enhancer: highlight the current player's matches in tournament brackets
(function () {
  'use strict';

  var SETTINGS_KEY = 'vsclEnhancerSettings';
  var STYLE_ID = 'vscl-bracket-highlight-style';
  var TOGGLE_ID = 'vscl-enh-mode-toggle';
  var MARK_CLASS = 'vscl-enh-mine';
  var MESSAGE_SET = 'vscl:set-settings';
  var TEAMS_CACHE_PREFIX = 'vsclEnhancerBracketTeams:';
  var PLAYER_CACHE_KEY = 'vsclEnhancerBracketPlayer';
  var VIEW_MODE_KEY = 'vsclEnhancerBracketMode';
  var CACHE_TTL = 6 * 60 * 60 * 1000;

  var css = [
    '.matches-list .matches-item.vscl-enh-mine,',
    '.matches-item.vscl-enh-mine {',
    '  position: relative !important;',
    '  background: linear-gradient(90deg, rgba(58, 160, 232, .18), rgba(58, 160, 232, .05)) !important;',
    '  box-shadow: inset 4px 0 0 #3aa0e8 !important;',
    '  border-color: rgba(58, 160, 232, .35) !important;',
    '}',
    '.matches-list .matches-item.vscl-enh-mine:hover,',
    '.matches-item.vscl-enh-mine:hover {',
    '  background: linear-gradient(90deg, rgba(58, 160, 232, .24), rgba(58, 160, 232, .08)) !important;',
    '}',
    '.list-group .list-group-item.vscl-enh-mine,',
    '.match-list .match-item.vscl-enh-mine {',
    '  background: linear-gradient(90deg, rgba(58, 160, 232, .16), rgba(58, 160, 232, .04)) !important;',
    '  box-shadow: inset 4px 0 0 #3aa0e8 !important;',
    '  border-color: rgba(58, 160, 232, .35) !important;',
    '}',
    '.list-group .list-group-item.vscl-enh-mine:hover,',
    '.match-list .match-item.vscl-enh-mine:hover {',
    '  background: linear-gradient(90deg, rgba(58, 160, 232, .24), rgba(58, 160, 232, .08)) !important;',
    '}',
    'div.bracket a.vscl-enh-mine {',
    '  outline: 2px solid #3aa0e8 !important;',
    '  border-radius: 6px;',
    '}',
    '.vscl-enh-mode {',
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
    '.vscl-enh-mode-btn {',
    '  appearance: none;',
    '  border: 0;',
    '  padding: 6px 12px;',
    '  border-radius: 6px;',
    '  color: #6b7385;',
    '  background: transparent;',
    '  font: 700 11px/1.2 "Manrope", "Segoe UI", system-ui, -apple-system, sans-serif;',
    '  cursor: pointer;',
    '  transition: background .15s ease, color .15s ease;',
    '}',
    '.vscl-enh-mode-btn:hover { color: #0f3460; background: rgba(15, 52, 96, .06); }',
    '.vscl-enh-mode-btn.is-active {',
    '  color: #fff;',
    '  background: linear-gradient(120deg, #0f3460 0%, #1c5fa8 55%, #3aa0e8 100%);',
    '  box-shadow: 0 3px 8px rgba(15, 52, 96, .18);',
    '}',
    'body.vscl-enh-path .matches-list .matches-item:not(.vscl-enh-mine),',
    'body.vscl-enh-path .matches-item:not(.vscl-enh-mine) { opacity: .28; transition: opacity .15s ease; }',
    'body.vscl-enh-path .matches-list .matches-item.vscl-enh-mine { opacity: 1; }',
    'body.vscl-enh-path div.bracket .match a:not(.vscl-enh-mine) { opacity: .26; transition: opacity .15s ease; }',
    'body.vscl-enh-path div.bracket .match a.vscl-enh-mine { opacity: 1; }'
  ].join('\n');

  var settings = { enabled: true, features: { bracketHighlight: true } };
  var active = true;
  var loading = false;
  var pending = false;
  var viewMode = readViewMode();

  function normalizeSettings(raw) {
    var source = raw && typeof raw === 'object' ? raw : {};
    var features = source.features && typeof source.features === 'object' ? source.features : {};
    return {
      enabled: source.enabled !== false,
      features: {
        bracketHighlight: features.bracketHighlight !== false
      }
    };
  }

  function isActive() {
    return settings.enabled && settings.features.bracketHighlight;
  }

  function clean(value) {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  }

  function isStagePage() {
    return /\/tournaments\/\d+\/stages\/\d+\/?$/.test(location.pathname);
  }

  function isMatchesListPage() {
    return /\/matches\/list\/[^/]+\/?$/.test(location.pathname) ||
      /\/tournaments\/\d+\/matches(?:\/(?:actual|upcoming|completed|live|all))?\/?$/.test(location.pathname);
  }

  function isSupportedPage() {
    return isStagePage() || isMatchesListPage();
  }

  function playerFromLink(link) {
    if (!link) return null;
    var href = link.getAttribute('href') || '';
    var match = href.match(/\/player\/(\d+)\/([^/?#]+)/);
    if (!match) return null;
    return { id: match[1], href: href };
  }

  function findPlayerInDocument(doc) {
    var links = doc.querySelectorAll('header a[href*="/player/"], .navbar a[href*="/player/"]');
    var i;
    for (i = 0; i < links.length; i++) {
      var direct = playerFromLink(links[i]);
      if (direct) return direct;
    }
    var all = doc.querySelectorAll('a[href*="/player/"]');
    for (i = 0; i < all.length; i++) {
      var link = playerFromLink(all[i]);
      if (link) return link;
    }
    return null;
  }

  function detectHeaderPlayer() {
    var header = document.querySelector('header') || document.querySelector('.navbar.fixed-top');
    if (header) {
      var links = header.querySelectorAll('a[href*="/player/"]');
      for (var i = 0; i < links.length; i++) {
        var player = playerFromLink(links[i]);
        if (player) return player;
      }
    }
    return null;
  }

  function isLoggedIn() {
    var header = document.querySelector('header') || document;
    return !!header.querySelector(
      'a[href*="/user/logout"], form[action*="/user/logout"], a[href*="/user/settings"]'
    );
  }

  function readPlayerCache() {
    try {
      var raw = localStorage.getItem(PLAYER_CACHE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.href || !data.id || Date.now() - data.ts > CACHE_TTL) return null;
      return { id: String(data.id), href: data.href };
    } catch (error) {
      return null;
    }
  }

  function writePlayerCache(player) {
    try {
      localStorage.setItem(PLAYER_CACHE_KEY, JSON.stringify({
        id: player.id,
        href: player.href,
        ts: Date.now()
      }));
    } catch (error) {
      // ignore
    }
  }

  function readTeamsCache(playerId) {
    try {
      var raw = sessionStorage.getItem(TEAMS_CACHE_PREFIX + playerId);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.teams) || Date.now() - data.ts > CACHE_TTL) return null;
      return data.teams;
    } catch (error) {
      return null;
    }
  }

  function writeTeamsCache(playerId, teams) {
    try {
      sessionStorage.setItem(TEAMS_CACHE_PREFIX + playerId, JSON.stringify({
        teams: teams,
        ts: Date.now()
      }));
    } catch (error) {
      // ignore
    }
  }

  function compactName(value) {
    return clean(value)
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[^a-zа-я0-9]+/gi, '');
  }

  function fetchText(url) {
    return fetch(url, { credentials: 'same-origin' }).then(function (response) {
      return response && response.ok ? response.text() : '';
    });
  }

  function parseDocument(html) {
    return new DOMParser().parseFromString(html, 'text/html');
  }

  function collectCurrentTeams(player) {
    return fetchText(player.href).then(function (html) {
      if (!html) return [];
      var doc = parseDocument(html);
      var links = doc.querySelectorAll('a[href*="/team/"]');
      var teams = [];
      var seen = {};
      for (var i = 0; i < links.length; i++) {
        var link = links[i];
        var holder = link.closest('li, p') || link.parentNode;
        var text = holder ? clean(holder.textContent) : '';
        if (!/Текущая команда/i.test(text)) continue;
        var href = link.getAttribute('href') || '';
        if (!href || seen[href]) continue;
        seen[href] = true;
        teams.push({ href: href, names: [clean(link.textContent)] });
      }
      return teams;
    });
  }

  function fetchTeamAliases(team) {
    return fetchText(team.href).then(function (html) {
      var names = team.names.slice();
      if (html) {
        var doc = parseDocument(html);
        var nickname = doc.querySelector('.vcard-nickname');
        var fullname = doc.querySelector('.vcard-fullname');
        if (nickname) names.push(clean(nickname.textContent));
        if (fullname) names.push(clean(fullname.textContent));
      }
      var unique = [];
      var seen = {};
      for (var i = 0; i < names.length; i++) {
        var name = clean(names[i]);
        var key = compactName(name);
        if (!key || seen[key]) continue;
        seen[key] = true;
        unique.push(name);
      }
      return unique.length ? { href: team.href, names: unique } : null;
    }).catch(function () {
      return team.names && team.names[0] ? { href: team.href, names: team.names.slice() } : null;
    });
  }

  function loadTeams(player) {
    var cached = readTeamsCache(player.id);
    if (cached) return Promise.resolve(cached);
    return collectCurrentTeams(player).then(function (teams) {
      return Promise.all(teams.map(fetchTeamAliases));
    }).then(function (teams) {
      var result = teams.filter(Boolean);
      writeTeamsCache(player.id, result);
      return result;
    });
  }

  function resolvePlayer() {
    var direct = detectHeaderPlayer();
    if (direct) {
      writePlayerCache(direct);
      return Promise.resolve(direct);
    }
    if (!isLoggedIn()) return Promise.resolve(null);
    var cached = readPlayerCache();
    if (cached) return Promise.resolve(cached);
    return fetchText('/user/settings').then(function (html) {
      if (!html) return null;
      var player = findPlayerInDocument(parseDocument(html));
      if (player) writePlayerCache(player);
      return player;
    }).catch(function () {
      return null;
    });
  }

  function removeStyle() {
    var style = document.getElementById(STYLE_ID);
    if (style && style.parentNode) style.parentNode.removeChild(style);
  }

  function mountStyle() {
    var style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = css;
    }
    var parent = document.head || document.documentElement;
    if (parent && parent.lastElementChild !== style) parent.appendChild(style);
  }

  function readViewMode() {
    try {
      return localStorage.getItem(VIEW_MODE_KEY) === 'path' ? 'path' : 'normal';
    } catch (error) {
      return 'normal';
    }
  }

  function writeViewMode(mode) {
    try {
      localStorage.setItem(VIEW_MODE_KEY, mode);
    } catch (error) {
      // ignore
    }
  }

  function clearMarks() {
    var marks = document.querySelectorAll('.' + MARK_CLASS);
    for (var i = 0; i < marks.length; i++) marks[i].classList.remove(MARK_CLASS);
  }

  function createToggle() {
    var toggle = document.createElement('div');
    toggle.id = TOGGLE_ID;
    toggle.className = 'vscl-enh-mode';
    toggle.setAttribute('role', 'group');
    toggle.setAttribute('aria-label', 'Вид сетки');
    toggle.innerHTML =
      '<button type="button" class="vscl-enh-mode-btn" data-mode="normal">Обычная сетка</button>' +
      '<button type="button" class="vscl-enh-mode-btn" data-mode="path">Мой путь</button>';
    toggle.addEventListener('click', function (event) {
      var target = event.target;
      var button = target && target.closest ? target.closest('button[data-mode]') : null;
      if (!button || !toggle.contains(button)) return;
      viewMode = button.getAttribute('data-mode') === 'path' ? 'path' : 'normal';
      writeViewMode(viewMode);
      updateToggle(true);
    });

    var bracket = document.querySelector('.bracket-container');
    if (bracket && bracket.parentNode) {
      bracket.parentNode.insertBefore(toggle, bracket);
      return toggle;
    }
    var card = document.querySelector('.card-block.py-4');
    if (card) {
      var targetRow = null;
      for (var i = 0; i < card.children.length; i++) {
        if (card.children[i].classList.contains('row')) {
          targetRow = card.children[i];
          break;
        }
      }
      if (targetRow) card.insertBefore(toggle, targetRow);
      else card.insertBefore(toggle, card.firstChild);
      return toggle;
    }
    var standings = document.querySelector('.standings');
    if (standings && standings.parentNode) {
      standings.parentNode.insertBefore(toggle, standings);
      return toggle;
    }
    return null;
  }

  function updateToggle(marked) {
    var toggle = document.getElementById(TOGGLE_ID);
    if (!marked) {
      if (toggle && toggle.parentNode) toggle.parentNode.removeChild(toggle);
      document.body.classList.remove('vscl-enh-path');
      return;
    }
    if (!toggle) toggle = createToggle();
    if (!toggle) return;
    var buttons = toggle.querySelectorAll('button[data-mode]');
    for (var i = 0; i < buttons.length; i++) {
      var isActive = buttons[i].getAttribute('data-mode') === viewMode;
      buttons[i].classList.toggle('is-active', isActive);
      buttons[i].setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }
    document.body.classList.toggle('vscl-enh-path', viewMode === 'path');
  }

  function clearAll() {
    clearMarks();
    var toggle = document.getElementById(TOGGLE_ID);
    if (toggle && toggle.parentNode) toggle.parentNode.removeChild(toggle);
    document.body.classList.remove('vscl-enh-path');
  }

  function applyHighlights(teams) {
    clearMarks();
    if (!teams || !teams.length) {
      updateToggle(false);
      return;
    }

    var aliases = {};
    for (var i = 0; i < teams.length; i++) {
      var names = teams[i].names || [];
      for (var j = 0; j < names.length; j++) {
        var key = compactName(names[j]);
        if (key) aliases[key] = true;
      }
    }
    if (!Object.keys(aliases).length) {
      updateToggle(false);
      return;
    }

    var marked = false;
    var items = document.querySelectorAll('.matches-item');
    for (i = 0; i < items.length; i++) {
      var teamEls = items[i].querySelectorAll('.team');
      for (j = 0; j < teamEls.length; j++) {
        if (aliases[compactName(teamEls[j].textContent)]) {
          items[i].classList.add(MARK_CLASS);
          marked = true;
          break;
        }
      }
    }

    var bracketLinks = document.querySelectorAll('div.bracket .match a[href*="/matches/"]');
    for (i = 0; i < bracketLinks.length; i++) {
      var nameEls = bracketLinks[i].querySelectorAll('.opponent .name');
      for (j = 0; j < nameEls.length; j++) {
        if (aliases[compactName(nameEls[j].textContent)]) {
          bracketLinks[i].classList.add(MARK_CLASS);
          marked = true;
          break;
        }
      }
    }

    var listItems = document.querySelectorAll('a.match-item, a.list-group-item[href*="/matches/"]');
    for (i = 0; i < listItems.length; i++) {
      var listNames = listItems[i].querySelectorAll(
        '.match-opponent-name, .mw-0.font-weight-bold.text-truncate > .text-truncate'
      );
      for (j = 0; j < listNames.length; j++) {
        if (aliases[compactName(listNames[j].textContent)]) {
          listItems[i].classList.add(MARK_CLASS);
          marked = true;
          break;
        }
      }
    }

    if (marked) {
      mountStyle();
      if (isStagePage()) updateToggle(true);
    } else if (isStagePage()) {
      updateToggle(false);
    }
  }

  function refresh() {
    if (!active) {
      clearAll();
      removeStyle();
      return;
    }
    if (!isSupportedPage()) return;
    if (loading) {
      pending = true;
      return;
    }

    resolvePlayer().then(function (player) {
      if (!player || !active || !isSupportedPage()) {
        clearAll();
        return null;
      }
      return loadTeams(player).then(function (teams) {
        if (active && isSupportedPage()) applyHighlights(teams);
      });
    }).catch(function () {
      // ignore network/DOM failures
    }).then(function () {
      loading = false;
      if (pending) {
        pending = false;
        refresh();
      }
    });
    loading = true;
  }

  function applySettings(next) {
    settings = normalizeSettings(next);
    active = isActive();
    refresh();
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

  settings = readLocalSettings();
  active = isActive();
  listenMessages();
  listenStorage();

  function start() {
    refresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
