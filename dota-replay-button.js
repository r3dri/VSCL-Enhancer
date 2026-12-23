// VSCL-Enhancer: Дота 2 2D-реплей — кнопка на страницах матчей VSCL и Dotabuff.
(function () {
  'use strict';

  const SETTINGS_KEY = 'vsclEnhancerSettings';
  const STYLE_ID = 'vscl-dota-replay-trigger-style';
  const MESSAGE_SET = 'vscl:set-settings';
  const BUTTON_ID = 'vscl-dota-replay-trigger';
  const DEFAULT_SETTINGS = { enabled: true, features: { dotaReplay: true } };
  let settings = normalizeSettings(null);
  let scheduled = false;

  function normalizeSettings(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const f = source.features && typeof source.features === 'object' ? source.features : {};
    return { enabled: source.enabled !== false, features: { dotaReplay: f.dotaReplay !== false } };
  }
  function readSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return raw ? normalizeSettings(JSON.parse(raw)) : normalizeSettings(null);
    } catch { return normalizeSettings(null); }
  }
  function active() { return settings.enabled && settings.features.dotaReplay; }
  function isDotabuff() { return /(^|\.)dotabuff\.com$/i.test(location.hostname); }
  function isVscl() { return /(^|\.)vscl\.ru$/i.test(location.hostname); }
  function matchIdFromDotabuffLink() {
    const link = document.querySelector('a[href*="dotabuff.com/matches/"]');
    const m = link && /dotabuff\.com\/matches\/(\d+)/i.exec(link.href);
    return m ? m[1] : null;
  }
  function matchId() {
    if (isDotabuff()) {
      const m = /\/matches\/(\d+)/i.exec(location.pathname);
      return m ? m[1] : null;
    }
    return matchIdFromDotabuffLink();
  }
  // VSCL puts the winning team's table first, so "first five rows = Radiant" is
  // wrong for Dire wins. Read the team side from the surrounding heading too.
  function rowTeam(row) {
    const block = row.closest('.row.overflow-hidden') || row.closest('.row');
    if (!block) return null;
    const heading = block.querySelector('.text-uppercase') || block;
    const text = (heading.textContent || '').replace(/\s+/g, ' ');
    if (text.includes('Силы света')) return 0;
    if (text.includes('Силы тьмы')) return 1;
    return null;
  }
  function vsclTeamNames() {
    let radiant = '', dire = '';
    for (const heading of document.querySelectorAll('.row.overflow-hidden .text-uppercase')) {
      const h4 = heading.querySelector('h4');
      const name = h4 ? (h4.textContent || '').trim() : '';
      const text = (heading.textContent || '').replace(/\s+/g, ' ');
      if (!name) continue;
      if (text.includes('Силы света')) radiant = name;
      else if (text.includes('Силы тьмы')) dire = name;
    }
    if (!radiant || !dire) {
      const titleLink = document.querySelector('h2 a[href^="/tournaments/"]');
      const parts = titleLink ? titleLink.textContent.split(/\s+vs\s+/i) : [];
      if (parts.length === 2) { radiant ||= parts[0].trim(); dire ||= parts[1].trim(); }
    }
    return radiant || dire ? { radiant, dire } : undefined;
  }
  // Nicknames, hero slugs and team sides are read from the VSCL match stats
  // table itself. Mapping by hero+team avoids depending on row order.
  function vsclContext() {
    if (!isVscl()) return null;
    const players = [];
    const seen = new Set();
    for (const a of document.querySelectorAll('a[href^="/player/"]')) {
      const row = a.closest('tr');
      if (!row) continue;
      const img = row.querySelector('img[src*="/disciplines/dota2/heroes/"]');
      const match = img && /\/(?:heroes)\/([^./?]+)\.(?:png|webp|jpe?g)/i.exec(img.getAttribute('src') || '');
      const name = (a.textContent || '').trim();
      if (!match || !name) continue;
      const key = `${match[1]}|${name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const team = rowTeam(row);
      players.push({ name: name.slice(0, 64), hero: match[1], ...(team === 0 || team === 1 ? { team } : {}) });
      if (players.length === 10) break;
    }
    if (players.length !== 10) return null;
    return {
      players,
      teams: vsclTeamNames(),
      source: location.href
    };
  }
  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '#vscl-dota-replay-trigger {',
      '  display: inline-flex !important; align-items: center; gap: 8px;',
      '  margin: 0 10px 0 0 !important; padding: 8px 13px !important;',
      '  border: 1px solid rgba(116, 151, 255, .45) !important; border-radius: 10px !important;',
      '  color: #fff !important; background: linear-gradient(135deg, #2f66df 0%, #5b4ae5 100%) !important;',
      '  box-shadow: 0 7px 18px rgba(48, 92, 220, .28) !important;',
      '  font: 700 13px/1.2 Manrope, "Segoe UI", system-ui, sans-serif !important;',
      '  text-decoration: none !important; cursor: pointer; vertical-align: middle;',
      '  transition: filter .15s ease, transform .15s ease;',
      '}',
      '#vscl-dota-replay-trigger:hover { filter: brightness(1.12); transform: translateY(-1px); color: #fff !important; }',
      '#vscl-dota-replay-trigger svg { width: 17px; height: 17px; flex: 0 0 auto; }',
      '#vscl-dota-replay-trigger.is-dotabuff {',
      '  position: fixed !important; right: 22px; bottom: 22px; z-index: 2147483000;',
      '  margin: 0 !important; padding: 11px 16px !important; border-radius: 14px !important;',
      '  font-size: 14px !important; box-shadow: 0 12px 28px rgba(0,0,0,.45), 0 7px 18px rgba(48,92,220,.35) !important;',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }
  function makeButton(id, dotabuff) {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = BUTTON_ID;
    if (dotabuff) button.classList.add('is-dotabuff');
    button.title = 'Открыть 2D-повтор (VSCL Enhancer)';
    button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 5.5 12 2l8 3.5v6.7c0 4.4-3.2 8.3-8 9.8-4.8-1.5-8-5.4-8-9.8V5.5Z" stroke="currentColor" stroke-width="1.8"/><path d="m10 8.6 5 3.4-5 3.4V8.6Z" fill="currentColor"/></svg><span>Смотреть 2D-повтор</span>';
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const match = matchId();
      if (!match) return;
      button.disabled = true;
      try {
        chrome.runtime.sendMessage({ type: 'vscl:open-dota-replay', matchId: match, context: vsclContext() }, (response) => {
          button.disabled = false;
          if (chrome.runtime.lastError || !response || !response.ok) {
            button.title = 'Не удалось открыть вкладку реплея';
          }
        });
      } catch (error) {
        button.disabled = false;
      }
    });
    return button;
  }
  function removeButton() { const b = document.getElementById(BUTTON_ID); if (b) b.remove(); }
  function mount() {
    if (!active()) { removeButton(); return; }
    const id = matchId();
    if (!id) { removeButton(); return; }
    ensureStyle();
    let button = document.getElementById(BUTTON_ID);
    if (!button) {
      if (isDotabuff()) {
        button = makeButton(id, true);
        document.body.appendChild(button);
      } else {
        const link = document.querySelector('a[href*="dotabuff.com/matches/"]');
        if (!link || !link.parentNode) return;
        button = makeButton(id, false);
        link.parentNode.insertBefore(button, link);
      }
    }
    if (button.dataset.matchId !== id) button.dataset.matchId = id;
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; mount(); });
  }
  function apply(next) { settings = normalizeSettings(next); schedule(); }
  function listen() {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
      chrome.runtime.onMessage.addListener((message) => {
        if (message && message.type === MESSAGE_SET) apply(message.settings);
      });
    }
    window.addEventListener('storage', (event) => { if (event.key === SETTINGS_KEY) apply(readSettings()); });
    const observer = new MutationObserver(schedule);
    if (document.documentElement) observer.observe(document.documentElement, { childList: true, subtree: true });
    setInterval(schedule, 1500);
  }

  settings = readSettings();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { listen(); schedule(); }, { once: true });
  else { listen(); schedule(); }
})();
