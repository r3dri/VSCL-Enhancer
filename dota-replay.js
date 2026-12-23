/* VSCL-Enhancer: Dota 2 2D replay viewer. Data comes from a pre-built pack
 * (real Valve .dem hero positions + OpenDota match metadata), bundled with the extension. */
(function () {
  'use strict';

  const W = 900;
  const MAP_RANGE = 8192;
  const HERO_CDN = 'https://cdn.cloudflare.steamstatic.com';
  const ITEM_CDN = `${HERO_CDN}/apps/dota2/images/dota_react/items/`;
  const ABILITY_CDN = `${HERO_CDN}/apps/dota2/images/dota_react/abilities/`;
  const ROSHAN_PITS = [{ name: 'Верхний Рошан', x: -3280, y: 2200 }, { name: 'Нижний Рошан', x: 2730, y: -2550 }];
  const VISION_DAY = 1800;
  const VISION_NIGHT = 800;
  const VISION_OBSERVER = 1600;
  const VISION_SENTRY = 1000;
  const VISION_BUILDING = 1900;
  const PLAYER_COLORS = ['#4ea5ff', '#4fd6b4', '#b18cff', '#ffd166', '#ff9f55', '#ff76ad', '#d4df6e', '#76d1ff', '#7be38b', '#c89f7b'];
  const TEAM_COLORS = ['#63dba0', '#ff786d'];
  const PLAYER_ROLE = ['Свет', 'Тьма'];

  const $ = (id) => document.getElementById(id);
  const els = {
    title: $('dr-title'), subtitle: $('dr-subtitle'), dotabuff: $('dr-dotabuff'), opendota: $('dr-opendota'),
    radiantName: $('dr-radiant-name'), direName: $('dr-dire-name'), radiantScore: $('dr-radiant-score'), direScore: $('dr-dire-score'),
    rosterRadiant: $('dr-roster-radiant'), rosterDire: $('dr-roster-dire'),
    wrap: $('dr-map-wrap'), canvas: $('dr-map'), tooltip: $('dr-tooltip'), clock: $('dr-clock'), advantage: $('dr-advantage'),
    fight: $('dr-fight'), overlay: $('dr-overlay'), overlayTitle: $('dr-overlay-title'), overlayText: $('dr-overlay-text'), overlayRetry: $('dr-overlay-retry'),
    progress: $('dr-progress'), progressBar: $('dr-progress-bar'), progressFill: $('dr-progress-fill'), progressInfo: $('dr-progress-info'), progressElapsed: $('dr-progress-elapsed'),
    controls: $('dr-controls'), play: $('dr-play'), playIcon: $('dr-play-icon'), back: $('dr-back'), forward: $('dr-forward'),
    seek: $('dr-seek'), marks: $('dr-marks'), time: $('dr-time'), speed: $('dr-speed'), feed: $('dr-feed'),
    zoomOut: $('dr-zoom-out'), zoomReset: $('dr-zoom-reset'), zoomIn: $('dr-zoom-in'), vision: $('dr-vision'),
    buildingsToggle: $('dr-buildings-toggle'), roshan: $('dr-roshan')
  };

  const state = {
    pack: null, duration: 0, time: 0, playing: false, speed: 1, raf: 0, lastTs: 0,
    mapReady: false, mapImage: null, heroImages: new Map(), heroHits: [], hovered: -1,
    feedItems: [], lastFeedCount: -1, lastFightKey: '', lastAdvantageKey: '', lastTooltipTime: -1, rosterStats: [],
    context: null, onDemand: false, matchId: '',
    progressTimer: 0, progressStart: 0, progressTitle: '',
    camera: { zoom: 1, x: 0, y: 0, follow: -1 }, vision: 'off', showBuildings: true,
    buildingHits: [], hoveredBuilding: -1, visionCanvas: null, lastRoshanKey: '', lastVisionKey: ''
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function formatTime(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }
  function fmtK(v) {
    if (!Number.isFinite(v) || v === 0) return '0';
    return v > 0 ? `+${(v / 1000).toFixed(1)}k` : `−${(Math.abs(v) / 1000).toFixed(1)}k`;
  }
  function canvasXY(worldX, worldY) {
    return [(worldX + MAP_RANGE) / (MAP_RANGE * 2) * W, (MAP_RANGE - worldY) / (MAP_RANGE * 2) * W];
  }
  function hexToRgba(hex, alpha) {
    const v = hex.replace('#', '');
    const n = parseInt(v.length === 3 ? v.split('').map((c) => c + c).join('') : v, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
  }
  function upperFirst(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function compactNumber(value) {
    if (!Number.isFinite(value)) return '—';
    if (Math.abs(value) >= 1000) return `${(value / 1000).toFixed(value >= 100000 ? 0 : 1)}K`;
    return String(Math.round(value));
  }
  function titleFromKey(key) {
    return String(key || '')
      .replace(/^item_/, '')
      .replace(/^cdota_ability_/, '')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }
  function itemIconUrl(key) { return `${ITEM_CDN}${String(key || '').replace(/^item_/, '')}.png`; }
  function abilityIconUrl(key) { return `${ABILITY_CDN}${String(key || '')}.png`; }
  function snapshotAt(events, t) {
    if (!Array.isArray(events) || !events.length) return null;
    let lo = 0, hi = events.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (events[mid].t <= t + 0.001) lo = mid + 1; else hi = mid;
    }
    return lo ? events[lo - 1] : null;
  }
  function inventoryAt(i, t) {
    const tr = state.pack.tracks[i];
    const snap = snapshotAt(tr && tr.items, t);
    return snap && Array.isArray(snap.items) ? snap.items : [];
  }
  function abilitiesAt(i, t) {
    const tr = state.pack.tracks[i];
    const snap = snapshotAt(tr && tr.abilities, t);
    return snap && Array.isArray(snap.abilities) ? snap.abilities : [];
  }
  function sampleIndexAt(t) {
    const times = state.pack.times;
    let lo = 0, hi = times.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (times[mid] <= t) lo = mid; else hi = mid - 1;
    }
    return lo;
  }
  function buildingHpAt(b, t) {
    if (!b || !Array.isArray(b.hp) || !b.hp.length) return { hp: 0, mhp: 0, alive: false };
    const idx = Math.min(b.hp.length - 1, sampleIndexAt(t));
    return { hp: Math.max(0, b.hp[idx] || 0), mhp: Math.max(0, (b.mhp && b.mhp[idx]) || 0), alive: !!(b.alive && b.alive[idx]) || (b.hp[idx] > 0) };
  }
  function buildingMeta(b) {
    const name = String(b && b.name || '');
    const rest = name.replace(/^(?:npc_)?dota_(?:goodguys|badguys)_/, '');
    const team = b.team === 0 ? 'Силы света' : 'Тьма';
    let type = 'Строение';
    if (/^tower4/.test(rest)) type = 'Трон';
    else if (/^fort/.test(rest)) type = 'Древний';
    else if (/^tower1/.test(rest)) type = 'Башня 1';
    else if (/^tower2/.test(rest)) type = 'Башня 2';
    else if (/^tower3/.test(rest)) type = 'Башня 3';
    else if (/barracks|rax/.test(rest)) type = /range_rax/.test(rest) ? 'Дальние бараки' : 'Ближние бараки';
    let lane = '';
    if (/_top$/.test(rest)) lane = ' · верх';
    else if (/_mid$/.test(rest)) lane = ' · центр';
    else if (/_bot$/.test(rest)) lane = ' · низ';
    return { type, lane, team, rest, label: `${type}${lane} · ${team}` };
  }
  function seriesValueAt(series, finalValue, t, duration) {
    if (!Array.isArray(series) || !series.length) return null;
    const lastIndex = series.length - 1;
    const lastValue = Number(series[lastIndex]);
    const minute = Math.max(0, t / 60);
    if (minute >= lastIndex) {
      if (!Number.isFinite(lastValue)) return null;
      if (Number.isFinite(finalValue) && duration > lastIndex * 60 && t > lastIndex * 60) {
        const fraction = clamp((t - lastIndex * 60) / (duration - lastIndex * 60), 0, 1);
        return lastValue + (finalValue - lastValue) * fraction;
      }
      return lastValue;
    }
    const lo = Math.floor(minute), hi = Math.min(lastIndex, lo + 1);
    const a = Number(series[lo]), b = Number(series[hi]);
    if (!Number.isFinite(a) && !Number.isFinite(b)) return null;
    if (!Number.isFinite(a)) return b;
    if (!Number.isFinite(b)) return a;
    return a + (b - a) * (minute - lo);
  }
  function eventCountAt(times, t) {
    if (!Array.isArray(times)) return null;
    let lo = 0, hi = times.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (Number(times[mid]) <= t + 0.001) lo = mid + 1; else hi = mid;
    }
    return lo;
  }
  // Current player stats for the replay clock (not the final post-game score).
  // K/D/A comes from timestamped combat logs; NET comes from the net-worth
  // series, and GPM/XPM are earned gold/XP divided by elapsed minutes.
  function playerStatsAt(p, t, duration) {
    const tl = p.timeline || {};
    const kills = eventCountAt(tl.kills, t);
    const deaths = eventCountAt(tl.deaths, t);
    const assists = eventCountAt(tl.assists, t);
    const hasNetSeries = Array.isArray(tl.netWorth) && tl.netWorth.length > 0;
    const hasGoldSeries = Array.isArray(tl.gold) && tl.gold.length > 0;
    const hasXpSeries = Array.isArray(tl.xp) && tl.xp.length > 0;
    const net = hasNetSeries ? seriesValueAt(tl.netWorth, Number(p.netWorth), t, duration) : null;
    const earnedGold = hasGoldSeries
      ? seriesValueAt(tl.gold, Number.isFinite(Number(tl.totalGold)) ? Number(tl.totalGold) : null, t, duration)
      : null;
    const earnedXp = hasXpSeries
      ? seriesValueAt(tl.xp, Number.isFinite(Number(tl.totalXp)) ? Number(tl.totalXp) : null, t, duration)
      : null;
    return {
      kills: kills === null ? Number(p.kills) || 0 : kills,
      deaths: deaths === null ? Number(p.deaths) || 0 : deaths,
      assists: assists === null ? Number(p.assists) || 0 : assists,
      netWorth: net === null ? Number(p.netWorth) || 0 : net,
      gpm: hasGoldSeries ? (t > 0.1 && earnedGold !== null ? Math.max(0, Math.round(earnedGold / (t / 60))) : 0) : Number(p.gpm) || 0,
      xpm: hasXpSeries ? (t > 0.1 && earnedXp !== null ? Math.max(0, Math.round(earnedXp / (t / 60))) : 0) : Number(p.xpm) || 0
    };
  }

  function setOverlay(title, text, isError) {
    stopProgressTimer();
    state.progressTitle = '';
    if (els.progress) els.progress.hidden = true;
    if (els.progressBar) els.progressBar.removeAttribute('aria-valuenow');
    els.overlay.classList.remove('is-hidden');
    els.overlay.classList.toggle('is-error', !!isError);
    els.overlayTitle.textContent = title;
    els.overlayText.textContent = text;
    if (els.overlayRetry) els.overlayRetry.hidden = !(isError && state.matchId);
  }
  function hideOverlay() {
    stopProgressTimer();
    els.overlay.classList.add('is-hidden');
  }
  function stopProgressTimer() {
    if (state.progressTimer) { clearInterval(state.progressTimer); state.progressTimer = 0; }
  }
  function updateProgress(title, text, ratio, info, step) {
    els.overlay.classList.remove('is-hidden', 'is-error');
    if (els.overlayRetry) els.overlayRetry.hidden = true;
    const totalSteps = 5;
    const heading = title || 'Загрузка реплея';
    if (state.progressTitle !== heading) {
      state.progressTitle = heading;
      state.progressStart = Date.now();
    }
    els.overlayTitle.textContent = heading;
    els.overlayText.textContent = `${step ? `Шаг ${step} из ${totalSteps} · ` : ''}${text || ''}`;
    if (!els.progress) return;
    els.progress.hidden = false;
    const hasRatio = typeof ratio === 'number' && Number.isFinite(ratio);
    els.progress.classList.toggle('is-indeterminate', !hasRatio);
    if (hasRatio) {
      const pct = Math.round(clamp(ratio, 0, 1) * 100);
      els.progressFill.style.width = `${pct}%`;
      els.progressBar.setAttribute('aria-valuenow', String(pct));
    } else {
      els.progressFill.style.width = '42%';
      els.progressBar.removeAttribute('aria-valuenow');
    }
    els.progressInfo.textContent = info || (hasRatio ? `${Math.round(clamp(ratio, 0, 1) * 100)}%` : 'Выполняется…');
    const paintElapsed = () => {
      const sec = Math.max(0, (Date.now() - state.progressStart) / 1000);
      els.progressElapsed.textContent = `${sec.toFixed(sec < 10 ? 1 : 0)} с`;
    };
    paintElapsed();
    if (!state.progressTimer) state.progressTimer = setInterval(paintElapsed, 150);
  }
  function updatePlayButton() {
    els.playIcon.textContent = state.playing ? '❚❚' : '▶';
    els.play.setAttribute('aria-label', state.playing ? 'Пауза' : 'Воспроизвести');
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function makeHeroVisual(player, size) {
    const wrap = document.createElement('span');
    wrap.className = 'dr-hero-visual';
    const fallback = document.createElement('span');
    fallback.className = 'dr-hero-fallback';
    fallback.style.width = fallback.style.height = `${size}px`;
    fallback.textContent = (player.heroName || player.heroShort || '?').slice(0, 1).toUpperCase();
    const img = document.createElement('img');
    img.width = size; img.height = size; img.alt = '';
    // Do not use loading="lazy" here: the image is temporarily hidden behind a fallback.
    // Lazy-loading inside display:none can defer the request indefinitely in Chromium.
    img.src = HERO_CDN + player.icon;
    img.onload = () => { fallback.hidden = true; img.hidden = false; };
    img.onerror = () => { img.hidden = true; fallback.hidden = false; };
    img.hidden = true;
    wrap.append(fallback, img);
    return wrap;
  }

  function renderRosters() {
    state.rosterStats = [];
    state.lastScoreText = '';
    for (const [container, start, end] of [[els.rosterRadiant, 0, 5], [els.rosterDire, 5, 10]]) {
      container.textContent = '';
      for (let i = start; i < end; i++) {
        const p = state.pack.players[i];
        const chip = document.createElement('div');
        chip.className = 'dr-hero-chip';
        chip.tabIndex = 0;
        chip.setAttribute('role', 'button');
        chip.setAttribute('aria-label', `${p.name}, ${p.heroName}. Следить за героем`);
        chip.title = `${p.name} — ${p.heroName}\nK/D/A ${p.kills}/${p.deaths}/${p.assists} · Net worth ${p.netWorth} · GPM ${p.gpm} / XPM ${p.xpm}\nКлик — следить за героем`;
        chip.addEventListener('click', () => toggleFollow(i));
        chip.addEventListener('keydown', (event) => {
          if (event.code === 'Enter' || event.code === 'Space') { event.preventDefault(); toggleFollow(i); }
        });
        const visual = makeHeroVisual(p, 42);
        visual.firstElementChild.classList.add('dr-hero-fallback');
        const copy = document.createElement('span');
        copy.className = 'dr-hero-copy';
        const name = document.createElement('span');
        name.className = 'dr-hero-name'; name.textContent = p.name;
        const kda = document.createElement('span');
        kda.className = 'dr-hero-kda'; kda.textContent = `${p.kills}/${p.deaths}/${p.assists}`;
        const stats = document.createElement('span');
        stats.className = 'dr-hero-stats';
        const statValues = {};
        for (const [label, value] of [
          ['NET', compactNumber(Number(p.netWorth))],
          ['GPM', compactNumber(Number(p.gpm))],
          ['XPM', compactNumber(Number(p.xpm))]
        ]) {
          const stat = document.createElement('span');
          stat.className = 'dr-hero-stat';
          const key = document.createElement('span');
          key.className = 'dr-hero-stat-key'; key.textContent = label;
          const val = document.createElement('b');
          val.className = 'dr-hero-stat-value'; val.textContent = value;
          stat.append(key, ' ', val);
          stats.append(stat);
          statValues[label] = val;
        }
        const loadout = document.createElement('span');
        loadout.className = 'dr-hero-loadout';
        const items = document.createElement('span');
        items.className = 'dr-loadout-items';
        const abilities = document.createElement('span');
        abilities.className = 'dr-loadout-abilities';
        loadout.append(items, abilities);
        copy.append(name, kda, stats, loadout);
        chip.append(visual, copy);
        container.append(chip);
        state.rosterStats[i] = {
          chip, kda, net: statValues.NET, gpm: statValues.GPM, xpm: statValues.XPM, last: '',
          loadout: { root: loadout, items: items, abilities: abilities, lastItems: '', lastAbilities: '' }
        };
      }
    }
  }

  function updateLiveStats(t) {
    if (!state.pack || !state.rosterStats.length) return;
    let radiantScore = 0, direScore = 0;
    for (let i = 0; i < 10; i++) {
      const p = state.pack.players[i], row = state.rosterStats[i];
      if (!p || !row) continue;
      const s = playerStatsAt(p, t, state.duration);
      if (p.team === 0) direScore += s.deaths; else radiantScore += s.deaths;
      const values = {
        kda: `${s.kills}/${s.deaths}/${s.assists}`,
        net: compactNumber(s.netWorth),
        gpm: compactNumber(s.gpm),
        xpm: compactNumber(s.xpm)
      };
      const key = `${values.kda}|${values.net}|${values.gpm}|${values.xpm}`;
      if (row.last === key) continue;
      row.last = key;
      row.kda.textContent = values.kda;
      row.net.textContent = values.net;
      row.gpm.textContent = values.gpm;
      row.xpm.textContent = values.xpm;
      row.chip.title = `${p.name} — ${p.heroName}\nK/D/A ${values.kda} · Net worth ${Math.round(s.netWorth)} · GPM ${s.gpm} / XPM ${s.xpm}`;
    }
    // The scoreboard score is the number of enemy heroes dead by this moment
    // (the same definition OpenDota uses for radiant_score / dire_score).
    const scoreKey = `${radiantScore}:${direScore}`;
    if (state.lastScoreText !== scoreKey) {
      state.lastScoreText = scoreKey;
      els.radiantScore.textContent = String(radiantScore);
      els.direScore.textContent = String(direScore);
      els.title.textContent = `${state.pack.radiantName} ${radiantScore} : ${direScore} ${state.pack.direName}`;
    }
  }

  function renderLoadoutRow(container, entries, kind) {
    container.textContent = '';
    if (!entries.length) { container.hidden = true; return; }
    container.hidden = false;
    for (const entry of entries) {
      const icon = document.createElement('span');
      icon.className = `dr-loadout-icon dr-loadout-${kind}`;
      icon.title = kind === 'items'
        ? `${titleFromKey(entry.key)}${entry.charges > 1 ? ` ×${entry.charges}` : ''}`
        : `${titleFromKey(entry.key)} · уровень ${entry.lvl}`;
      const img = document.createElement('img');
      img.alt = '';
      img.src = kind === 'items' ? itemIconUrl(entry.key) : abilityIconUrl(entry.key);
      img.onerror = () => { img.remove(); icon.textContent = (titleFromKey(entry.key)[0] || '?'); };
      icon.append(img);
      if (kind === 'items' && entry.charges > 1) {
        const count = document.createElement('b'); count.className = 'dr-loadout-count'; count.textContent = String(entry.charges); icon.append(count);
      }
      if (kind === 'abilities') {
        const level = document.createElement('b'); level.className = 'dr-loadout-level'; level.textContent = String(entry.lvl); icon.append(level);
      }
      container.append(icon);
    }
  }

  function updateLoadouts(t) {
    if (!state.pack || !state.rosterStats.length) return;
    for (let i = 0; i < 10; i++) {
      const row = state.rosterStats[i];
      if (!row || !row.loadout) continue;
      const inv = inventoryAt(i, t).filter((e) => e.slot <= 5 || e.slot === 15 || e.slot === 16);
      const abs = abilitiesAt(i, t);
      const itemSig = inv.map((e) => `${e.slot}:${e.key}:${e.charges || 0}`).join('|');
      const abilitySig = abs.map((e) => `${e.key}:${e.lvl}`).join('|');
      if (itemSig !== row.loadout.lastItems) {
        row.loadout.lastItems = itemSig;
        renderLoadoutRow(row.loadout.items, inv, 'items');
      }
      if (abilitySig !== row.loadout.lastAbilities) {
        row.loadout.lastAbilities = abilitySig;
        renderLoadoutRow(row.loadout.abilities, abs, 'abilities');
      }
    }
  }

  function buildMarks() {
    els.marks.textContent = '';
    const dur = state.duration || 1;
    const add = (t, cls, label) => {
      if (!Number.isFinite(t) || t < 0 || t > dur) return;
      const mark = document.createElement('button');
      mark.type = 'button';
      mark.className = `dr-mark ${cls || ''}`;
      mark.style.left = `${clamp(t / dur, 0, 1) * 100}%`;
      mark.dataset.time = String(t);
      mark.title = `${formatTime(t)}${label ? ` · ${label}` : ''}`;
      mark.setAttribute('aria-label', mark.title);
      els.marks.append(mark);
    };
    for (const k of state.pack.events.kills) add(k.t, 'dr-mark-kill', `${state.pack.players[k.a].name} убивает ${state.pack.players[k.b].name}`);
    for (const f of state.pack.events.fights) add(f.t, 'dr-mark-fight', `Тимфайт · ${f.deaths} смертей`);
    for (const o of state.pack.events.objectives) {
      if (o.kind === 'building') add(o.t, 'dr-mark-build', o.label);
      else if (o.kind === 'roshan') add(o.t, 'dr-mark-roshan', o.label);
      else if (o.kind === 'aegis') add(o.t, 'dr-mark-aegis', o.label);
    }
  }

  function buildFeedItems() {
    const items = [];
    for (const k of state.pack.events.kills) items.push({ t: k.t, type: 'kill', k });
    for (const o of state.pack.events.objectives) {
      if (o.kind === 'firstblood') continue;
      items.push({ t: o.t, type: 'objective', o });
    }
    for (const f of state.pack.events.fights) items.push({ t: f.t, type: 'fight', f });
    items.sort((a, b) => a.t - b.t);
    state.feedItems = items;
    state.lastFeedCount = -1;
  }
  function feedCountAt(t) {
    let lo = 0, hi = state.feedItems.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (state.feedItems[mid].t <= t + 0.001) lo = mid + 1; else hi = mid;
    }
    return lo;
  }
  function addFeedItem(item) {
    const row = document.createElement('div');
    row.className = `dr-feed-item ${item.type === 'kill' ? 'kill' : item.type === 'fight' ? 'fight' : 'build'}`;
    row.dataset.time = String(item.t);
    row.tabIndex = 0;
    row.setAttribute('role', 'button');
    row.title = `Перейти к ${formatTime(item.t)}`;
    const icon = document.createElement('span');
    icon.className = 'dr-feed-icon';
    icon.textContent = item.type === 'kill' ? '⚔' : item.type === 'fight' ? '✦' : '▣';
    const text = document.createElement('span');
    text.className = 'dr-feed-text';
    if (item.type === 'kill') {
      const p = state.pack.players;
      const a = document.createElement('strong'); a.textContent = p[item.k.a].name;
      const b = document.createElement('strong'); b.textContent = p[item.k.b].name;
      text.append(a, ' убивает ', b);
      text.title = `${p[item.k.a].heroName} → ${p[item.k.b].heroName}`;
    } else if (item.type === 'fight') {
      text.textContent = `Тимфайт · ${item.f.deaths} ${plural(item.f.deaths, 'смерть', 'смерти', 'смертей')}`;
    } else {
      text.textContent = item.o.label;
    }
    const time = document.createElement('span');
    time.className = 'dr-feed-time'; time.textContent = formatTime(item.t);
    row.append(icon, text, time);
    return row;
  }
  function plural(n, one, few, many) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }
  function renderFeed(t) {
    const count = feedCountAt(t);
    if (count === state.lastFeedCount) return;
    state.lastFeedCount = count;
    els.feed.textContent = '';
    if (count === 0) {
      const empty = document.createElement('p');
      empty.className = 'dr-feed-empty';
      empty.textContent = 'События появятся по мере прокрутки.';
      els.feed.append(empty);
      return;
    }
    const items = state.feedItems.slice(Math.max(0, count - 12), count).reverse();
    for (const item of items) els.feed.append(addFeedItem(item));
  }

  function loadHeroImages() {
    for (let i = 0; i < state.pack.players.length; i++) {
      const p = state.pack.players[i];
      const img = new Image();
      img.onload = () => { state.heroImages.set(i, img); drawCurrent(); };
      img.src = HERO_CDN + p.icon;
      state.heroImages.set(i, img);
    }
  }

  function samplePlayer(i, t) {
    const times = state.pack.times;
    let lo = 0, hi = times.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (times[mid] <= t) lo = mid; else hi = mid - 1;
    }
    const i0 = lo, i1 = Math.min(lo + 1, times.length - 1);
    const t0 = times[i0], t1 = times[i1];
    const tr = state.pack.tracks[i];
    const f = t1 > t0 ? clamp((t - t0) / (t1 - t0), 0, 1) : 0;
    const aAlive = !!tr.alive[i0], bAlive = !!tr.alive[i1];
    const nearest = f < 0.5 ? i0 : i1;
    const bothAlive = aAlive && bAlive;
    const dx = tr.x[i1] - tr.x[i0], dy = tr.y[i1] - tr.y[i0];
    // Teleports / blink daggers are usually larger jumps than any walking step.
    const smooth = bothAlive && Math.hypot(dx, dy) < 620;
    const mix = (a, b) => a + (b - a) * (smooth ? f : (f >= 0.5 ? 1 : 0));
    const alive = nearest === i0 ? aAlive : bAlive;
    return {
      x: mix(tr.x[i0], tr.x[i1]),
      y: mix(tr.y[i0], tr.y[i1]),
      hp: alive ? mix(tr.hp[i0], tr.hp[i1]) : 0,
      mhp: Math.max(1, tr.mhp[nearest] || tr.mhp[i0] || 1),
      mp: alive ? mix(tr.mp[i0], tr.mp[i1]) : 0,
      lvl: tr.lvl[nearest] || tr.lvl[i0] || 1,
      alive
    };
  }

  function drawBackground(ctx) {
    const grad = ctx.createLinearGradient(0, 0, W, W);
    grad.addColorStop(0, '#102339'); grad.addColorStop(0.5, '#0b1728'); grad.addColorStop(1, '#1b1727');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, W);
    if (state.mapReady && state.mapImage) {
      ctx.drawImage(state.mapImage, 0, 0, W, W);
      ctx.fillStyle = 'rgba(3, 10, 20, .12)';
      ctx.fillRect(0, 0, W, W);
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 1;
      for (let p = 0; p <= W; p += W / 6) {
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, W); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(W, p); ctx.stroke();
      }
    }
  }

  function drawPaths(ctx, t) {
    const step = 0.4;
    for (let i = 0; i < 10; i++) {
      const tr = state.pack.tracks[i];
      ctx.save();
      ctx.strokeStyle = hexToRgba(PLAYER_COLORS[i], 0.42);
      ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      let has = false;
      let prev = null;
      for (let s = 20; s >= 0; s--) {
        const ts = t - s * step;
        if (ts < state.pack.times[0]) continue;
        const sample = samplePlayer(i, ts);
        if (!sample.alive) { has = false; prev = null; continue; }
        // Do not draw a straight line through a blink, TP or respawn jump.
        if (has && prev && Math.hypot(sample.x - prev.x, sample.y - prev.y) > 420) {
          has = false;
        }
        const [x, y] = canvasXY(sample.x, sample.y);
        if (!has) { ctx.moveTo(x, y); has = true; } else ctx.lineTo(x, y);
        prev = sample;
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawWards(ctx, t) {
    for (const w of state.pack.events.wards) {
      if (t < w.t || t >= w.end) continue;
      const [x, y] = canvasXY(w.x, w.y);
      const color = w.kind === 'obs' ? '#69c2ff' : '#ffa64d';
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = 'rgba(6, 12, 22, .72)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      if (w.kind === 'obs') ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      else { ctx.moveTo(x, y - 3.5); ctx.lineTo(x + 3.5, y); ctx.lineTo(x, y + 3.5); ctx.lineTo(x - 3.5, y); ctx.closePath(); }
      ctx.fill();
      ctx.restore();
    }
  }

  function clampCamera() {
    const c = state.camera;
    c.zoom = clamp(c.zoom, 1, 4);
    c.x = clamp(c.x, W - W * c.zoom, 0);
    c.y = clamp(c.y, W - W * c.zoom, 0);
  }

  function applyCamera(ctx, t) {
    const c = state.camera;
    if (c.follow >= 0) {
      const s = samplePlayer(c.follow, t);
      const [wx, wy] = canvasXY(s.x, s.y);
      c.x = W / 2 - wx * c.zoom;
      c.y = W / 2 - wy * c.zoom;
    }
    clampCamera();
    ctx.translate(c.x, c.y);
    ctx.scale(c.zoom, c.zoom);
  }

  function updateCameraUI() {
    if (els.zoomReset) els.zoomReset.textContent = `${Math.round(state.camera.zoom * 100)}%`;
    if (els.vision) els.vision.textContent = state.vision === 'radiant' ? 'Обзор: Свет' : state.vision === 'dire' ? 'Обзор: Тьма' : 'Обзор: выкл';
    if (els.buildingsToggle) {
      els.buildingsToggle.setAttribute('aria-pressed', state.showBuildings ? 'true' : 'false');
      els.buildingsToggle.classList.toggle('is-active', state.showBuildings);
    }
    const followed = state.camera.follow >= 0 && state.rosterStats[state.camera.follow]
      ? state.rosterStats[state.camera.follow].chip : null;
    if (state.rosterStats) for (const row of state.rosterStats) {
      if (row && row.chip) row.chip.classList.toggle('is-followed', row.chip === followed);
    }
  }

  function toggleFollow(index) {
    if (!state.pack) return;
    state.camera.follow = state.camera.follow === index ? -1 : index;
    if (state.camera.follow >= 0) state.camera.zoom = Math.max(state.camera.zoom, 2.2);
    updateCameraUI();
    drawCurrent();
  }

  function zoomCamera(factor, px = W / 2, py = W / 2) {
    const c = state.camera;
    const nextZoom = clamp(c.zoom * factor, 1, 4);
    const mx = (px - c.x) / c.zoom;
    const my = (py - c.y) / c.zoom;
    c.zoom = nextZoom;
    c.x = px - mx * nextZoom;
    c.y = py - my * nextZoom;
    clampCamera();
    updateCameraUI();
    drawCurrent();
  }

  function resetCamera() {
    state.camera.zoom = 1; state.camera.x = 0; state.camera.y = 0; state.camera.follow = -1;
    updateCameraUI();
    drawCurrent();
  }

  function cycleVision() {
    state.vision = state.vision === 'off' ? 'radiant' : state.vision === 'radiant' ? 'dire' : 'off';
    updateCameraUI();
    drawCurrent();
  }

  function visionSources(team, t) {
    const sources = [];
    const worldScale = W / (MAP_RANGE * 2);
    const day = (t % 600) < 300;
    const heroRange = day ? VISION_DAY : VISION_NIGHT;
    for (let i = 0; i < 10; i++) {
      const p = state.pack.players[i];
      if (!p || p.team !== team) continue;
      const s = samplePlayer(i, t);
      if (!s.alive) continue;
      const [x, y] = canvasXY(s.x, s.y);
      sources.push({ x, y, r: heroRange * worldScale });
    }
    for (const w of state.pack.events.wards || []) {
      if (w.team !== team || t < w.t || t >= w.end) continue;
      const [x, y] = canvasXY(w.x, w.y);
      sources.push({ x, y, r: (w.kind === 'obs' ? VISION_OBSERVER : VISION_SENTRY) * worldScale });
    }
    for (const b of state.pack.buildings || []) {
      if (b.team !== team) continue;
      const st = buildingHpAt(b, t);
      if (!st.alive) continue;
      const [x, y] = canvasXY(b.x, b.y);
      sources.push({ x, y, r: VISION_BUILDING * worldScale });
    }
    return sources;
  }

  function pointInVision(sources, x, y) {
    for (const source of sources) {
      if (Math.hypot(x - source.x, y - source.y) <= source.r) return true;
    }
    return false;
  }

  function drawVision(ctx, t, team, sources) {
    if (team < 0 || !sources) return;
    if (!state.visionCanvas) {
      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = W;
      state.visionCanvas = canvas;
    }
    const vctx = state.visionCanvas.getContext('2d');
    vctx.setTransform(1, 0, 0, 1, 0, 0);
    vctx.clearRect(0, 0, W, W);
    vctx.globalCompositeOperation = 'source-over';
    vctx.fillStyle = 'rgba(3, 8, 17, .68)';
    vctx.fillRect(0, 0, W, W);
    vctx.globalCompositeOperation = 'destination-out';
    for (const source of sources) {
      const gradient = vctx.createRadialGradient(source.x, source.y, Math.max(0, source.r * 0.68), source.x, source.y, source.r);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 1)');
      gradient.addColorStop(0.75, 'rgba(0, 0, 0, .92)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      vctx.fillStyle = gradient;
      vctx.beginPath(); vctx.arc(source.x, source.y, source.r, 0, Math.PI * 2); vctx.fill();
    }
    vctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(state.visionCanvas, 0, 0, W, W);
  }

  function drawRoshanPits(ctx) {
    for (const pit of ROSHAN_PITS) {
      const [x, y] = canvasXY(pit.x, pit.y);
      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = 'rgba(10, 17, 29, .82)';
      ctx.strokeStyle = 'rgba(255, 166, 77, .75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffad55';
      ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 4); ctx.lineTo(x - 4, y); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  function drawBuildings(ctx, t) {
    state.buildingHits = [];
    if (!state.showBuildings) return;
    const buildings = state.pack.buildings || [];
    for (let index = 0; index < buildings.length; index++) {
      const b = buildings[index];
      const st = buildingHpAt(b, t);
      if (st.mhp <= 0 && !st.alive) continue;
      const meta = buildingMeta(b);
      const [x, y] = canvasXY(b.x, b.y);
      const color = TEAM_COLORS[b.team] || '#c8d4e8';
      const big = meta.type === 'Трон' || meta.type === 'Древний';
      const size = big ? 5 : 3.5;
      ctx.save();
      ctx.globalAlpha = st.alive ? 0.95 : 0.34;
      ctx.fillStyle = 'rgba(4, 9, 18, .86)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      if (big) {
        ctx.moveTo(x, y - size); ctx.lineTo(x + size, y); ctx.lineTo(x, y + size); ctx.lineTo(x - size, y); ctx.closePath();
      } else {
        ctx.rect(x - size, y - size, size * 2, size * 2);
      }
      ctx.fill(); ctx.stroke();
      if (st.alive) {
        const bw = big ? 30 : (/Башня/.test(meta.type) ? 22 : 17);
        const bh = 3;
        const bx = x - bw / 2, by = y - size - 7;
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(1, 5, 12, .82)'; ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
        ctx.fillStyle = color; ctx.fillRect(bx, by, bw * clamp(st.hp / Math.max(1, st.mhp), 0, 1), bh);
      } else {
        ctx.strokeStyle = 'rgba(230, 236, 248, .65)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x - 3, y - 3); ctx.lineTo(x + 3, y + 3); ctx.moveTo(x + 3, y - 3); ctx.lineTo(x - 3, y + 3); ctx.stroke();
      }
      ctx.restore();
      state.buildingHits.push({ index, x, y, r: big ? 11 : 8 });
    }
  }

  function drawRecentKills(ctx, t) {
    for (const k of state.pack.events.kills) {
      const age = t - k.t;
      if (age < 0 || age > 1.35) continue;
      const s = samplePlayer(k.b, k.t);
      const [x, y] = canvasXY(s.x, s.y);
      const p = age / 1.35;
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.85;
      ctx.strokeStyle = '#ff7b70';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(x, y, 19 + 30 * p, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  function heroLayout(t) {
    const natural = [];
    const samples = [];
    for (let i = 0; i < 10; i++) {
      const s = samplePlayer(i, t);
      samples.push(s);
      natural.push(canvasXY(s.x, s.y));
    }
    const parent = Array.from({ length: 10 }, (_, i) => i);
    const find = (x) => {
      while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
      return x;
    };
    const union = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[b] = a; };
    for (let i = 0; i < 10; i++) {
      if (!samples[i].alive) continue;
      for (let j = i + 1; j < 10; j++) {
        if (!samples[j].alive) continue;
        if (Math.hypot(natural[i][0] - natural[j][0], natural[i][1] - natural[j][1]) < 34) union(i, j);
      }
    }
    const groups = new Map();
    for (let i = 0; i < 10; i++) {
      if (!samples[i].alive) continue;
      const root = find(i);
      if (!groups.has(root)) groups.set(root, []);
      groups.get(root).push(i);
    }
    const out = [];
    for (let i = 0; i < 10; i++) {
      const [tx, ty] = natural[i];
      out.push({ i, x: tx, y: ty, r: 18, tx, ty });
    }
    for (const members of groups.values()) {
      if (members.length < 2) continue;
      let cx = 0, cy = 0;
      for (const i of members) { cx += natural[i][0]; cy += natural[i][1]; }
      cx /= members.length; cy /= members.length;
      const ring = Math.min(31, 14 + members.length * 3.2);
      const r = 13.5;
      for (let k = 0; k < members.length; k++) {
        const angle = -Math.PI / 2 + k * Math.PI * 2 / members.length;
        const i = members[k];
        out[i].x = cx + Math.cos(angle) * ring;
        out[i].y = cy + Math.sin(angle) * ring;
        out[i].r = r;
      }
    }
    return out.map((p) => ({ ...p, sample: samples[p.i] }));
  }

  function drawHero(ctx, i, sample, t, layout) {
    const [x, y] = [layout.x, layout.y];
    const p = state.pack.players[i];
    const r = layout.r;
    const team = TEAM_COLORS[p.team];
    const color = PLAYER_COLORS[i];
    const baseAlpha = sample.alive ? 1 : 0.38;
    const dim = layout.dim == null ? 1 : layout.dim;
    const normalAlpha = baseAlpha * dim;
    ctx.save();
    ctx.globalAlpha = normalAlpha;
    if (Math.hypot(x - layout.tx, y - layout.ty) > 2) {
      // When several heroes occupy the same spot, fan the icons out but keep a dot at the real position.
      ctx.globalAlpha = 0.62 * dim;
      ctx.strokeStyle = hexToRgba(color, 0.55); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(layout.tx, layout.ty); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = hexToRgba(color, 0.9);
      ctx.beginPath(); ctx.arc(layout.tx, layout.ty, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = normalAlpha;
    }
    // soft path marker glow / ring
    ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(2, 7, 15, .64)'; ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = team; ctx.stroke();
    ctx.lineWidth = 1.2; ctx.strokeStyle = hexToRgba(color, 0.95); ctx.stroke();
    // clipped hero portrait
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r - 1.5, 0, Math.PI * 2); ctx.clip();
    const img = state.heroImages.get(i);
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
    } else {
      ctx.fillStyle = '#1b2a40'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.fillStyle = '#dce8fb'; ctx.font = '700 17px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((p.heroName || p.heroShort || '?').slice(0, 1).toUpperCase(), x, y + 1);
    }
    ctx.restore();
    // player number badge
    const br = Math.max(6.2, r * 0.42);
    ctx.beginPath(); ctx.arc(x + r * 0.72, y + r * 0.72, br, 0, Math.PI * 2);
    ctx.fillStyle = '#07101d'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = color; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(br + 1.6)}px "JetBrains Mono", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), x + r * 0.72, y + r * 0.72 + 0.5);
    if (sample.alive) {
      // HP bar and a slimmer mana bar under it
      const bw = r >= 18 ? 38 : 30, bh = 4.5;
      ctx.fillStyle = 'rgba(2, 7, 15, .82)'; ctx.fillRect(x - bw / 2 - 1, y + r + 3, bw + 2, bh + 2);
      const ratio = clamp(sample.hp / sample.mhp, 0, 1);
      ctx.fillStyle = team; ctx.fillRect(x - bw / 2, y + r + 4, bw * ratio, bh);
      ctx.fillStyle = 'rgba(4, 10, 18, .78)'; ctx.fillRect(x - bw / 2 - 1, y + r + 10.5, bw + 2, 3);
      ctx.fillStyle = '#63b6ff'; ctx.fillRect(x - bw / 2, y + r + 11, bw * 0.65, 2);
      ctx.fillStyle = '#fff'; ctx.font = '700 8px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(String(sample.lvl), x, y + r + 14.5);
    } else {
      ctx.strokeStyle = '#ffb0a7'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7); ctx.moveTo(x + 7, y - 7); ctx.lineTo(x - 7, y + 7); ctx.stroke();
    }
    ctx.restore();
    return { i, x, y, r: r + 3 };
  }

  function drawFrame() {
    if (!state.pack) return;
    const ctx = els.canvas.getContext('2d');
    const t = state.time;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, W);
    ctx.fillStyle = '#080f1b';
    ctx.fillRect(0, 0, W, W);
    ctx.save();
    applyCamera(ctx, t);
    drawBackground(ctx);
    drawPaths(ctx, t);
    drawWards(ctx, t);
    drawRecentKills(ctx, t);
    drawRoshanPits(ctx);
    drawBuildings(ctx, t);

    const visionTeam = state.vision === 'radiant' ? 0 : state.vision === 'dire' ? 1 : -1;
    const sources = visionTeam >= 0 ? visionSources(visionTeam, t) : null;
    if (visionTeam >= 0) drawVision(ctx, t, visionTeam, sources);

    const hits = [];
    const layout = heroLayout(t);
    if (visionTeam >= 0) {
      for (let i = 0; i < 10; i++) {
        const p = state.pack.players[i];
        layout[i].dim = p.team === visionTeam || pointInVision(sources, layout[i].tx, layout[i].ty) ? 1 : 0.28;
      }
    }
    for (let i = 0; i < 10; i++) hits.push(drawHero(ctx, i, layout[i].sample, t, layout[i]));
    ctx.restore();
    state.heroHits = hits;
    els.clock.textContent = formatTime(t);
    updateLiveStats(t);
    updateLoadouts(t);
    updateAdvantage(t);
    updateFight(t);
    updateRoshan(t);
    renderFeed(t);
    if (state.hovered >= 0) maybeUpdateTooltip();
  }

  function updateAdvantage(t) {
    const arr = state.pack.series.goldAdv || [];
    let text = '—', key = '';
    if (arr.length) {
      const v = arr[Math.min(arr.length - 1, Math.floor(t / 60))] || 0;
      if (Math.abs(v) < 120) text = 'Ровно';
      else if (v > 0) text = `Radiant ${fmtK(v)}`;
      else text = `Dire ${fmtK(-v)}`;
      key = `${text}|${v > 0 ? 'r' : 'd'}`;
    }
    if (key !== state.lastAdvantageKey) {
      state.lastAdvantageKey = key;
      els.advantage.textContent = text;
      els.advantage.style.color = arr[Math.min(arr.length - 1, Math.floor(t / 60))] > 0 ? 'var(--dr-radiant)' : 'var(--dr-dire)';
      if (text === 'Ровно' || text === '—') els.advantage.style.color = 'var(--dr-soft)';
    }
  }
  function updateFight(t) {
    const f = state.pack.events.fights.find((x) => t >= x.t && t <= x.end);
    const key = f ? `${Math.floor(f.t)}` : '';
    if (key === state.lastFightKey) return;
    state.lastFightKey = key;
    els.fight.hidden = !f;
    if (f) els.fight.textContent = `Тимфайт · ${f.deaths} ${plural(f.deaths, 'смерть', 'смерти', 'смертей')}`;
  }

  function updateRoshan(t) {
    if (!els.roshan) return;
    const objectives = (state.pack.events && state.pack.events.objectives) || [];
    let rosh = null, aegis = null;
    for (let i = objectives.length - 1; i >= 0; i--) {
      const o = objectives[i];
      if (o.t > t + 0.001) continue;
      if (o.kind === 'roshan' && !rosh) rosh = o;
      if (o.kind === 'aegis' && !aegis) aegis = o;
      if (rosh && aegis) break;
    }
    const parts = [];
    if (rosh) {
      parts.push(`Рошан убит ${formatTime(rosh.t)}`);
      if (t < rosh.t + 660) parts.push(`респаун ~${formatTime(rosh.t + 480)}–${formatTime(rosh.t + 660)}`);
    }
    if (aegis && t < aegis.t + 300) parts.push(`Эгида до ${formatTime(aegis.t + 300)} · ещё ${formatTime(aegis.t + 300 - t)}`);
    const text = parts.join(' · ');
    if (text === state.lastRoshanKey) return;
    state.lastRoshanKey = text;
    els.roshan.hidden = !text;
    els.roshan.textContent = text;
  }

  function readout() {
    if (!state.pack) return;
    els.seek.value = String(clamp(state.time, 0, state.duration));
    els.time.textContent = `${formatTime(state.time)} / ${formatTime(state.duration)}`;
  }
  function drawCurrent() {
    readout();
    drawFrame();
  }
  function setTime(t) {
    state.time = clamp(t, 0, state.duration);
    drawCurrent();
  }
  function tick(ts) {
    if (!state.playing) { state.raf = 0; return; }
    if (!state.lastTs) state.lastTs = ts;
    const dt = Math.min(0.5, (ts - state.lastTs) / 1000);
    state.lastTs = ts;
    state.time += dt * state.speed;
    if (state.time >= state.duration) {
      state.time = state.duration;
      state.playing = false;
      updatePlayButton();
    }
    drawCurrent();
    if (state.playing) state.raf = requestAnimationFrame(tick);
    else state.raf = 0;
  }
  function togglePlay() {
    if (!state.pack) return;
    if (!state.playing && state.time >= state.duration - 0.05) state.time = 0;
    state.playing = !state.playing;
    updatePlayButton();
    if (state.playing) {
      state.lastTs = 0;
      if (!state.raf) state.raf = requestAnimationFrame(tick);
    } else if (state.raf) {
      cancelAnimationFrame(state.raf); state.raf = 0;
    }
  }
  function stepBy(dt) {
    if (!state.pack) return;
    setTime(state.time + dt);
  }

  function updateTooltipContent(i) {
    const s = samplePlayer(i, state.time);
    const p = state.pack.players[i];
    const live = playerStatsAt(p, state.time, state.duration);
    els.tooltip.textContent = '';
    const title = document.createElement('strong'); title.textContent = p.heroName;
    const sub = document.createElement('span'); sub.className = 'dr-tooltip-sub'; sub.textContent = `${p.name} · ${PLAYER_ROLE[p.team]} · ур. ${s.lvl}`;
    els.tooltip.append(title, sub);
    const rows = [
      ['Здоровье', `${Math.round(s.hp)} / ${Math.round(s.mhp)}`],
      ['Мана', `${Math.round(s.mp)}`],
      ['K / D / A', `${live.kills} / ${live.deaths} / ${live.assists}`],
      ['Net worth', `${Math.round(live.netWorth)} · GPM ${live.gpm} / XPM ${live.xpm}`]
    ];
    const inv = inventoryAt(i, state.time);
    if (inv.length) rows.push(['Предметы', inv.map((e) => `${titleFromKey(e.key)}${e.charges > 1 ? ` ×${e.charges}` : ''}`).join(', ')]);
    const abs = abilitiesAt(i, state.time);
    if (abs.length) rows.push(['Сборка', abs.map((e) => `${titleFromKey(e.key)} ${e.lvl}`).join(' · ')]);
    for (const [a, b] of rows) {
      const row = document.createElement('div'); row.className = 'dr-tooltip-row';
      const left = document.createElement('span'); left.textContent = a;
      const right = document.createElement('span'); right.textContent = b;
      row.append(left, right); els.tooltip.append(row);
    }
    els.tooltip.hidden = false;
  }
  function updateBuildingTooltip(index) {
    const b = (state.pack.buildings || [])[index];
    if (!b) return;
    const meta = buildingMeta(b);
    const st = buildingHpAt(b, state.time);
    els.tooltip.textContent = '';
    const title = document.createElement('strong'); title.textContent = meta.label;
    const sub = document.createElement('span'); sub.className = 'dr-tooltip-sub'; sub.textContent = st.alive ? 'Строение живо' : 'Строение уничтожено';
    els.tooltip.append(title, sub);
    const row = document.createElement('div'); row.className = 'dr-tooltip-row';
    const left = document.createElement('span'); left.textContent = 'Здоровье';
    const right = document.createElement('span'); right.textContent = `${Math.round(st.hp)} / ${Math.round(st.mhp)}`;
    row.append(left, right); els.tooltip.append(row);
    els.tooltip.hidden = false;
  }
  function maybeUpdateTooltip() {
    if (state.hovered < 0 && state.hoveredBuilding < 0) return;
    if (state.time === state.lastTooltipTime) return;
    if (Math.abs(state.time - state.lastTooltipTime) < 0.12) return;
    state.lastTooltipTime = state.time;
    if (state.hovered >= 0) updateTooltipContent(state.hovered);
    else updateBuildingTooltip(state.hoveredBuilding);
  }
  function canvasPoint(event) {
    const r = els.canvas.getBoundingClientRect();
    const px = (event.clientX - r.left) / r.width * W;
    const py = (event.clientY - r.top) / r.height * W;
    return [(px - state.camera.x) / state.camera.zoom, (py - state.camera.y) / state.camera.zoom];
  }
  function onMove(event) {
    if (!state.pack || state.dragging) return;
    const [mx, my] = canvasPoint(event);
    let best = -1, bestD = 30;
    for (const h of state.heroHits) {
      const d = Math.hypot(mx - h.x, my - h.y);
      if (d < bestD && d <= h.r + 4) { bestD = d; best = h.i; }
    }
    let bestBuilding = -1, bestBuildingD = 18;
    if (best < 0) {
      for (const b of state.buildingHits) {
        const d = Math.hypot(mx - b.x, my - b.y);
        if (d < bestBuildingD && d <= b.r + 4) { bestBuildingD = d; bestBuilding = b.index; }
      }
    }
    if (best !== state.hovered || bestBuilding !== state.hoveredBuilding) {
      state.hovered = best;
      state.hoveredBuilding = bestBuilding;
      els.canvas.style.cursor = best >= 0 || bestBuilding >= 0 ? 'pointer' : '';
    }
    if (best < 0 && bestBuilding < 0) { els.tooltip.hidden = true; return; }
    state.lastTooltipTime = state.time;
    if (best >= 0) updateTooltipContent(best);
    else updateBuildingTooltip(bestBuilding);
    const wr = els.wrap.getBoundingClientRect();
    const ttW = els.tooltip.offsetWidth || 220, ttH = els.tooltip.offsetHeight || 120;
    let left = event.clientX - wr.left + 16, top = event.clientY - wr.top + 14;
    if (left + ttW > wr.width - 8) left = event.clientX - wr.left - ttW - 12;
    if (top + ttH > wr.height - 8) top = event.clientY - wr.top - ttH - 10;
    els.tooltip.style.left = `${Math.max(6, left)}px`;
    els.tooltip.style.top = `${Math.max(6, top)}px`;
  }
  function onLeave() {
    state.hovered = -1; state.hoveredBuilding = -1;
    els.tooltip.hidden = true;
    if (!state.dragging) els.canvas.style.cursor = '';
  }

  function onPointerDown(event) {
    if (!state.pack || event.button !== 0) return;
    const rect = els.canvas.getBoundingClientRect();
    state.dragging = true;
    state.drag = { clientX: event.clientX, clientY: event.clientY, x: state.camera.x, y: state.camera.y, width: Math.max(1, rect.width) };
    state.camera.follow = -1;
    state.hovered = -1; state.hoveredBuilding = -1;
    els.tooltip.hidden = true;
    els.canvas.style.cursor = 'grabbing';
    try { els.canvas.setPointerCapture(event.pointerId); } catch {}
    updateCameraUI();
    event.preventDefault();
  }
  function onPointerMove(event) {
    if (!state.dragging || !state.drag) return;
    const dx = (event.clientX - state.drag.clientX) / state.drag.width * W;
    const dy = (event.clientY - state.drag.clientY) / state.drag.width * W;
    state.camera.x = state.drag.x + dx;
    state.camera.y = state.drag.y + dy;
    clampCamera();
    drawCurrent();
  }
  function onPointerUp(event) {
    if (!state.dragging) return;
    state.dragging = false;
    state.drag = null;
    try { els.canvas.releasePointerCapture(event.pointerId); } catch {}
    els.canvas.style.cursor = '';
  }

  // ---- Match context from the VSCL page (nicknames) --------------------------
  function readContextParam() {
    const raw = new URLSearchParams(location.search).get('ctx');
    if (!raw) return null;
    try {
      const b64 = raw.replace(/-/g, '+').replace(/_/g, '/');
      const binary = atob(b64 + '='.repeat((4 - b64.length % 4) % 4));
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      const ctx = JSON.parse(new TextDecoder().decode(bytes));
      return ctx && typeof ctx === 'object' ? ctx : null;
    } catch { return null; }
  }
  function applyContext(pack, ctx) {
    if (!ctx) return pack;
    const clean = (v) => (typeof v === 'string' ? v.trim().slice(0, 80) : '');
    if (ctx.teams) {
      if (clean(ctx.teams.radiant)) pack.radiantName = clean(ctx.teams.radiant);
      if (clean(ctx.teams.dire)) pack.direName = clean(ctx.teams.dire);
    }
    if (Array.isArray(ctx.players)) {
      for (let i = 0; i < Math.min(10, ctx.players.length); i++) {
        const item = ctx.players[i];
        const name = item && clean(item.name);
        if (!name) continue;
        let target = null;
        if (item.hero) {
          if (item.team === 0 || item.team === 1) {
            target = pack.players.find((p) => p.team === item.team && p.heroShort === item.hero) || null;
          }
          if (!target) {
            // Old links without a team hint can still be mapped when the hero is unique in the match.
            const matches = pack.players.filter((p) => p.heroShort === item.hero);
            if (matches.length === 1) target = matches[0];
          }
        }
        if (!target && !item.hero) target = pack.players[i] || null;
        if (target) target.name = name;
      }
    }
    return pack;
  }

  // ---- Pack sources: cache -> bundled file -> build from Valve .dem on demand
  const PACK_CACHE = 'vscl-dota-replays-v3';
  const PACK_CACHE_PREFIX = 'https://vscl-dota-replay.local/pack/';
  let constantsPromise = null;

  function validatePack(pack) {
    if (!pack || pack.format !== 'vscl-dota-replay' || pack.version !== 1) throw new Error('Неизвестный формат replay-пака');
    if (!Array.isArray(pack.times) || !Array.isArray(pack.tracks) || pack.tracks.length !== 10) throw new Error('В пакете нет десяти героев');
    if (!Array.isArray(pack.players) || pack.players.length !== 10) throw new Error('В пакете нет ростера игроков');
    return pack;
  }
  async function readCachedPack(matchId) {
    if (typeof caches === 'undefined') return null;
    try {
      const cache = await caches.open(PACK_CACHE);
      const response = await cache.match(PACK_CACHE_PREFIX + encodeURIComponent(matchId));
      return response ? validatePack(await response.json()) : null;
    } catch { return null; }
  }
  async function writeCachedPack(matchId, pack) {
    if (typeof caches === 'undefined') return;
    try {
      const cache = await caches.open(PACK_CACHE);
      await cache.put(PACK_CACHE_PREFIX + encodeURIComponent(matchId), new Response(JSON.stringify(pack), { headers: { 'Content-Type': 'application/json' } }));
    } catch { /* CacheStorage may be unavailable (private mode / quota) — playback still works. */ }
  }
  async function readGzipResponse(response) {
    if (typeof DecompressionStream === 'undefined' || !response.body) throw new Error('Браузер не поддерживает gzip-декодирование.');
    return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).text();
  }
  async function tryBundledPack(matchId) {
    const localPath = `dota-replays/${encodeURIComponent(matchId)}.json.gz`;
    const url = (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL)
      ? chrome.runtime.getURL(localPath)
      : new URL(localPath, location.href).href;
    try {
      const response = await fetch(url);
      if (!response.ok) return null;
      return validatePack(JSON.parse(await readGzipResponse(response)));
    } catch { return null; }
  }
  async function fetchJson(url) {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}: ${url}`);
      error.status = response.status;
      const retryAfter = Number(response.headers.get('retry-after'));
      if (Number.isFinite(retryAfter)) error.retryAfterMs = Math.max(0, retryAfter * 1000);
      throw error;
    }
    return response.json();
  }
  async function fetchJsonWithProgress(url, onData) {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) {
      const error = new Error(`OpenDota HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`);
      error.status = response.status;
      const retryAfter = Number(response.headers.get('retry-after'));
      if (Number.isFinite(retryAfter)) error.retryAfterMs = Math.max(0, retryAfter * 1000);
      throw error;
    }
    const encoding = (response.headers.get('content-encoding') || '').toLowerCase();
    const declared = Number(response.headers.get('content-length')) || 0;
    // With Content-Encoding the declared length is compressed while ReadableStream
    // yields decoded bytes, so only use it for a percentage when there is no gzip.
    const total = declared > 0 && (!encoding || encoding === 'identity') ? declared : 0;
    if (!response.body) {
      const buf = new Uint8Array(await response.arrayBuffer());
      onData({ received: buf.byteLength, total, ratio: total ? 1 : null });
      return JSON.parse(new TextDecoder().decode(buf));
    }
    const reader = response.body.getReader();
    const chunks = [];
    let received = 0, lastPaint = 0, lastEmit = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value); received += value.byteLength;
      const now = performance.now();
      if (now - lastPaint > 100) {
        lastPaint = now; lastEmit = now;
        onData({ received, total, ratio: total ? received / total : null });
      }
    }
    if (!lastEmit) onData({ received, total, ratio: total ? 1 : null });
    const out = new Uint8Array(received);
    let offset = 0;
    for (const chunk of chunks) { out.set(chunk, offset); offset += chunk.byteLength; }
    return JSON.parse(new TextDecoder().decode(out));
  }
  async function retryTask(task, onRetry, attempts = 3) {
    let lastError = null;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try { return await task(attempt); }
      catch (error) {
        lastError = error;
        const status = error && typeof error.status === 'number' ? error.status : 0;
        const retryable = !status || status === 408 || status === 425 || status === 429 || status >= 500;
        if (attempt >= attempts || !retryable) break;
        const delay = Math.min(8000, (error && error.retryAfterMs) || 700 * Math.pow(2, attempt - 1));
        if (onRetry) onRetry(attempt, error, delay);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
    throw lastError || new Error('Неизвестная сетевая ошибка');
  }
  function backgroundFetchJson(url) {
    return new Promise((resolve, reject) => {
      if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) {
        reject(new Error('Фоновый запрос недоступен'));
        return;
      }
      chrome.runtime.sendMessage({ type: 'vscl:dota-fetch-json', url }, (response) => {
        const runtimeError = chrome.runtime.lastError;
        if (runtimeError) { reject(new Error(runtimeError.message)); return; }
        if (!response) { reject(new Error('Фоновый обработчик не ответил')); return; }
        if (!response.ok) {
          const error = new Error(response.status ? `HTTP ${response.status}` : (response.error || 'Сетевая ошибка'));
          if (response.status) error.status = response.status;
          reject(error);
          return;
        }
        try { resolve(JSON.parse(response.text)); } catch (error) { reject(error); }
      });
    });
  }
  function shortError(error) {
    if (!error) return 'неизвестная ошибка';
    if (error.status === 429) return 'лимит запросов OpenDota';
    if (error.status) return `HTTP ${error.status}`;
    return 'сетевая ошибка';
  }
  function heroInfo(constants, id) {
    const h = constants[id] || constants[String(id)];
    if (!h || typeof h.name !== 'string') return null;
    return { npc: h.name, short: h.name.replace(/^npc_dota_hero_/, ''), name: h.localized_name || h.name, icon: String(h.icon || '').replace(/\?$/, ''), image: String(h.img || '').replace(/\?$/, '') };
  }
  function mergeDownloadedPack(match, constants, tracksRaw, matchId) {
    if (!match || !Array.isArray(match.players) || match.players.length !== 10) throw new Error('OpenDota вернула неполный состав матча (нужен формат 5×5).');
    if (!tracksRaw || !Array.isArray(tracksRaw.times) || !Array.isArray(tracksRaw.tracks) || tracksRaw.tracks.length !== 10) throw new Error('Парсер вернул неполные данные героев.');
    const numberSeries = (list) => Array.isArray(list) ? list.map(Number) : [];
    const eventTimes = (list) => Array.isArray(list)
      ? list.map((event) => Number(event && event.time)).filter(Number.isFinite).sort((a, b) => a - b)
      : [];
    const players = match.players.map((p, i) => {
      const hero = heroInfo(constants, p.hero_id);
      if (!hero) throw new Error(`Нет данных героя #${p.hero_id}`);
      return {
        slot: i, team: p.player_slot < 128 ? 0 : 1, heroId: p.hero_id,
        heroShort: hero.short, heroName: hero.name, heroNpc: hero.npc, icon: hero.icon, image: hero.image,
        name: p.personaname || `Player ${i + 1}`,
        kills: p.kills || 0, deaths: p.deaths || 0, assists: p.assists || 0,
        netWorth: p.net_worth || 0, gpm: p.gold_per_min || 0, xpm: p.xp_per_min || 0,
        lastHits: p.last_hits || 0, denies: p.denies || 0,
        timeline: {
          netWorth: numberSeries(p.networth_t),
          gold: numberSeries(p.gold_t),
          xp: numberSeries(p.xp_t),
          totalGold: Number.isFinite(Number(p.total_gold)) ? Number(p.total_gold) : null,
          totalXp: Number.isFinite(Number(p.total_xp)) ? Number(p.total_xp) : null,
          kills: eventTimes(p.kills_log),
          deaths: eventTimes(p.deaths_log),
          assists: eventTimes(p.assists_log)
        }
      };
    });
    for (let i = 0; i < 10; i++) {
      if (tracksRaw.tracks[i].heroId !== match.players[i].hero_id) throw new Error(`Порядок героев реплея не совпал с OpenDota (#${i}).`);
    }
    const findVictim = (killer, npc) => {
      const team = players[killer].team;
      for (let i = 0; i < players.length; i++) {
        if (players[i].team !== team && players[i].heroNpc === npc) return i;
      }
      return -1;
    };
    const kills = [];
    for (let k = 0; k < players.length; k++) {
      for (const kill of (match.players[k].kills_log || [])) {
        const victim = findVictim(k, kill.key);
        if (victim >= 0 && Number.isFinite(kill.time) && kill.time >= 0) kills.push({ t: kill.time, kind: 'kill', a: k, b: victim });
      }
    }
    kills.sort((a, b) => a.t - b.t || a.a - b.a);

    const buildingLabel = (key) => {
      const m = /^npc_dota_(goodguys|badguys)_(.*)$/.exec(key || '');
      if (!m) return { label: 'Строение', side: null };
      const side = m[1] === 'goodguys' ? 'Radiant' : 'Dire';
      const rest = m[2];
      let type = 'строение';
      let lane = '';
      if (/^tower4/.test(rest)) type = 'Трон';
      else if (/^fort/.test(rest)) type = 'Древний';
      else if (/tower[1-4]/.test(rest)) {
        const tier = rest.match(/tower(\d)/)?.[1];
        type = tier ? `Башня ${tier}` : 'Башня';
      } else if (/rax|barracks/.test(rest)) type = /range_rax/.test(rest) ? 'Дальние бараки' : 'Ближние бараки';
      if (/_top$/.test(rest)) lane = ' · верх';
      else if (/_mid$/.test(rest)) lane = ' · центр';
      else if (/_bot$/.test(rest)) lane = ' · низ';
      return { label: `${type} ${side}${lane}`, side };
    };
    const objectives = [];
    for (const o of (match.objectives || [])) {
      if (!Number.isFinite(o.time) || o.time < 0) continue;
      let kind = 'objective', label = '', side = null;
      if (o.type === 'building_kill') { const b = buildingLabel(o.key); kind = 'building'; label = b.label; side = b.side; }
      else if (o.type === 'CHAT_MESSAGE_FIRSTBLOOD') { kind = 'firstblood'; label = 'Первая кровь'; }
      else if (o.type === 'CHAT_MESSAGE_COURIER_LOST') { kind = 'courier'; label = 'Курьер потерян'; }
      else if (o.type === 'CHAT_MESSAGE_ROSHAN_KILL') { kind = 'roshan'; label = 'Рошан убит'; }
      else if (o.type === 'CHAT_MESSAGE_AEGIS') { kind = 'aegis'; label = 'Эгида поднята'; }
      else if (o.type === 'CHAT_MESSAGE_BUYBACK') { kind = 'buyback'; label = 'Выкуп'; }
      else continue;
      objectives.push({ t: o.time, kind, label, side, type: o.type });
    }
    objectives.sort((a, b) => a.t - b.t);
    const fights = (match.teamfights || []).map((f) => ({ t: f.start, end: f.end, deaths: f.deaths || 0 })).filter((f) => Number.isFinite(f.t) && f.end >= f.t);
    const wards = [];
    for (let i = 0; i < match.players.length; i++) {
      const p = match.players[i];
      for (const kind of ['obs', 'sen']) {
        const ends = new Map((p[`${kind}_left_log`] || []).map((e) => [e.ehandle, e.time]));
        for (const s of (p[`${kind}_log`] || [])) {
          if (!Number.isFinite(s.time) || s.time < 0 || !Number.isFinite(s.x) || !Number.isFinite(s.y)) continue;
          let end = ends.get(s.ehandle);
          if (!Number.isFinite(end) || end <= s.time) end = s.time + (kind === 'obs' ? 360 : 480);
          wards.push({ t: s.time, end, kind, team: players[i].team, p: i, x: Math.round((s.x - 128) * 128), y: Math.round((s.y - 128) * 128) });
        }
      }
    }
    wards.sort((a, b) => a.t - b.t || a.p - b.p);
    const fields = ['x', 'y', 'hp', 'mhp', 'mp', 'lvl', 'alive'];
    const tracks = tracksRaw.tracks.map((t) => {
      const out = { heroId: t.heroId, items: t.items || [], abilities: t.abilities || [] };
      for (const f of fields) out[f] = t[f];
      return out;
    });
    return {
      format: 'vscl-dota-replay', version: 1, generatedAt: new Date().toISOString(),
      source: 'Valve .dem via browser wasm (Manta) + OpenDota metadata',
      matchId: Number(match.match_id) || Number(matchId), duration: match.duration, tickRate: 30, sampleRate: 5, map: 'dota2', patch: match.patch,
      radiantWin: !!match.radiant_win, radiantScore: match.radiant_score, direScore: match.dire_score,
      firstBloodTime: match.first_blood_time, startTime: match.start_time, leagueId: match.leagueid,
      radiantName: String(match.radiant_name || '').trim() || 'Radiant', direName: String(match.dire_name || '').trim() || 'Dire',
      players, times: tracksRaw.times, tracks, buildings: tracksRaw.buildings || [],
      events: { kills, objectives, fights, wards },
      series: { goldAdv: match.radiant_gold_adv || [], xpAdv: match.radiant_xp_adv || [] }
    };
  }

  function replayCandidates(url) {
    const list = [url];
    try {
      const u = new URL(url);
      if (u.protocol === 'http:') { const s = new URL(u); s.protocol = 'https:'; list.push(s.href); }
      if (u.protocol === 'https:') { const s = new URL(u); s.protocol = 'http:'; list.push(s.href); }
    } catch {}
    return [...new Set(list)];
  }
  async function downloadReplayBytes(url, onBytes) {
    let lastError = null;
    for (const candidate of replayCandidates(url)) {
      try {
        const response = await fetch(candidate, { cache: 'no-store' });
        if (!response.ok) { lastError = new Error(`Valve replay: HTTP ${response.status}`); continue; }
        const total = Number(response.headers.get('content-length')) || 0;
        if (!response.body) {
          const bytes = new Uint8Array(await response.arrayBuffer());
          onBytes(bytes.byteLength, total);
          return bytes;
        }
        const reader = response.body.getReader();
        const chunks = [];
        let received = 0, lastPaint = 0;
        onBytes(0, total);
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value); received += value.byteLength;
          const now = performance.now();
          if (now - lastPaint > 120) {
            lastPaint = now;
            onBytes(received, total);
          }
        }
        const out = new Uint8Array(received);
        let offset = 0;
        for (const chunk of chunks) { out.set(chunk, offset); offset += chunk.byteLength; }
        onBytes(received, total);
        return out;
      } catch (error) { lastError = error; }
    }
    throw new Error(`Не удалось скачать реплей Valve${lastError ? `: ${lastError.message}` : ''}`);
  }
  function parseReplayWithWorker(bytes, duration, onStage) {
    return new Promise((resolve, reject) => {
      let worker;
      try { worker = new Worker('dota-replay-parser-worker.js'); }
      catch (error) { reject(error); return; }
      const cleanup = () => { try { worker.terminate(); } catch {} };
      worker.onmessage = (event) => {
        const m = event.data || {};
        if (m.type === 'stage') { onStage(m.message || 'Извлекаем позиции героев…'); return; }
        if (m.type === 'error') { cleanup(); reject(new Error(m.message || 'Ошибка wasm-парсера')); return; }
        if (m.type !== 'done') return;
        cleanup();
        try {
          const tracks = JSON.parse(new TextDecoder().decode(m.buffer));
          if (!tracks || tracks.format !== 'vscl-dota-tracks' || !Array.isArray(tracks.tracks) || tracks.tracks.length !== 10) throw new Error('Парсер вернул неполные данные героев.');
          resolve(tracks);
        } catch (error) { reject(error); }
      };
      worker.onerror = (event) => { cleanup(); reject(new Error(event.message || 'Web Worker завершился с ошибкой')); };
      const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      worker.postMessage({ type: 'parse', buffer, duration }, [buffer]);
    });
  }
  async function buildPackOnDemand(matchId, onProgress) {
    const mb = (n) => `${(n / 1048576).toFixed(1)} МБ`;
    const matchUrl = `https://api.opendota.com/api/matches/${encodeURIComponent(matchId)}`;
    const constantsUrl = 'https://api.opendota.com/api/constants/heroes';
    onProgress('Получаем данные матча', 'OpenDota · метаданные матча и справочник героев', null, 'Подключение…', 1);
    const loadConstants = () => {
      if (!constantsPromise) {
        constantsPromise = (async () => {
          try { return await fetchJson(constantsUrl); }
          catch (error) {
            if (error && error.status) throw error;
            return await backgroundFetchJson(constantsUrl);
          }
        })();
        constantsPromise.catch(() => { constantsPromise = null; });
      }
      return constantsPromise;
    };
    // Match JSON and hero constants are independent; start both in parallel.
    loadConstants().catch(() => {});
    let match, constants;
    try {
      [match, constants] = await retryTask(async () => {
        const progressData = (p) => {
          const info = p.total ? `${mb(p.received)} / ${mb(p.total)}` : `Получено ${mb(p.received)}`;
          onProgress('Получаем данные матча', 'OpenDota · метаданные матча и справочник героев', p.ratio, info, 1);
        };
        const getMatch = async () => {
          try { return await fetchJsonWithProgress(matchUrl, progressData); }
          catch (error) {
            if (error && error.status) throw error;
            // Extension pages normally can fetch OpenDota directly. If a browser
            // policy blocks that request, the background worker has host access.
            onProgress('Получаем данные матча', 'Прямой запрос не прошёл · пробуем через фон расширения', null, 'Фоновый запрос…', 1);
            return await backgroundFetchJson(matchUrl);
          }
        };
        return Promise.all([getMatch(), loadConstants()]);
      }, (attempt, error, delay) => {
        onProgress('Получаем данные матча', `OpenDota временно не ответила (${shortError(error)}) · повтор ${attempt + 1} из 4 через ${(delay / 1000).toFixed(1)} с`, null, 'Повторное подключение…', 1);
      }, 4);
    } catch (error) {
      const status = error && typeof error.status === 'number' ? error.status : 0;
      if (status === 404) throw new Error(`OpenDota не нашла матч #${matchId} (HTTP 404). Возможно, он ещё не разобран или удалён.`);
      if (status === 429) throw new Error('OpenDota ограничила частоту запросов (HTTP 429). Подождите минуту и нажмите «Повторить».');
      if (status >= 400 && status < 500) throw new Error(`OpenDota отклонила запрос (HTTP ${status}).`);
      throw new Error(`Не удалось подключиться к OpenDota: ${error && error.message ? error.message : error}. Проверьте интернет или блокировщик и нажмите «Повторить».`);
    }
    if (!match || !match.replay_url) throw new Error('OpenDota ещё не разобрала этот матч или реплей уже недоступен. Попробуйте позже.');
    if (!Array.isArray(match.players) || match.players.length !== 10) throw new Error('Это не стандартный матч 5×5.');
    onProgress('Получаем данные матча', 'OpenDota ответила: состав и ссылка на реплей получены', 1, `${match.players.length} игроков · матч #${match.match_id}`, 1);
    onProgress('Скачиваем реплей Valve', 'Valve .dem · исходный файл', 0, 'Подключение к Valve…', 2);
    const replayBytes = await downloadReplayBytes(match.replay_url, (received, total) => {
      const ratio = total ? received / total : null;
      const info = total ? `${mb(received)} / ${mb(total)}` : `Получено ${mb(received)}`;
      onProgress('Скачиваем реплей Valve', 'Valve .dem · исходный файл', ratio, info, 2);
    });
    onProgress('Разбираем .dem', `Позиции 10 героев · распаковываем ${mb(replayBytes.length)}`, null, 'WASM · Manta · Web Worker', 3);
    const tracks = await parseReplayWithWorker(replayBytes, Number(match.duration) || 0, (stage) => {
      onProgress('Разбираем .dem', stage, null, 'WASM · Manta · Web Worker', 3);
    });
    onProgress('Собираем пакет', 'Статистика, убийства, варды, тимфайты…', null, 'JS · сборка replay-пака', 4);
    const pack = validatePack(mergeDownloadedPack(match, constants, tracks, matchId));
    pack.source += ' · cached in extension';
    onProgress('Сохраняем пакет в кэш', 'Готово — открываем реплей', 1, `${pack.times.length} точек × ${pack.sampleRate} Гц`, 5);
    await writeCachedPack(matchId, pack);
    return pack;
  }

  function initStatic(pack, matchId) {
    document.title = `${pack.radiantName} vs ${pack.direName} — Dota 2 2D · VSCL-Enhancer`;
    els.title.textContent = `${pack.radiantName} ${pack.radiantScore ?? '—'} : ${pack.direScore ?? '—'} ${pack.direName}`;
    els.dotabuff.href = `https://ru.dotabuff.com/matches/${pack.matchId || matchId}`;
    els.opendota.href = `https://www.opendota.com/matches/${pack.matchId || matchId}`;
    els.radiantName.textContent = pack.radiantName;
    els.direName.textContent = pack.direName;
    els.radiantScore.textContent = String(pack.radiantScore ?? '—');
    els.direScore.textContent = String(pack.direScore ?? '—');
    els.subtitle.title = `Точек: ${pack.times.length} × ${pack.sampleRate || 5} Гц · build ${pack.patch ?? '—'}`;
    els.subtitle.textContent = `Dota 2 · матч #${pack.matchId || matchId}`;
    els.seek.max = String(pack.duration);
    renderRosters();
    updateCameraUI();
    buildMarks();
    buildFeedItems();
  }

  async function loadPack() {
    const params = new URLSearchParams(location.search);
    const matchId = params.get('match');
    if (!matchId) {
      setOverlay('Не указан матч', 'Откройте реплей кнопкой на странице матча Dota 2.', true);
      return;
    }
    state.matchId = matchId;
    els.title.textContent = `Матч #${matchId}`;
    els.subtitle.textContent = 'Dota 2 · готовим 2D-реплей…';
    els.radiantScore.textContent = '…'; els.direScore.textContent = '…';
    state.context = readContextParam();
    try {
      let pack = null;
      const explicitPack = params.get('pack');
      const forceBuild = params.has('forcebuild');
      if (explicitPack) {
        const response = await fetch(explicitPack);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        pack = validatePack(JSON.parse(await (explicitPack.endsWith('.gz') ? readGzipResponse(response) : response.text())));
      }
      if (!pack && !forceBuild) {
        pack = await readCachedPack(matchId);
        if (!pack) pack = await tryBundledPack(matchId);
      }
      if (!pack) {
        state.onDemand = true;
        pack = await buildPackOnDemand(matchId, (title, text, ratio, info, step) => updateProgress(title, text, ratio, info, step));
        els.overlay.classList.remove('is-error');
      }
      pack = validatePack(applyContext(pack, state.context));
      state.pack = pack;
      state.duration = Number(pack.duration) || pack.times[pack.times.length - 1] || 0;
      const startAt = Number(new URLSearchParams(location.search).get('t'));
      state.time = Number.isFinite(startAt) ? clamp(startAt, 0, state.duration) : 0;
      initStatic(pack, matchId);
      loadHeroImages();
      state.mapImage = new Image();
      state.mapImage.onload = () => { state.mapReady = true; drawCurrent(); };
      state.mapImage.onerror = () => { state.mapReady = false; drawCurrent(); };
      state.mapImage.src = 'dota-assets/map.jpg';
      hideOverlay();
      [els.play, els.back, els.forward, els.seek, els.speed].forEach((el) => { el.disabled = false; });
      drawCurrent();
      updatePlayButton();
    } catch (error) {
      setOverlay('Не удалось открыть 2D-реплей', error instanceof Error ? error.message : String(error), true);
      document.title = 'Dota 2 · реплей недоступен · VSCL-Enhancer';
    }
  }

  function bind() {
    els.play.addEventListener('click', togglePlay);
    if (els.overlayRetry) els.overlayRetry.addEventListener('click', () => { window.location.reload(); });
    els.back.addEventListener('click', () => stepBy(-5));
    els.forward.addEventListener('click', () => stepBy(5));
    els.seek.addEventListener('input', () => {
      state.time = clamp(Number(els.seek.value), 0, state.duration);
      drawCurrent();
    });
    els.speed.addEventListener('change', () => { state.speed = Number(els.speed.value) || 1; });
    els.marks.addEventListener('click', (event) => {
      const mark = event.target.closest && event.target.closest('.dr-mark');
      if (!mark) return;
      event.preventDefault();
      setTime(Number(mark.dataset.time) + 0.05);
    });
    els.feed.addEventListener('click', (event) => {
      const row = event.target.closest && event.target.closest('.dr-feed-item');
      if (row) setTime(Number(row.dataset.time) + 0.05);
    });
    els.feed.addEventListener('keydown', (event) => {
      const row = event.target.closest && event.target.closest('.dr-feed-item');
      if (row && (event.code === 'Enter' || event.code === 'Space')) { event.preventDefault(); setTime(Number(row.dataset.time) + 0.05); }
    });
    if (els.zoomIn) els.zoomIn.addEventListener('click', () => zoomCamera(1.25));
    if (els.zoomOut) els.zoomOut.addEventListener('click', () => zoomCamera(0.8));
    if (els.zoomReset) els.zoomReset.addEventListener('click', resetCamera);
    if (els.vision) els.vision.addEventListener('click', cycleVision);
    if (els.buildingsToggle) els.buildingsToggle.addEventListener('click', () => {
      state.showBuildings = !state.showBuildings;
      updateCameraUI();
      drawCurrent();
    });
    els.canvas.addEventListener('mousemove', onMove);
    els.canvas.addEventListener('mouseleave', onLeave);
    els.canvas.addEventListener('wheel', (event) => {
      if (!state.pack) return;
      event.preventDefault();
      const rect = els.canvas.getBoundingClientRect();
      const px = (event.clientX - rect.left) / Math.max(1, rect.width) * W;
      const py = (event.clientY - rect.top) / Math.max(1, rect.width) * W;
      zoomCamera(event.deltaY < 0 ? 1.18 : 1 / 1.18, px, py);
    }, { passive: false });
    els.canvas.addEventListener('pointerdown', onPointerDown);
    els.canvas.addEventListener('pointermove', onPointerMove);
    els.canvas.addEventListener('pointerup', onPointerUp);
    els.canvas.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('keydown', (event) => {
      const tag = (event.target && event.target.tagName) || '';
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(tag)) return;
      if (event.code === 'Space') { event.preventDefault(); togglePlay(); }
      else if (event.code === 'ArrowLeft') { event.preventDefault(); stepBy(-5); }
      else if (event.code === 'ArrowRight') { event.preventDefault(); stepBy(5); }
      else if (event.code === 'Home') { event.preventDefault(); setTime(0); }
      else if (event.code === 'End') { event.preventDefault(); setTime(state.duration); }
      else if (event.key === '+' || event.key === '=') { event.preventDefault(); zoomCamera(1.25); }
      else if (event.key === '-' || event.key === '_') { event.preventDefault(); zoomCamera(0.8); }
      else if (event.key === '0') { event.preventDefault(); resetCamera(); }
    });
  }

  [els.play, els.back, els.forward, els.seek, els.speed].forEach((el) => { el.disabled = true; });
  updatePlayButton();
  bind();
  loadPack();
})();
