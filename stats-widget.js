// VSCL-Enhancer: compact MVP widget above the map scoreboards
(function () {
  'use strict';

  var SETTINGS_KEY = 'vsclEnhancerSettings';
  var BLOCK_ID = 'vscl-stats-widget';
  var STYLE_ID = 'vscl-stats-widget-style';
  var MESSAGE_SET = 'vscl:set-settings';

  var css = [
    '.vscl-sg {',
    '  --sg-bg: #0b0d12;',
    '  --sg-card: #151922;',
    '  --sg-line: rgba(255, 255, 255, .07);',
    '  --sg-text: #f0f4fb;',
    '  --sg-soft: #b8c1d4;',
    '  --sg-muted: #7b8499;',
    '  --sg-accent: #5b95ff;',
    '  --sg-accent-2: #3a6df0;',
    '  --sg-gold: #ffd166;',
    '  --sg-good: #37d39b;',
    '  --sg-bad: #ff5d6c;',
    '  margin: 0 0 16px;',
    '  padding: 14px 16px 16px;',
    '  color: var(--sg-text);',
    '  background:',
    '    radial-gradient(120% 74% at 50% -20%, rgba(80, 140, 255, .17), transparent 62%),',
    '    linear-gradient(180deg, #141923 0%, #0d1016 100%);',
    '  border: 1px solid rgba(255, 255, 255, .08);',
    '  border-radius: 14px;',
    '  box-shadow: 0 14px 34px rgba(13, 19, 33, .2), inset 0 1px 0 rgba(255, 255, 255, .05);',
    '  font-family: "Manrope", "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, sans-serif;',
    '  font-size: 13px;',
    '  font-weight: 500;',
    '  line-height: 1.4;',
    '  overflow: hidden;',
    '  -webkit-font-smoothing: antialiased;',
    '}',
    '.vscl-sg *, .vscl-sg *::before, .vscl-sg *::after { box-sizing: border-box; }',
    '.vscl-sg-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 11px; }',
    '.vscl-sg-title { display: flex; align-items: center; gap: 8px; min-width: 0; color: #fff; font-size: 13px; font-weight: 800; letter-spacing: -.02em; }',
    '.vscl-sg-mark { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; flex: 0 0 auto; border-radius: 7px; color: #fff; background: linear-gradient(135deg, var(--sg-accent-2), var(--sg-accent)); box-shadow: 0 6px 16px rgba(58, 109, 240, .32); font-size: 10px; font-weight: 800; }',
    '.vscl-sg-meta { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 6px; }',
    '.vscl-sg-pill { padding: 3px 7px; border: 1px solid rgba(91, 149, 255, .28); border-radius: 5px; color: #9fc0ff; background: rgba(91, 149, 255, .13); font-size: 9.5px; font-weight: 800; line-height: 1.2; letter-spacing: .04em; text-transform: uppercase; }',
    '.vscl-sg-layout { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(280px, 1fr); gap: 10px; align-items: stretch; }',
    '.vscl-sg-mvp { display: grid; grid-template-columns: 94px minmax(0, 1fr); gap: 14px; min-width: 0; padding: 13px 14px; border: 1px solid var(--sg-line); border-radius: 11px; background: linear-gradient(180deg, rgba(255, 255, 255, .045), rgba(255, 255, 255, .015)); }',
    '.vscl-sg-player { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0; text-align: center; }',
    '.vscl-sg-avatar-wrap { width: 78px; height: 78px; flex: 0 0 auto; padding: 3px; overflow: hidden; border: 1px solid rgba(255, 255, 255, .1); border-radius: 16px; background: #0b0d12; }',
    '.vscl-sg-avatar { display: block; width: 100%; height: 100%; border-radius: 12px; object-fit: cover; background: var(--sg-card); }',
    '.vscl-sg-name { max-width: 100%; overflow: hidden; color: #fff; font-size: 12.5px; font-weight: 800; line-height: 1.2; text-overflow: ellipsis; white-space: nowrap; }',
    '.vscl-sg-team { display: flex; align-items: center; gap: 5px; max-width: 100%; color: var(--sg-muted); font-size: 10px; font-weight: 600; line-height: 1.2; }',
    '.vscl-sg-team img { width: 15px; height: 15px; flex: 0 0 auto; border-radius: 4px; object-fit: cover; }',
    '.vscl-sg-team span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.vscl-sg-mvp-body { min-width: 0; }',
    '.vscl-sg-mvp-top { display: flex; align-items: flex-start; gap: 18px; margin-bottom: 12px; }',
    '.vscl-sg-rating, .vscl-sg-impact { display: flex; flex-direction: column; gap: 2px; min-width: 0; }',
    '.vscl-sg-rating-val { color: var(--sg-good); font-size: 25px; font-weight: 800; line-height: 1; letter-spacing: -.03em; }',
    '.vscl-sg-impact-val { color: #fff; font-size: 17px; font-weight: 800; line-height: 1.15; }',
    '.vscl-sg-impact-val.is-neg { color: var(--sg-bad); }',
    '.vscl-sg-label { color: #8d98b3; font-size: 9.5px; font-weight: 700; line-height: 1.25; }',
    '.vscl-sg-mvp-badge { margin-left: auto; flex: 0 0 auto; color: var(--sg-gold); font-size: 12px; font-weight: 800; line-height: 1.2; white-space: nowrap; }',
    '.vscl-sg-metrics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 16px; }',
    '.vscl-sg-metric { min-width: 0; }',
    '.vscl-sg-metric-val { display: block; color: #fff; font-size: 15px; font-weight: 800; line-height: 1.2; letter-spacing: -.01em; }',
    '.vscl-sg-metric-val.is-good { color: var(--sg-good); }',
    '.vscl-sg-metric-val.is-bad { color: var(--sg-bad); }',
    '.vscl-sg-metric-label { display: block; margin-top: 2px; color: #8d98b3; font-size: 9.5px; font-weight: 600; line-height: 1.3; }',
    '.vscl-sg-leaders { display: flex; flex-direction: column; gap: 7px; min-width: 0; }',
    '.vscl-sg-leader { display: flex; flex: 1; align-items: center; gap: 9px; min-width: 0; padding: 7px 10px; border: 1px solid var(--sg-line); border-radius: 9px; background: rgba(255, 255, 255, .035); }',
    '.vscl-sg-leader-avatar { display: block; width: 28px; height: 28px; flex: 0 0 auto; border: 1px solid rgba(255, 255, 255, .1); border-radius: 50%; object-fit: cover; background: var(--sg-card); }',
    '.vscl-sg-leader-copy { flex: 1; min-width: 0; }',
    '.vscl-sg-leader-name { overflow: hidden; color: #fff; font-size: 11px; font-weight: 800; line-height: 1.2; text-overflow: ellipsis; white-space: nowrap; }',
    '.vscl-sg-leader-caption { overflow: hidden; color: var(--sg-muted); font-size: 9.5px; font-weight: 600; line-height: 1.25; text-overflow: ellipsis; white-space: nowrap; }',
    '.vscl-sg-leader-val { flex: 0 0 auto; color: #fff; font-size: 15px; font-weight: 800; line-height: 1; text-align: right; letter-spacing: -.01em; }',
    '@media (max-width: 991.98px) {',
    '  .vscl-sg-layout { grid-template-columns: 1fr; }',
    '  .vscl-sg-leaders { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }',
    '}',
    '@media (max-width: 575.98px) {',
    '  .vscl-sg { padding: 12px; border-radius: 12px; }',
    '  .vscl-sg-head { align-items: flex-start; flex-direction: column; }',
    '  .vscl-sg-meta { justify-content: flex-start; }',
    '  .vscl-sg-mvp { grid-template-columns: 1fr; gap: 10px; }',
    '  .vscl-sg-player { flex-direction: row; text-align: left; }',
    '  .vscl-sg-avatar-wrap { width: 52px; height: 52px; border-radius: 11px; }',
    '  .vscl-sg-avatar { border-radius: 8px; }',
    '  .vscl-sg-leaders { grid-template-columns: 1fr; }',
    '}'
  ].join('\n');

  var settings = { enabled: true, features: { statsWidget: true } };
  var active = true;
  var scheduled = false;
  var retryTimer = 0;
  var lastSignature = '';
  var listenersBound = false;

  function normalizeSettings(raw) {
    var source = raw && typeof raw === 'object' ? raw : {};
    var features = source.features && typeof source.features === 'object' ? source.features : {};
    return {
      enabled: source.enabled !== false,
      features: {
        statsWidget: features.statsWidget !== false
      }
    };
  }

  function isActive() {
    return settings.enabled && settings.features.statsWidget;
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

  function parsePair(value) {
    var match = clean(value).match(/(\d+)\s*\(\s*(\d+)\s*\)/);
    if (!match) {
      return { first: parseIntStrict(value), second: 0 };
    }
    return { first: parseInt(match[1], 10), second: parseInt(match[2], 10) };
  }

  function formatNumber(value, digits) {
    if (value === null || value === undefined || !isFinite(value)) return '—';
    return Number(value).toFixed(digits).replace('.', ',').replace(/^-0(,0+)?$/, '0$1');
  }

  function formatSigned(value) {
    if (value === null || value === undefined || !isFinite(value)) return '—';
    var rounded = Math.round(value);
    return (rounded > 0 ? '+' : '') + rounded;
  }

  function formatPercent(value) {
    return value === null || value === undefined || !isFinite(value) ? '—' : formatNumber(value, 1) + '%';
  }

  function playerIdFromHref(href) {
    var match = String(href || '').match(/\/player\/(\d+)/);
    return match ? match[1] : '';
  }

  function isTargetPage() {
    return /\/matches\/\d+\/stats(?:\/\d+)?\/?$/.test(location.pathname) ||
      /\/matches\/\d+\/?$/.test(location.pathname);
  }

  function findAnchor() {
    if (!isTargetPage()) return null;
    var navs = document.querySelectorAll('nav.d-flex.justify-content-between.mb-3');
    for (var i = 0; i < navs.length; i++) {
      if (navs[i].querySelector('.nav-scoreboard')) return navs[i];
    }
    return null;
  }

  function collectAvatars() {
    var map = {};
    var links = document.querySelectorAll('.row .col-4 a[href*="/player/"], .match-lineup-container a[href*="/player/"]');
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      var id = playerIdFromHref(link.getAttribute('href'));
      if (!id) continue;
      var card = link.closest('.d-flex, li') || link.parentNode;
      var img = card ? card.querySelector('img') : null;
      var src = img ? (img.getAttribute('src') || '') : '';
      if (src) map[id] = src;
    }
    return map;
  }

  function getActivePane(anchor) {
    var node = anchor.nextElementSibling;
    while (node) {
      if (node.classList && node.classList.contains('tab-content')) {
        var panes = node.children;
        var i;
        for (i = 0; i < panes.length; i++) {
          if (panes[i].classList.contains('tab-pane') && panes[i].classList.contains('active')) return panes[i];
        }
        if (window.getComputedStyle) {
          for (i = 0; i < panes.length; i++) {
            if (panes[i].classList.contains('tab-pane') &&
              window.getComputedStyle(panes[i]).display !== 'none') return panes[i];
          }
        }
      }
      node = node.nextElementSibling;
    }
    return document.querySelector('.tab-content > .tab-pane.show.active') ||
      document.querySelector('.tab-content > .tab-pane.active');
  }

  function detectColumns(table) {
    var ths = table.querySelectorAll('thead th');
    var cols = {};
    for (var i = 0; i < ths.length; i++) {
      var text = clean(ths[i].textContent);
      var title = clean(ths[i].getAttribute('title') || '');
      if (cols.kills === undefined && (/^У\s*\(/i.test(text) || /^Убийств\s*\(/i.test(title))) cols.kills = i;
      else if (cols.assists === undefined && (/^П\s*\(/i.test(text) || /^Помощь/i.test(title))) cols.assists = i;
      else if (cols.deaths === undefined && (/^С$/i.test(text) || /^Смерти$/i.test(title))) cols.deaths = i;
      else if (cols.kd === undefined && (/^УР$/i.test(text) || /^Разница убийств/i.test(title))) cols.kd = i;
      else if (cols.adr === undefined && (/^СУР$/i.test(text) || /^Средний урон/i.test(title))) cols.adr = i;
      else if (cols.entry === undefined && (/^ПУР$/i.test(text) || /^Разница первых/i.test(title))) cols.entry = i;
      else if (cols.kast === undefined && (/^УПВР$/i.test(text) || /^Процент раундов/i.test(title))) cols.kast = i;
      else if (cols.rating === undefined && /Рейтинг/i.test(text)) cols.rating = i;
    }
    return cols;
  }

  function collectPlayers(anchor, avatars) {
    var pane = getActivePane(anchor);
    var scope = pane || anchor.parentNode;
    var tables = scope ? scope.querySelectorAll('table.table-scoreboard') : [];
    var players = [];
    var columnsChecked = false;

    for (var t = 0; t < tables.length; t++) {
      var table = tables[t];
      var cols = detectColumns(table);
      columnsChecked = true;
      if (cols.rating === undefined || cols.kills === undefined || cols.deaths === undefined ||
        cols.adr === undefined || cols.kast === undefined || cols.entry === undefined) {
        continue;
      }

      var teamLink = table.querySelector('thead a[href*="/team/"]');
      var teamImg = table.querySelector('thead img');
      var teamName = clean(teamLink ? teamLink.textContent : '');
      var teamLogo = teamImg ? (teamImg.getAttribute('src') || '') : '';

      var bodies = table.querySelectorAll('tbody');
      var body = null;
      for (var b = 0; b < bodies.length; b++) {
        if (!bodies[b].classList.contains('hide')) {
          body = bodies[b];
          break;
        }
      }
      if (!body && bodies.length) body = bodies[0];
      if (!body) continue;

      var rows = body.querySelectorAll('tr');
      for (var r = 0; r < rows.length; r++) {
        var cells = rows[r].querySelectorAll('td');
        if (cells.length <= cols.rating) continue;
        var playerLink = rows[r].querySelector('a[href*="/player/"]');
        if (!playerLink) continue;
        var id = playerIdFromHref(playerLink.getAttribute('href'));
        if (!id) continue;

        var rating = toNumber(cells[cols.rating].textContent);
        if (rating === null) continue;
        var kills = parsePair(cells[cols.kills].textContent);
        var assists = cols.assists !== undefined ? parsePair(cells[cols.assists].textContent) : { first: 0, second: 0 };
        var deaths = parseIntStrict(cells[cols.deaths].textContent);
        if (deaths === null) deaths = 0;
        var kd = cols.kd !== undefined ? parseIntStrict(cells[cols.kd].textContent) : null;
        var adr = toNumber(cells[cols.adr].textContent);
        var entry = toNumber(cells[cols.entry].textContent);
        var kast = toNumber(cells[cols.kast].textContent);

        players.push({
          id: id,
          name: clean(playerLink.textContent),
          teamName: teamName,
          teamLogo: teamLogo,
          avatar: avatars[id] || '',
          kills: kills.first || 0,
          headshots: kills.second || 0,
          assists: assists.first || 0,
          deaths: deaths,
          kd: kd,
          adr: adr,
          entry: entry,
          kast: kast,
          rating: rating,
          hsPercent: kills.first > 0 ? (kills.second / kills.first) * 100 : null
        });
      }
    }

    if (!columnsChecked || !players.length) return null;
    return { pane: pane, players: players };
  }

  function maxBy(players, getter) {
    var best = null;
    var bestValue = -Infinity;
    for (var i = 0; i < players.length; i++) {
      var value = getter(players[i]);
      if (value === null || value === undefined || !isFinite(value)) continue;
      if (best === null || value > bestValue) {
        best = players[i];
        bestValue = value;
      }
    }
    return best;
  }

  function imageFor(player, fallback) {
    return player.avatar || player.teamLogo || fallback;
  }

  function getLabels(anchor, pane) {
    var mapLabel = 'Все карты';
    if (pane && pane.id) {
      var tabLink = anchor.querySelector('a[data-toggle="tab"][href="#' + pane.id + '"]');
      if (tabLink) mapLabel = clean(tabLink.textContent) || mapLabel;
    }
    if (mapLabel === 'Все') mapLabel = 'Все карты';
    if (!mapLabel) {
      var activeCardTitle = document.querySelector('.card.maps.active .card-title');
      mapLabel = clean(activeCardTitle ? activeCardTitle.textContent : '') || 'Все карты';
    }
    if (mapLabel === 'Все') mapLabel = 'Все карты';

    var sideTab = anchor.querySelector('.nav-scoreboard a.nav-link.active');
    var sideLabel = clean(sideTab ? sideTab.textContent : '') || 'Все стороны';
    if (sideLabel === 'Все') sideLabel = 'Все стороны';
    return { map: mapLabel, side: sideLabel };
  }

  function collectData(anchor) {
    var avatars = collectAvatars();
    var collected = collectPlayers(anchor, avatars);
    if (!collected) return null;
    var players = collected.players;
    var pane = collected.pane;
    var labels = getLabels(anchor, pane);
    var signature = [
      pane ? pane.id : '',
      labels.map,
      labels.side,
      players.map(function (p) {
        return [p.id, p.kills, p.headshots, p.assists, p.deaths, p.kd, p.adr, p.entry, p.kast, p.rating].join(',');
      }).join(';')
    ].join('|');
    return {
      players: players,
      labels: labels,
      mvp: maxBy(players, function (p) { return p.rating; }),
      topKills: maxBy(players, function (p) { return p.kills; }),
      topDamage: maxBy(players, function (p) { return p.adr; }),
      topKast: maxBy(players, function (p) { return p.kast; }),
      topEntry: maxBy(players, function (p) { return p.entry; }),
      signature: signature
    };
  }

  function renderMetric(value, label, cls) {
    return '<div class="vscl-sg-metric"><span class="vscl-sg-metric-val' + (cls ? ' ' + cls : '') + '">' +
      escapeHtml(value) + '</span><span class="vscl-sg-metric-label">' + escapeHtml(label) + '</span></div>';
  }

  function renderLeader(player, caption, value) {
    if (!player) return '';
    var src = imageFor(player, '/img/default_team.png?v=2');
    return '<div class="vscl-sg-leader">' +
      '<img class="vscl-sg-leader-avatar" src="' + escapeHtml(src) + '" width="28" height="28" alt="">' +
      '<div class="vscl-sg-leader-copy">' +
      '<div class="vscl-sg-leader-name">' + escapeHtml(player.name) + '</div>' +
      '<div class="vscl-sg-leader-caption">' + escapeHtml(caption) + '</div>' +
      '</div>' +
      '<div class="vscl-sg-leader-val">' + escapeHtml(value) + '</div>' +
      '</div>';
  }

  function buildMarkup(data) {
    var mvp = data.mvp;
    var avatar = imageFor(mvp, '/img/default_team.png?v=2');
    var impactClass = mvp.kd !== null && mvp.kd < 0 ? ' is-neg' : '';

    var html = '<div class="vscl-sg" id="' + BLOCK_ID + '">';
    html += '<div class="vscl-sg-head">' +
      '<div class="vscl-sg-title"><span class="vscl-sg-mark" aria-hidden="true">S</span><span>ИТОГИ</span></div>' +
      '<div class="vscl-sg-meta">' +
      '<span class="vscl-sg-pill">' + escapeHtml(data.labels.map) + '</span>' +
      '<span class="vscl-sg-pill">' + escapeHtml(data.labels.side) + '</span>' +
      '</div></div>';

    html += '<div class="vscl-sg-layout">';

    html += '<div class="vscl-sg-mvp">';
    html += '<div class="vscl-sg-player">';
    html += '<div class="vscl-sg-avatar-wrap"><img class="vscl-sg-avatar" src="' + escapeHtml(avatar) + '" width="72" height="72" alt=""></div>';
    html += '<div class="vscl-sg-name">' + escapeHtml(mvp.name) + '</div>';
    if (mvp.teamName) {
      html += '<div class="vscl-sg-team">' +
        (mvp.teamLogo ? '<img src="' + escapeHtml(mvp.teamLogo) + '" width="15" height="15" alt="">' : '') +
        '<span>' + escapeHtml(mvp.teamName) + '</span></div>';
    }
    html += '</div>';

    html += '<div class="vscl-sg-mvp-body">';
    html += '<div class="vscl-sg-mvp-top">';
    html += '<div class="vscl-sg-rating"><span class="vscl-sg-rating-val">' + formatNumber(mvp.rating, 2) + '</span>' +
      '<span class="vscl-sg-label">Рейтинг VSCL</span></div>';
    html += '<div class="vscl-sg-impact"><span class="vscl-sg-impact-val' + impactClass + '">' +
      escapeHtml(formatSigned(mvp.kd)) + '</span><span class="vscl-sg-label">УР · разница У/С</span></div>';
    html += '<div class="vscl-sg-mvp-badge">★ MVP</div>';
    html += '</div>';

    html += '<div class="vscl-sg-metrics">';
    html += renderMetric(formatNumber(mvp.adr, 1), 'СУР · средний урон', '');
    html += renderMetric(mvp.kills + ' / ' + mvp.deaths + ' / ' + mvp.assists, 'У/С/П', '');
    html += renderMetric(formatPercent(mvp.hsPercent), 'Убийств в голову', '');
    html += renderMetric(formatPercent(mvp.kast), 'УПВР · KAST', '');
    html += '</div>';
    html += '</div>';
    html += '</div>';

    html += '<div class="vscl-sg-leaders">';
    html += renderLeader(data.topKills, 'Больше всего убийств', data.topKills ? String(data.topKills.kills) : '—');
    html += renderLeader(data.topDamage, 'Наибольший урон', data.topDamage ? formatNumber(data.topDamage.adr, 1) : '—');
    html += renderLeader(data.topKast, 'Лучший KAST', data.topKast ? formatPercent(data.topKast.kast) : '—');
    html += renderLeader(data.topEntry, 'Разница первых убийств', data.topEntry ? formatSigned(data.topEntry.entry) : '—');
    html += '</div>';

    html += '</div>';
    html += '</div>';
    return html;
  }

  function removeBlock() {
    var existing = document.getElementById(BLOCK_ID);
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    lastSignature = '';
  }

  function mountStyle() {
    var el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      el.textContent = css;
    }
    var parent = document.head || document.documentElement;
    if (parent && parent.lastElementChild !== el) parent.appendChild(el);
    return el;
  }

  function removeStyle() {
    var el = document.getElementById(STYLE_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function render() {
    if (!active || !isTargetPage()) {
      removeBlock();
      return;
    }
    var anchor = findAnchor();
    if (!anchor || !anchor.parentNode) {
      removeBlock();
      return;
    }
    var data = collectData(anchor);
    // Во время переключения вкладок таблица может быть временно недоступна.
    // Не убираем уже показанный виджет, пока не появится новая валидная порция данных.
    if (!data || !data.mvp) return;

    var existing = document.getElementById(BLOCK_ID);
    if (existing && existing.parentNode === anchor.parentNode &&
      existing.previousElementSibling === anchor && lastSignature === data.signature) {
      return;
    }

    var holder = document.createElement('div');
    holder.innerHTML = buildMarkup(data);
    var block = holder.firstElementChild;
    if (!block) return;
    mountStyle();
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    anchor.parentNode.insertBefore(block, anchor.nextSibling);
    lastSignature = data.signature;
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () {
      scheduled = false;
      render();
    }, 60);
  }

  function onDocumentClick(event) {
    if (!active || !isTargetPage()) return;
    var target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    if (!target.closest('.nav-scoreboard a[data-side], a[data-toggle="tab"]')) return;
    schedule();
    clearTimeout(retryTimer);
    retryTimer = setTimeout(function () {
      if (active && isTargetPage()) render();
    }, 350);
  }

  function applySettings(next) {
    settings = normalizeSettings(next);
    active = isActive();
    if (!active) {
      removeBlock();
      removeStyle();
      return;
    }
    if (isTargetPage()) bindOnce();
    schedule();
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

  function bindOnce() {
    if (listenersBound) return;
    listenersBound = true;
    document.addEventListener('click', onDocumentClick, { capture: true, passive: true });
  }

  settings = readLocalSettings();
  active = isActive();
  listenMessages();
  listenStorage();

  function start() {
    if (!active || !isTargetPage()) return;
    bindOnce();
    schedule();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      if (!active || !isTargetPage()) return;
      start();
      window.addEventListener('load', schedule, { once: true });
    }, { once: true });
  } else {
    if (active && isTargetPage()) {
      start();
      window.addEventListener('load', schedule, { once: true });
    }
  }
})();
