// VSCL-Enhancer: current player's match widget above the home page news
(function () {
  'use strict';

  var SETTINGS_KEY = 'vsclEnhancerSettings';
  var STYLE_ID = 'vscl-home-match-style';
  var WIDGET_ID = 'vscl-home-match';
  var WRAP_ID = 'vscl-home-match-wrap';
  var MESSAGE_SET = 'vscl:set-settings';
  var TEAMS_CACHE_PREFIX = 'vsclEnhancerBracketTeams:';
  var HOME_TEAMS_CACHE_PREFIX = 'vsclEnhancerHomeTeams:';
  var PLAYER_CACHE_KEY = 'vsclEnhancerBracketPlayer';
  var MATCH_CACHE_PREFIX = 'vsclEnhancerHomeMatch:';
  var CACHE_TTL = 6 * 60 * 60 * 1000;

  var css = [
    '.vscl-hw {',
    '  --hw-line: rgba(255, 255, 255, .1);',
    '  position: relative;',
    '  display: block;',
    '  margin: 0 0 18px;',
    '  padding: 18px 20px 18px;',
    '  overflow: hidden;',
    '  color: #f0f4fb;',
    '  text-decoration: none !important;',
    '  background:',
    '    radial-gradient(110% 130% at 88% 10%, rgba(91, 149, 255, .34), transparent 58%),',
    '    linear-gradient(135deg, #102a52 0%, #0c1d36 46%, #0b0f18 100%);',
    '  border: 1px solid var(--hw-line);',
    '  border-radius: 18px;',
    '  box-shadow: 0 16px 38px rgba(13, 19, 33, .22), inset 0 1px 0 rgba(255, 255, 255, .08);',
    '  font-family: "Manrope", "Segoe UI", system-ui, -apple-system, sans-serif;',
    '  font-size: 13px;',
    '  font-weight: 500;',
    '  line-height: 1.4;',
    '  text-align: left;',
    '  transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;',
    '}',
    '.vscl-hw-wrap { width: 100%; max-width: calc(42.8rem + 16px); margin: 0 0 4px; }',
    '.vscl-hw-heading { margin: 0 0 12px; }',
    '.vscl-hw:hover {',
    '  color: #f0f4fb;',
    '  text-decoration: none !important;',
    '  border-color: rgba(91, 149, 255, .45);',
    '  box-shadow: 0 18px 42px rgba(13, 19, 33, .28), inset 0 1px 0 rgba(255, 255, 255, .1);',
    '  transform: translateY(-1px);',
    '}',
    '.vscl-hw::after {',
    '  content: "VS";',
    '  position: absolute;',
    '  right: 28px;',
    '  bottom: -32px;',
    '  pointer-events: none;',
    '  color: rgba(255, 255, 255, .055);',
    '  font: 800 130px/1 "Unbounded", "Manrope", "Segoe UI", system-ui, sans-serif;',
    '  letter-spacing: -.06em;',
    '}',
    '.vscl-hw * { box-sizing: border-box; }',
    '.vscl-hw-inner { position: relative; z-index: 1; }',
    '.vscl-hw-top { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 12px; }',
    '.vscl-hw-chip {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 6px;',
    '  padding: 4px 8px;',
    '  border: 1px solid rgba(255, 255, 255, .1);',
    '  border-radius: 6px;',
    '  color: #c9d6ee;',
    '  background: rgba(255, 255, 255, .07);',
    '  font: 800 10px/1.2 "Manrope", "Segoe UI", system-ui, sans-serif;',
    '  letter-spacing: .04em;',
    '  text-transform: uppercase;',
    '}',
    '.vscl-hw-chip.is-live {',
    '  color: #ffd7d4;',
    '  background: rgba(239, 62, 47, .2);',
    '  border-color: rgba(255, 109, 96, .45);',
    '}',
    '.vscl-hw-chip.is-pending {',
    '  color: #ffe6a6;',
    '  background: rgba(255, 209, 102, .13);',
    '  border-color: rgba(255, 209, 102, .35);',
    '}',
    '.vscl-hw-dot {',
    '  display: inline-block;',
    '  width: 7px;',
    '  height: 7px;',
    '  border-radius: 50%;',
    '  background: #ff5d6c;',
    '  box-shadow: 0 0 0 3px rgba(255, 93, 108, .18);',
    '  animation: vscl-hw-pulse 1.6s ease-in-out infinite;',
    '}',
    '@keyframes vscl-hw-pulse { 50% { box-shadow: 0 0 0 6px rgba(255, 93, 108, .04); } }',
    '.vscl-hw-title {',
    '  margin: 0 0 6px;',
    '  color: #fff;',
    '  font: 800 clamp(22px, 2.5vw, 30px)/1.2 "Unbounded", "Manrope", "Segoe UI", system-ui, sans-serif;',
    '  letter-spacing: -.03em;',
    '}',
    '.vscl-hw-sub {',
    '  max-width: 90%;',
    '  margin: 0 0 16px;',
    '  color: #b8c1d4;',
    '  font: 600 13px/1.45 "Manrope", "Segoe UI", system-ui, sans-serif;',
    '}',
    '.vscl-hw-stats {',
    '  display: flex;',
    '  flex-wrap: wrap;',
    '  align-items: flex-end;',
    '  gap: 18px 34px;',
    '}',
    '.vscl-hw-stat { display: flex; flex-direction: column; gap: 3px; min-width: 88px; }',
    '.vscl-hw-stat-label {',
    '  color: #8d98b3;',
    '  font: 700 10px/1.2 "Manrope", "Segoe UI", system-ui, sans-serif;',
    '  letter-spacing: .06em;',
    '  text-transform: uppercase;',
    '}',
    '.vscl-hw-stat-value {',
    '  color: #fff;',
    '  font: 800 22px/1.15 "Manrope", "Segoe UI", system-ui, sans-serif;',
    '  letter-spacing: -.02em;',
    '}',
    '.vscl-hw-stat-value.is-time, .vscl-hw-stat-value.is-score { font-size: 26px; }',
    '.vscl-hw-stat-value.is-score { color: #8ebeff; }',
    '.vscl-hw-stat-value.is-date { max-width: 230px; font-size: 14px; line-height: 1.35; }',
    '@media (max-width: 575.98px) {',
    '  .vscl-hw { padding: 15px; border-radius: 14px; }',
    '  .vscl-hw::after { right: 10px; bottom: -24px; font-size: 90px; }',
    '  .vscl-hw-title { font-size: 20px; }',
    '  .vscl-hw-sub { max-width: 100%; }',
    '  .vscl-hw-stats { gap: 14px 22px; }',
    '  .vscl-hw-stat-value { font-size: 18px; }',
    '  .vscl-hw-stat-value.is-time, .vscl-hw-stat-value.is-score { font-size: 22px; }',
    '}'
  ].join('\n');

  var settings = { enabled: true, features: { homeMatchWidget: true } };
  var active = true;
  var loading = false;
  var pending = false;

  function normalizeSettings(raw) {
    var source = raw && typeof raw === 'object' ? raw : {};
    var features = source.features && typeof source.features === 'object' ? source.features : {};
    return {
      enabled: source.enabled !== false,
      features: {
        homeMatchWidget: features.homeMatchWidget !== false
      }
    };
  }

  function isActive() {
    return settings.enabled && settings.features.homeMatchWidget;
  }

  function clean(value) {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  }

  function compactName(value) {
    return clean(value)
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[^a-zа-я0-9]+/gi, '');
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

  function isHomePage() {
    return location.pathname === '/';
  }

  function readLocalSettings() {
    try {
      var raw = window.localStorage.getItem(SETTINGS_KEY);
      return raw ? normalizeSettings(JSON.parse(raw)) : normalizeSettings(null);
    } catch (error) {
      return normalizeSettings(null);
    }
  }

  function findNewsHeading() {
    var headings = document.querySelectorAll('.row .col-8 h2');
    for (var i = 0; i < headings.length; i++) {
      if (/^новости$/i.test(clean(headings[i].textContent))) return headings[i];
    }
    return null;
  }

  function playerFromLink(link) {
    if (!link) return null;
    var href = link.getAttribute('href') || '';
    var match = href.match(/\/player\/(\d+)\/([^/?#]+)/);
    if (!match) return null;
    return { id: match[1], href: href };
  }

  function detectHeaderPlayer() {
    var header = document.querySelector('header') || document.querySelector('.navbar.fixed-top');
    if (!header) return null;
    var links = header.querySelectorAll('a[href*="/player/"]');
    for (var i = 0; i < links.length; i++) {
      var player = playerFromLink(links[i]);
      if (player) return player;
    }
    return null;
  }

  function isLoggedIn() {
    var header = document.querySelector('header') || document;
    return !!header.querySelector(
      'a[href*="/user/logout"], form[action*="/user/logout"], a[href*="/user/settings"]'
    );
  }

  function findPlayerInDocument(doc) {
    var links = doc.querySelectorAll('a[href*="/player/"]');
    for (var i = 0; i < links.length; i++) {
      var player = playerFromLink(links[i]);
      if (player) return player;
    }
    return null;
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

  function hasTeamNames(teams) {
    if (!Array.isArray(teams) || !teams.length) return false;
    for (var i = 0; i < teams.length; i++) {
      if (!teams[i] || !Array.isArray(teams[i].names) || !teams[i].names.length) return false;
    }
    return true;
  }

  function readTeamsCache(playerId) {
    try {
      var raw = localStorage.getItem(HOME_TEAMS_CACHE_PREFIX + playerId);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.teams) || Date.now() - data.ts > CACHE_TTL) return null;
      if (!hasTeamNames(data.teams)) return null;
      return data.teams;
    } catch (error) {
      return null;
    }
  }

  function writeTeamsCache(playerId, teams) {
    try {
      localStorage.setItem(HOME_TEAMS_CACHE_PREFIX + playerId, JSON.stringify({
        teams: teams,
        ts: Date.now()
      }));
    } catch (error) {
      // ignore
    }
  }

  function readBracketTeamsCache(playerId) {
    try {
      var raw = localStorage.getItem(TEAMS_CACHE_PREFIX + playerId);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.teams) || Date.now() - data.ts > CACHE_TTL) return null;
      return data.teams.map(function (team) {
        return {
          href: team.href,
          names: Array.isArray(team.names) ? team.names.slice() : []
        };
      }).filter(function (team) {
        return !!team.href;
      });
    } catch (error) {
      return null;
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
        var name = clean(link.textContent);
        teams.push({ href: href, names: name ? [name] : [] });
      }
      return teams;
    });
  }

  function fetchTeamAliases(team) {
    return fetchText(team.href).then(function (html) {
      var names = (team.names || []).slice();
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
      return team.names && team.names.length ? { href: team.href, names: team.names.slice() } : null;
    });
  }

  function loadTeams(player) {
    var cached = readTeamsCache(player.id);
    if (cached) return Promise.resolve(cached);
    var bracketCached = readBracketTeamsCache(player.id);
    if (bracketCached && bracketCached.length && hasTeamNames(bracketCached)) {
      writeTeamsCache(player.id, bracketCached);
      return Promise.resolve(bracketCached);
    }
    return collectCurrentTeams(player).then(function (teams) {
      return Promise.all(teams.filter(function (team) {
        return !!team.href;
      }).map(fetchTeamAliases));
    }).then(function (teams) {
      var result = teams.filter(Boolean);
      writeTeamsCache(player.id, result);
      return result;
    });
  }

  function disciplineShort(name) {
    var lower = clean(name).toLowerCase();
    if (lower.indexOf('counter strike') !== -1 || lower === 'cs2' || lower === 'cs 2') return 'CS2';
    if (lower.indexOf('dota') !== -1) return 'Dota 2';
    return clean(name) || 'Матч';
  }

  function isFinishedStatus(status) {
    return /заверш|отмен|отменён|прош[её]л|архив|техническ|неявк|дисквалиф|не состоял/i.test(status);
  }

  function isLiveStatus(status) {
    return /ид[её]т|live|в эфире|в игре|начал|текущ/i.test(status);
  }

  function parseMatchPage(html, href) {
    if (!html) return null;
    var doc = parseDocument(html);
    var statusEl = doc.querySelector('#match-status');
    var status = clean(statusEl ? statusEl.textContent : '');
    if (isFinishedStatus(status)) return null;

    var live = isLiveStatus(status);
    var info = doc.querySelector('.match-important-info');
    var teamEls = doc.querySelectorAll('.match-important-info .match-opponent-container');
    var teams = [];
    var teamHrefs = [];
    for (var i = 0; i < teamEls.length && i < 2; i++) {
      var link = teamEls[i].querySelector('p.name a, .name a');
      var nameBlock = teamEls[i].querySelector('p.name, .name');
      var name = clean(link ? link.textContent : '');
      var opponentHref = link ? (link.getAttribute('href') || '') : '';
      if (opponentHref.indexOf('/team/') !== -1 && teamHrefs.indexOf(opponentHref) === -1) {
        teamHrefs.push(opponentHref);
      }
      if (!name && nameBlock) {
        var clone = nameBlock.cloneNode(true);
        var full = clone.querySelector('h6');
        if (full) full.parentNode.removeChild(full);
        name = clean(clone.textContent);
      }
      teams.push(name);
    }
    if (teams.length < 2) {
      var titleMatch = clean(doc.title).match(/^Матч\s+(.+?)\s+vs\s+(.+)$/i);
      if (titleMatch) teams = [clean(titleMatch[1]), clean(titleMatch[2])];
    }
    if (teams.length < 2) return null;

    var scoreEls = info ? info.querySelectorAll('.score h1') : [];
    var score = scoreEls.length >= 2
      ? clean(scoreEls[0].textContent) + ' : ' + clean(scoreEls[1].textContent)
      : '';
    var bestOfEl = info ? info.querySelector('.best-of') : null;
    var bestOf = clean(bestOfEl ? bestOfEl.textContent : '');
    if (live && /best\s*of\s*1|bo1/i.test(bestOf)) {
      var mapScores = doc.querySelectorAll('.card.maps .card-text');
      for (var m = 0; m < mapScores.length; m++) {
        var mapScore = clean(mapScores[m].textContent);
        if (/^\d+\s*:\s*\d+$/.test(mapScore)) {
          score = mapScore;
          break;
        }
      }
    }
    var cardBody = info ? info.closest('.card-body') : null;
    var timeEl = cardBody ? cardBody.querySelector('.card-title') : null;
    var time = clean(timeEl ? timeEl.textContent : '');

    var date = '';
    var subtitle = cardBody ? cardBody.querySelector('.card-subtitle') : null;
    if (subtitle) {
      var subtitleClone = subtitle.cloneNode(true);
      var unusedNodes = subtitleClone.querySelectorAll('#match-status, button, a.btn, .btn, form, .dropdown-menu, .match-join-group, .vscl-match-join-group, a[href*="/join"]');
      for (var u = 0; u < unusedNodes.length; u++) {
        if (unusedNodes[u].parentNode) unusedNodes[u].parentNode.removeChild(unusedNodes[u]);
      }
      date = clean(subtitleClone.textContent)
        .replace(/Присоединиться/gi, '')
        .replace(/\s*г\.?\s*$/i, '');
    }

    var disciplineEl = doc.querySelector('.discipline');
    var eventEl = doc.querySelector('.jumbotron .name h1 a, .jumbotron .name h1, .name h1 a, .name h1');
    var discipline = clean(disciplineEl ? disciplineEl.textContent : '');
    var event = clean(eventEl ? eventEl.textContent : '');

    return {
      href: href,
      state: live ? 'live' : 'pending',
      status: status,
      teams: teams,
      teamHrefs: teamHrefs,
      score: score,
      bestOf: bestOf,
      time: time,
      date: date,
      discipline: discipline,
      event: event
    };
  }

  function collectTeamMatchLinks(teams) {
    return Promise.all(teams.map(function (team) {
      var pageHref = team.href.replace(/\/$/, '') + '/matches';
      return fetchText(pageHref).then(function (html) {
        if (!html) return [];
        var doc = parseDocument(html);
        var links = doc.querySelectorAll('a.match-item[href*="/matches/"]');
        var result = [];
        for (var i = 0; i < links.length && result.length < 2; i++) {
          var href = links[i].getAttribute('href') || '';
          if (href && result.indexOf(href) === -1) result.push(href);
        }
        return result;
      }).catch(function () {
        return [];
      });
    })).then(function (groups) {
      var seen = {};
      var result = [];
      for (var i = 0; i < groups.length; i++) {
        for (var j = 0; j < groups[i].length; j++) {
          var href = groups[i][j];
          if (!href || seen[href]) continue;
          seen[href] = true;
          result.push(href);
        }
      }
      return result.slice(0, 4);
    });
  }

  function collectLiveMatches(teams) {
    var nameKeys = {};
    var teamHrefs = {};
    for (var i = 0; i < teams.length; i++) {
      var team = teams[i] || {};
      if (team.href) teamHrefs[team.href.replace(/\/$/, '')] = true;
      var names = team.names || [];
      for (var j = 0; j < names.length; j++) {
        var key = compactName(names[j]);
        if (key) nameKeys[key] = true;
      }
    }
    if (!Object.keys(nameKeys).length) return Promise.resolve([]);
    return fetchText('/matches/list/actual').then(function (html) {
      if (!html) return [];
      var doc = parseDocument(html);
      var rows = doc.querySelectorAll('a.list-group-item[href*="/matches/"]');
      var candidates = [];
      var seen = {};
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r];
        if (!/\bLIVE\b/i.test(clean(row.textContent))) continue;
        var rowNames = row.querySelectorAll('.mw-0.font-weight-bold > .text-truncate');
        var matched = false;
        for (var n = 0; n < rowNames.length; n++) {
          var nameKey = compactName(rowNames[n].textContent);
          if (nameKey && nameKeys[nameKey]) {
            matched = true;
            break;
          }
        }
        if (!matched) continue;
        var href = row.getAttribute('href') || '';
        if (!href || seen[href]) continue;
        seen[href] = true;
        candidates.push(href);
      }
      return Promise.all(candidates.map(function (href) {
        return fetchText(href).then(function (html) {
          return parseMatchPage(html, href);
        }).catch(function () {
          return null;
        });
      }));
    }).then(function (matches) {
      var result = [];
      for (var i = 0; i < matches.length; i++) {
        var match = matches[i];
        if (!match || match.state !== 'live') continue;
        var hrefs = match.teamHrefs || [];
        var verified = !hrefs.length;
        for (var j = 0; j < hrefs.length; j++) {
          if (teamHrefs[hrefs[j].replace(/\/$/, '')]) {
            verified = true;
            break;
          }
        }
        if (verified) result.push(match);
      }
      return result;
    }).catch(function () {
      return [];
    });
  }

  function loadCurrentMatch(player, teams) {
    return Promise.all([
      collectTeamMatchLinks(teams).catch(function () { return []; }),
      collectLiveMatches(teams).catch(function () { return []; })
    ]).then(function (results) {
      var links = results[0] || [];
      var liveMatches = results[1] || [];
      var upcomingPromise = links.length ? Promise.all(links.map(function (href) {
        return fetchText(href).then(function (html) {
          return parseMatchPage(html, href);
        }).catch(function () {
          return null;
        });
      })) : Promise.resolve([]);
      return upcomingPromise.then(function (matches) {
        var allMatches = liveMatches.concat(matches);
        var live = null;
        var pendingMatch = null;
        for (var i = 0; i < allMatches.length; i++) {
          var match = allMatches[i];
          if (!match) continue;
          if (match.state === 'live' && !live) live = match;
          if (match.state === 'pending' && !pendingMatch) pendingMatch = match;
        }
        return live || pendingMatch;
      });
    });
  }

  function readMatchCache(playerId) {
    try {
      var raw = localStorage.getItem(MATCH_CACHE_PREFIX + playerId);
      if (!raw) return undefined;
      var data = JSON.parse(raw);
      if (!data || typeof data.ts !== 'number') return undefined;
      var ttl = typeof data.ttl === 'number' ? data.ttl : 180000;
      if (Date.now() - data.ts > ttl) return undefined;
      return data.match || null;
    } catch (error) {
      return undefined;
    }
  }

  function writeMatchCache(playerId, match) {
    try {
      var ttl = match && match.state === 'live' ? 60000 : (match ? 180000 : 60000);
      localStorage.setItem(MATCH_CACHE_PREFIX + playerId, JSON.stringify({
        ts: Date.now(),
        ttl: ttl,
        match: match
      }));
    } catch (error) {
      // ignore
    }
  }

  function statHtml(label, value, cls) {
    return '<div class="vscl-hw-stat"><span class="vscl-hw-stat-label">' + escapeHtml(label) + '</span>' +
      '<span class="vscl-hw-stat-value' + (cls ? ' ' + cls : '') + '">' + escapeHtml(value || '—') + '</span></div>';
  }

  function buildWidget(match) {
    var live = match.state === 'live';
    var teams = match.teams || [];
    var title = teams.length >= 2 ? teams[0] + ' — ' + teams[1] : 'Матч';
    var subtitle = match.event || match.discipline || 'Текущий матч вашей команды на VSCL.RU';
    var statusText = live ? 'LIVE' : 'ПРЕДСТОИТ';

    var html = '<a class="vscl-hw" id="' + WIDGET_ID + '" href="' + escapeHtml(match.href) + '">';
    html += '<div class="vscl-hw-inner">';
    html += '<div class="vscl-hw-top">';
    html += '<span class="vscl-hw-chip ' + (live ? 'is-live' : 'is-pending') + '">' +
      (live ? '<i class="vscl-hw-dot" aria-hidden="true"></i>' : '') + statusText + '</span>';
    html += '<span class="vscl-hw-chip">' + escapeHtml(disciplineShort(match.discipline)) + '</span>';
    html += '<span class="vscl-hw-chip">ВАШ МАТЧ</span>';
    html += '</div>';
    html += '<div class="vscl-hw-title">' + escapeHtml(title) + '</div>';
    html += '<div class="vscl-hw-sub">' + escapeHtml(subtitle) + '</div>';
    html += '<div class="vscl-hw-stats">';
    if (live) {
      html += statHtml('СЧЁТ', match.score || '—', 'is-score');
    } else {
      html += statHtml('ВРЕМЯ', match.time || '—', 'is-time');
    }
    html += statHtml('ДАТА', match.date || '—', 'is-date');
    html += statHtml('ФОРМАТ', match.bestOf || '—', 'is-date');
    html += '</div>';
    html += '</div></a>';
    return html;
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

  function removeStyle() {
    var style = document.getElementById(STYLE_ID);
    if (style && style.parentNode) style.parentNode.removeChild(style);
  }

  function removeWidget() {
    var wrap = document.getElementById(WRAP_ID);
    if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
    var widget = document.getElementById(WIDGET_ID);
    if (widget && widget.parentNode) widget.parentNode.removeChild(widget);
  }

  function render(match) {
    if (!active || !isHomePage()) {
      removeWidget();
      return;
    }
    var heading = findNewsHeading();
    if (!heading || !heading.parentNode) {
      removeWidget();
      return;
    }
    if (!match) {
      removeWidget();
      return;
    }
    mountStyle();
    var holder = document.createElement('div');
    holder.innerHTML = '<div class="vscl-hw-wrap" id="' + WRAP_ID + '">' +
      '<h2 class="vscl-hw-heading">Мой матч</h2>' +
      buildWidget(match) +
      '</div>';
    var wrap = holder.firstElementChild;
    if (!wrap) return;
    removeWidget();
    heading.parentNode.insertBefore(wrap, heading);
  }

  function refresh() {
    if (!active) {
      removeWidget();
      removeStyle();
      return;
    }
    if (!isHomePage()) return;
    if (loading) {
      pending = true;
      return;
    }

    loading = true;
    resolvePlayer().then(function (player) {
      if (!player || !active || !isHomePage()) {
        removeWidget();
        return null;
      }
      var cachedMatch = readMatchCache(player.id);
      if (cachedMatch !== undefined && cachedMatch) {
        render(cachedMatch);
      } else if (cachedMatch === null) {
        render(null);
      }
      return loadTeams(player).then(function (teams) {
        return loadCurrentMatch(player, teams).then(function (match) {
          if (!active || !isHomePage()) return;
          if (match && match.state === 'live') {
            writeMatchCache(player.id, match);
            render(match);
            return;
          }
          if (cachedMatch === undefined || !cachedMatch || cachedMatch.state === 'pending') {
            writeMatchCache(player.id, match);
            render(match);
          }
        });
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
  }

  function applySettings(next) {
    settings = normalizeSettings(next);
    active = isActive();
    refresh();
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
