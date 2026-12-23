// VSCL-Enhancer: small MV3 service worker used to open extension-owned pages.
// Rendered by Chrome/Edge, not by a website; requests are validated before use.
'use strict';

function sanitizeContext(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const players = Array.isArray(raw.players) ? raw.players.slice(0, 10).map((p) => ({
    name: p && typeof p.name === 'string' ? p.name.trim().slice(0, 64) : '',
    hero: p && typeof p.hero === 'string' ? p.hero.slice(0, 48) : '',
    ...(p && (p.team === 0 || p.team === 1) ? { team: p.team } : {})
  })) : [];
  if (players.length !== 10 || players.some((p) => !p.name)) return null;
  const teams = raw.teams && typeof raw.teams === 'object' ? {
    radiant: typeof raw.teams.radiant === 'string' ? raw.teams.radiant.trim().slice(0, 80) : '',
    dire: typeof raw.teams.dire === 'string' ? raw.teams.dire.trim().slice(0, 80) : ''
  } : undefined;
  return { players, teams: teams && (teams.radiant || teams.dire) ? teams : undefined };
}

function encodeBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || message.type !== 'vscl:open-dota-replay') return false;
  const matchId = String(message.matchId || '');
  if (!/^\d{4,20}$/.test(matchId)) {
    sendResponse({ ok: false, error: 'bad matchId' });
    return false;
  }
  let url = chrome.runtime.getURL(`dota-replay.html?match=${encodeURIComponent(matchId)}`);
  const context = sanitizeContext(message.context);
  if (context) url += `&ctx=${encodeBase64Url(JSON.stringify(context))}`;
  chrome.tabs.create({ url, active: true }, () => {
    const error = chrome.runtime.lastError;
    sendResponse(error ? { ok: false, error: error.message } : { ok: true });
  });
  return true;
});

// Fallback for the Dota viewer when a direct extension-page fetch to OpenDota
// is blocked by a browser policy. Only two read-only OpenDota endpoints are allowed.
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || message.type !== 'vscl:dota-fetch-json') return false;
  const url = String(message.url || '');
  if (!/^https:\/\/api\.opendota\.com\/api\/(?:matches\/\d+|constants\/heroes)$/.test(url)) {
    sendResponse({ ok: false, error: 'URL not allowed' });
    return false;
  }
  fetch(url, { cache: 'no-store', headers: { Accept: 'application/json' } }).then(async (response) => {
    let text = '';
    try { text = await response.text(); } catch (error) {
      sendResponse({ ok: false, status: response.status, error: String(error && error.message || error) });
      return;
    }
    sendResponse({ ok: response.ok, status: response.status, text });
  }, (error) => {
    sendResponse({ ok: false, error: String(error && error.message || error) });
  });
  return true;
});
