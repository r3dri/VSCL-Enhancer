// VSCL-Enhancer: VERTICAL light layout shell.
// Adds the left navigation sidebar and the tournament landing structure.
(function () {
  'use strict';

  var SETTINGS_KEY = 'vsclEnhancerSettings';
  var MESSAGE_SET = 'vscl:set-settings';
  var settings = normalizeSettings(readLocalSettings());
  var state = {
    built: false, sidebar: null, main: null, moved: [], gameContext: null,
    gameParent: null, gameNext: null, gameAriaExpanded: null, gameMenu: null, gameMenuParent: null, gameMenuNext: null,
    adminButton: null, adminButtonParent: null, adminButtonNext: null,
    tournaments: null, scheduled: false, vcoinFetched: false, avatarFetched: false
  };

  var QUAZAR_LOGO = "data:image/png;base64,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";

  var NAV_ICONS = {
    home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    matches: '<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    trophy: '<path d="M8 4h8v4a4 4 0 0 1-8 0zM8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a3 3 0 0 1-3 3M12 12v4M8 20h8M9 16h6v4H9z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    spark: '<path d="m12 2 2.4 6.1L21 10l-5.4 3.2L14 20l-5-4-5 4 1.5-6.8L0 10l6.6-1.9z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    shield: '<path d="M12 3 4 6v6c0 4.5 3.4 7.6 8 9 4.6-1.4 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    shop: '<path d="M4 8h16l1 12H3zM8 8V6a4 4 0 0 1 8 0v2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
  };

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
    } catch (error) { return normalizeSettings(null); }
  }

  function isAdminPage() { return /^\/admin(?:\/|$)/.test(location.pathname); }
  function isDmvPage() { return /\/stats\/[^/]+\/dmv(?:\/|$)/i.test(location.pathname || ''); }
  function isVerticalTheme() {
    return settings.enabled && settings.features.redesign && settings.theme === 'vertical' && !isAdminPage();
  }

  function clean(value) { return String(value == null ? '' : value).replace(/\s+/g, ' ').trim(); }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }
  function icon(name) {
    if (name === 'quazar') return '<img class="fc-nav-icon fc-quazar-icon" src="' + QUAZAR_LOGO + '" alt="">';
    return '<svg class="fc-nav-icon" viewBox="0 0 24 24" aria-hidden="true">' + (NAV_ICONS[name] || NAV_ICONS.home) + '</svg>';
  }
  function headerLinks() {
    return Array.prototype.slice.call(document.querySelectorAll('header a[href]'));
  }
  function findHeaderLink(label) {
    var links = headerLinks();
    for (var i = 0; i < links.length; i++) if (clean(links[i].textContent) === label) return links[i];
    for (var j = 0; j < links.length; j++) if (clean(links[j].textContent).indexOf(label) === 0) return links[j];
    return null;
  }
  function hrefFor(label, fallback) {
    var link = findHeaderLink(label);
    var href = link && link.getAttribute('href');
    return href && href !== '#' ? href : fallback;
  }
  function normalizeNickname(value) {
    return String(value || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-z0-9а-я]+/g, '');
  }
  function profileNicknameFromDoc(doc) {
    if (!doc) return '';
    var nicknameSpans = doc.querySelectorAll('span.d-block');
    for (var ni = 0; ni < nicknameSpans.length; ni++) {
      var spanStyle = nicknameSpans[ni].getAttribute('style') || '';
      var spanText = clean(nicknameSpans[ni].textContent);
      if (/font-size\s*:\s*24px/i.test(spanStyle) && spanText && spanText.length <= 80) return spanText;
    }
    var selectors = [
      '.container.pt-3 .row.h-100 > .col-3 h1 span.d-block:not(.font-weight-light)',
      '.container.pt-3 .row.h-100 > .col-3 h1 span.d-block',
      '.container.pt-3 > .row > .col-3 h1 span.d-block:not(.font-weight-light)',
      'h1.py-2 > span.d-block:not(.font-weight-light)',
      '.profile-name'
    ];
    for (var i = 0; i < selectors.length; i++) {
      var el = doc.querySelector(selectors[i]);
      if (!el) continue;
      var text = clean(el.textContent);
      if (text && text.length <= 80) return text;
    }
    return '';
  }
  function userInfo() {
    var login = findHeaderLink('Войти');
    var register = findHeaderLink('Регистрация');
    if (login || register) {
      return {
        guest: true, name: 'Гость', subtitle: 'Войдите в аккаунт',
        loginHref: (login && login.getAttribute('href')) || '/user/login',
        registerHref: (register && register.getAttribute('href')) || '/user/register'
      };
    }
    var header = document.querySelector('header');
    function usableAvatar(img) {
      if (!img) return '';
      var src = img.getAttribute('src') || img.getAttribute('data-src') || img.getAttribute('data-original') || img.getAttribute('data-lazy-src') || '';
      if (!src || /^data:image|placeholder|loader|loading|blank\./i.test(src) || /disciplines|nav_logo|logo\.(?:png|svg)|icon-\d/i.test(src)) return '';
      return src;
    }
    function greetingName(root) {
      if (!root) return '';
      var raw = clean(root.textContent || '');
      var m = /Привет[^A-Za-zА-Яа-яЁё0-9]{0,8}([A-Za-zА-Яа-яЁё0-9_.-]{2,40})/.exec(raw);
      return m ? m[1] : '';
    }
    var name = greetingName(header);
    if (!name && document.body) name = greetingName(document.body);
    function profileMatches(link) {
      if (!name) return false;
      var href = link.getAttribute('href') || '';
      var m = /\/player\/\d+\/([^/?#]+)/.exec(href);
      if (!m) return false;
      var slug = m[1];
      try { slug = decodeURIComponent(slug); } catch (error) {}
      var wanted = normalizeNickname(name);
      var gotSlug = normalizeNickname(slug);
      var gotText = normalizeNickname(clean(link.textContent));
      return gotSlug === wanted || gotText.indexOf(wanted) >= 0 || (gotSlug.length > 2 && wanted.indexOf(gotSlug) >= 0);
    }
    var links = headerLinks(), profileLink = null;
    var playerLinks = [];
    for (var pi = 0; pi < links.length; pi++) {
      if (/\/player\/\d+\/[^/?#]+/.test(links[pi].getAttribute('href') || '')) {
        playerLinks.push(links[pi]);
        if (profileMatches(links[pi])) { profileLink = links[pi]; break; }
      }
    }
    if (!profileLink && name) {
      var pagePlayerLinks = document.querySelectorAll('a[href*="/player/"]');
      for (var ppi = 0; ppi < pagePlayerLinks.length; ppi++) {
        if (profileMatches(pagePlayerLinks[ppi])) { profileLink = pagePlayerLinks[ppi]; break; }
      }
    }
    if (!profileLink && playerLinks.length) profileLink = playerLinks[0];
    if (!profileLink) {
      for (var pj = 0; pj < links.length; pj++) {
        if (/\/user\/(settings|profile)/.test(links[pj].getAttribute('href') || '')) { profileLink = links[pj]; break; }
      }
    }
    var nameFromSlugFallback = false;
    if (!name && profileLink) {
      var profileText = clean(profileLink.textContent).replace(/^Привет[,:\s]*/i, '');
      if (profileText && profileText.length <= 40 && !/^(профиль|настройки|личный кабинет|профиль игрока)$/i.test(profileText) && !/^\d{1,2}:\d{2}$/.test(profileText)) name = profileText;
      if (!name) {
        var slugMatch = /\/player\/\d+\/([^/?#]+)/.exec(profileLink.getAttribute('href') || '');
        if (slugMatch) {
          try { name = decodeURIComponent(slugMatch[1]); } catch (error) { name = slugMatch[1]; }
          nameFromSlugFallback = true;
        }
      }
    }
    if (!name && header) {
      var named = header.querySelector('.user-name, .username, .nickname, .profile-name, .navbar-text .user-name');
      if (named) {
        var namedText = clean(named.textContent).replace(/^Привет[,:\s]*/i, '');
        if (namedText && !/^\d{1,2}:\d{2}$/.test(namedText)) name = namedText;
      }
    }
    function findAvatarIn(root) {
      if (!root) return '';
      var avatarSelectors = ['img[src*="/avatars/"]', 'img[src*="avatar/"]', 'img[src*="avatar"]', '.user-avatar img', '.profile-avatar img'];
      for (var ai = 0; ai < avatarSelectors.length; ai++) {
        var img = root.querySelector(avatarSelectors[ai]);
        if (usableAvatar(img)) return usableAvatar(img);
      }
      var imgs = root.querySelectorAll('img');
      for (var hi = 0; hi < imgs.length; hi++) {
        var info = (imgs[hi].className || '') + ' ' + (imgs[hi].getAttribute('src') || '');
        if (/avatar|profile|rounded-circle/i.test(info) && usableAvatar(imgs[hi])) return usableAvatar(imgs[hi]);
      }
      var styled = root.querySelectorAll('[style*="background"]');
      for (var si = 0; si < styled.length; si++) {
        var style = styled[si].getAttribute('style') || '';
        var bg = /url\(["']?([^"')]+)["']?\)/.exec(style);
        if (bg && !/disciplines|nav_logo|logo\.(?:png|svg)|icon-\d/i.test(bg[1])) return bg[1];
      }
      return '';
    }
    var matchedProfile = !!(profileLink && /\/player\/\d+\/[^/?#]+/.test(profileLink.getAttribute('href') || ''));
    var avatar = '';
    if (matchedProfile || !name) {
      avatar = findAvatarIn(header);
      if (!avatar && profileLink) {
        var box = profileLink.closest('.dropdown, .nav-item, li, .navbar-text') || profileLink.parentNode;
        avatar = findAvatarIn(box);
      }
      if (!avatar && !matchedProfile) avatar = findAvatarIn(document.body);
    }
    var profileHref = '/user/settings';
    if (profileLink) {
      var linkHref = profileLink.getAttribute('href') || '';
      if (linkHref && !/logout|login|register|recovery|restore/.test(linkHref)) profileHref = linkHref;
    }
    if (matchedProfile && name) setCachedProfileHref(name, profileHref);
    if (!matchedProfile && name) {
      var cachedProfileHref = getCachedProfileHref(name);
      if (cachedProfileHref) profileHref = cachedProfileHref;
    }
    var cachedProfileName = getCachedProfileName(profileHref);
    if (cachedProfileName) name = cachedProfileName;
    return {
      guest: false,
      name: name || 'Профиль',
      subtitle: 'Личный кабинет',
      href: profileHref,
      avatar: avatar
    };
  }

  function inboxInfo(kind) {
    var el = null;
    if (kind === 'messages') {
      el = document.querySelector('header #notification-messages-link, header a[href*="message"], header .fa-envelope, header .fa-envelope-o');
    } else {
      el = document.querySelector('header #notification-link, header a[href*="notification"], header .fa-bell, header .fa-bell-o');
    }
    var host = el && (el.closest('a,button') || el);
    var href = host && host.tagName === 'A' ? host.getAttribute('href') : '';
    var count = el ? (el.getAttribute('data-count') || '') : '';
    if (!count && host) count = host.getAttribute('data-count') || '';
    var countEl = host && host.querySelector('[data-count], .count, .notification-count, .badge');
    if (!count && countEl) count = countEl.getAttribute('data-count') || clean(countEl.textContent);
    if (!/\d/.test(count)) count = '0';
    var numeric = /(\d+)/.exec(count);
    return { href: href && href !== '#' ? href : '', count: numeric ? numeric[1].slice(0, 5) : '0' };
  }

  function accountHref(labels, fallback) {
    var list = headerLinks();
    for (var li = 0; li < labels.length; li++) {
      for (var i = 0; i < list.length; i++) {
        var text = clean(list[i].textContent);
        if (text === labels[li] || text.indexOf(labels[li]) >= 0) {
          var href = list[i].getAttribute('href') || '';
          if (href && href !== '#' && !/^javascript:/i.test(href)) return href;
        }
      }
    }
    return fallback || '';
  }
  function findAdminHref() {
    var fromHeader = accountHref(['Администрирование', 'Админ-панель', 'Админка'], '');
    if (fromHeader) return fromHeader;
    var all = document.querySelectorAll('a[href]');
    for (var i = 0; i < all.length; i++) {
      var href = all[i].getAttribute('href') || '';
      var text = clean(all[i].textContent);
      if ((/^\/admin(?:\/|$)/.test(href) || /^https?:\/\/[^/]*\/admin(?:\/|$)/.test(href)) && /админ/i.test(text)) return href;
      if (/админ/i.test(text) && href && href !== '#' && !/^javascript:/i.test(href) && text.length <= 40) return href;
    }
    return '';
  }
  function findAdminButton() {
    var buttons = document.querySelectorAll('.btn.btn-dark.mr-3');
    for (var i = 0; i < buttons.length; i++) {
      var text = clean(buttons[i].textContent || '');
      var href = buttons[i].getAttribute('href') || '';
      if (/верн|назад|админ/i.test(text) || /\/admin(?:\/|$)/.test(href)) return buttons[i];
    }
    return null;
  }
  function readVcoin() {
    var header = document.querySelector('header');
    var headerText = header ? clean(header.textContent || '') : '';
    var bodyText = document.body ? clean(document.body.textContent || '') : '';
    var m = /Баланс[^0-9]{0,24}([\d][\d\s\u00a0]{0,14})\s*Vcoin/i.exec(bodyText);
    if (!m && headerText) m = /([\d][\d\s\u00a0]{0,14})\s*Vcoin/i.exec(headerText);
    if (!m && headerText) m = /Vcoin[^0-9]{0,8}([\d][\d\s\u00a0]{0,14})/i.exec(headerText);
    if (!m && bodyText) m = /Баланс[^0-9]{0,24}([\d][\d\s\u00a0]{0,14})\s*Vcoin/i.exec(bodyText);
    var value = '';
    if (m) value = clean(m[1]).replace(/[^\d]/g, '');
    if (value) {
      try { localStorage.setItem('vsclEnhancerVcoin', value); } catch (error) {}
      return value;
    }
    try { return localStorage.getItem('vsclEnhancerVcoin') || '0'; } catch (error) { return '0'; }
  }
  function setUserAvatar(url) {
    if (!url || !state.built || !state.sidebar) return;
    var avatarBox = state.sidebar.querySelector('.fc-user-avatar');
    if (!avatarBox) return;
    var current = avatarBox.querySelector('img');
    if (!current || current.getAttribute('src') !== url) avatarBox.innerHTML = '<img src="' + escapeHtml(url) + '" alt="">';
  }
  function avatarCache() {
    try { return JSON.parse(localStorage.getItem('vsclEnhancerAvatarMap') || '{}') || {}; } catch (error) { return {}; }
  }
  function avatarRecord(name) {
    var key = normalizeNickname(name);
    if (!key) return {};
    return avatarCache()[key] || {};
  }
  function saveAvatarRecord(name, href, url) {
    var key = normalizeNickname(name);
    if (!key) return;
    try {
      var map = avatarCache();
      var current = map[key] || {};
      if (href) current.href = href;
      if (url) current.url = url;
      map[key] = current;
      localStorage.setItem('vsclEnhancerAvatarMap', JSON.stringify(map));
    } catch (error) {}
  }
  function getCachedAvatar(name) { return avatarRecord(name).url || ''; }
  function getCachedProfileHref(name) { return avatarRecord(name).href || ''; }
  function setCachedProfileHref(name, href) { saveAvatarRecord(name, href, ''); }
  function getCachedProfileName(profileHref) {
    try { return profileHref ? localStorage.getItem('vsclEnhancerProfileNick:' + profileHref) || '' : ''; } catch (error) { return ''; }
  }
  function setCachedProfileName(profileHref, name) {
    try { if (profileHref && name) localStorage.setItem('vsclEnhancerProfileNick:' + profileHref, name); } catch (error) {}
  }
  function refreshUserWidget() {
    if (!state.built || !state.sidebar) return;
    var user = userInfo();
    if (user.guest) return;
    var nameEl = state.sidebar.querySelector('.fc-user-copy strong');
    var displayName = state.resolvedUserName || user.name;
    if (nameEl && displayName && displayName !== 'Профиль') nameEl.textContent = displayName;
    var cachedAvatar = getCachedAvatar(user.name);
    setUserAvatar(cachedAvatar || user.avatar);
    var balanceEl = state.sidebar.querySelector('.fc-user-balance');
    if (balanceEl) balanceEl.innerHTML = escapeHtml(readVcoin()) + ' <small>Vcoin</small>';
    var profileMenuLink = state.sidebar.querySelector('.fc-menu-profile');
    if (profileMenuLink && user.href) profileMenuLink.setAttribute('href', user.href);
  }
  function loadRemoteAvatar() {
    if (state.avatarFetched || !state.built || typeof fetch !== 'function') return;
    var user = userInfo();
    if (user.guest) return;
    var cached = getCachedAvatar(user.name);
    if (cached) setUserAvatar(cached);
    var profileUrl = /\/player\/\d+\//.test(user.href || '') ? user.href.replace(/\/$/, '') : '';
    if (!profileUrl) return;
    state.avatarFetched = true;
    fetch(profileUrl, { credentials: 'same-origin' })
      .then(function (response) { if (!response.ok) throw new Error('HTTP ' + response.status); return response.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var profileName = profileNicknameFromDoc(doc);
        if (profileName) {
          state.resolvedUserName = profileName;
          setCachedProfileName(profileUrl, profileName);
          var nameEl = state.sidebar && state.sidebar.querySelector('.fc-user-copy strong');
          if (nameEl) nameEl.textContent = profileName;
        }
        var img = doc.querySelector('img.w-100.border[src*="/avatars/"], img[src*="/avatars/"]');
        var src = img ? (img.getAttribute('src') || '') : '';
        if (!src || /disciplines|nav_logo|logo\.(?:png|svg)/i.test(src)) return;
        saveAvatarRecord(profileName || user.name, profileUrl, src);
        setUserAvatar(src);
      })
      .catch(function () {});
  }
  function loadRemoteVcoin() {
    if (state.vcoinFetched || !state.built) return;
    if (typeof fetch !== 'function') return;
    var user = userInfo();
    if (user.guest) return;
    if (document.body && /Баланс[^0-9]{0,24}[\d\s\u00a0]{1,14}\s*Vcoin/i.test(clean(document.body.textContent || ''))) return;
    state.vcoinFetched = true;
    fetch('/user/settings', { credentials: 'same-origin' })
      .then(function (response) { if (!response.ok) throw new Error('HTTP ' + response.status); return response.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var m = /Баланс[^0-9]{0,24}([\d][\d\s\u00a0]{0,14})\s*Vcoin/i.exec(clean(doc.body.textContent || ''));
        if (!m) return;
        var value = clean(m[1]).replace(/[^\d]/g, '');
        if (!value) return;
        try { localStorage.setItem('vsclEnhancerVcoin', value); } catch (error) {}
        var balanceEl = state.sidebar && state.sidebar.querySelector('.fc-user-balance');
        if (balanceEl) balanceEl.innerHTML = escapeHtml(value) + ' <small>Vcoin</small>';
      })
      .catch(function () {});
  }
  function isActiveHref(href) {
    var path = href;
    try { path = new URL(href, location.origin).pathname; } catch (error) {}
    var pagePath = (location.pathname || '').replace(/\/$/, '') || '/';
    var topSection = document.documentElement.classList.contains('vscl-ranking-page') ||
      /^\/(?:stats\/ranking|stats\/top|stats-team\/ranking|stats\/team\/ranking|prediction)(?:\/|$)/.test(location.pathname || '');
    if (topSection) return /^\/(?:stats\/ranking|stats\/top|stats-team\/ranking|stats\/team\/ranking|prediction)$/.test(path.replace(/\/$/, ''));
    if (path === '/') return location.pathname === '/';
    var base = path.replace(/\/$/, '');
    return location.pathname === base || location.pathname.indexOf(base + '/') === 0;
  }
  function navItem(label, href, iconName) {
    return '<a class="fc-sidebar-link' + (isActiveHref(href) ? ' is-active' : '') + '" href="' + escapeHtml(href) + '">' +
      icon(iconName) + '<span>' + escapeHtml(label) + '</span></a>';
  }

  function buildSidebar() {
    var logo = document.querySelector('header .navbar-brand img');
    var logoSrc = logo && logo.getAttribute('src') || '/img/logo/nav_logo.png';
    var user = userInfo();
    var navMain = [
      ['Главная', '/', 'home'], ['Матчи', '/matches/list/actual', 'matches'],
      ['Турниры', '/tournaments', 'trophy'], ['События', '/events', 'calendar']
    ].map(function (item) { return navItem(item[0], hrefFor(item[0], item[1]), item[2]); }).join('');
    var navExtra = [
      ['Топы', '/stats/ranking', 'stats'], ['QUAZAR', '/quazar', 'quazar'],
      ['Создать турнир', '/request', 'plus']
    ].map(function (item) { return navItem(item[0], hrefFor(item[0], item[1]), item[2]); }).join('');
    var cachedAvatar = user.guest ? '' : getCachedAvatar(user.name);
    var avatarSrc = cachedAvatar || user.avatar;
    var avatarHtml = user.guest
      ? '<span class="fc-avatar-letter">V</span>'
      : avatarSrc ? '<img src="' + escapeHtml(avatarSrc) + '" alt="">' : '<span class="fc-avatar-letter">' + escapeHtml(user.name.slice(0, 1)) + '</span>';
    var logoutHref = accountHref(['Выход', 'Выйти'], (document.querySelector('header a[href*="logout"]') || {}).getAttribute ? document.querySelector('header a[href*="logout"]').getAttribute('href') : '');
    if (!logoutHref) logoutHref = '/user/logout';
    var adminHref = findAdminHref();
    var adminButton = findAdminButton();
    var myTeamsHref = accountHref(['Мои команды'], '/user/teams');
    var userMenuItems = user.guest
      ? '<a class="dropdown-item" href="' + escapeHtml(user.loginHref) + '">Войти</a>' +
        '<a class="dropdown-item" href="' + escapeHtml(user.registerHref) + '">Регистрация</a>'
      : '<a class="dropdown-item fc-menu-my-teams" href="' + escapeHtml(myTeamsHref) + '">Мои команды</a>' +
        '<a class="dropdown-item fc-menu-profile" href="' + escapeHtml(user.href) + '">Профиль</a>' +
        '<a class="dropdown-item" href="/user/settings">Настройки</a>' +
        (adminHref ? '<a class="dropdown-item" href="' + escapeHtml(adminHref) + '">Администрирование</a>' : '') +
        '<a class="dropdown-item" href="' + escapeHtml(logoutHref) + '">Выход</a>';
    var balanceHtml = user.guest ? '' : '<span class="fc-user-balance">' + escapeHtml(readVcoin()) + ' <small>Vcoin</small></span>';
    var userBlock =
      '<div class="fc-user dropdown"><div class="fc-user-trigger" role="button" tabindex="0" aria-haspopup="true" aria-expanded="false">' +
      '<span class="fc-user-avatar">' + avatarHtml + '</span><span class="fc-user-copy"><strong>' + escapeHtml(user.name) + '</strong><span>' + escapeHtml(user.subtitle) + '</span></span>' +
      balanceHtml + '</div>' +
      '<div class="dropdown-menu dropdown-position-bottomright fc-user-menu">' + userMenuItems + '</div></div>';
    var adminReturn = adminButton ? '<div class="fc-admin-slot"></div>' : '';
    var gameContext = document.querySelector('header .game-context');
    var gameLink = gameContext && gameContext.querySelector('.nav-link');
    var gameName = (gameLink && (gameLink.getAttribute('title') || gameLink.getAttribute('aria-label')) || 'VSCL.RU')
      .replace(/^Выбор игры:\s*/i, '').trim();
    var messages = inboxInfo('messages');
    var notifications = inboxInfo('notifications');
    function inboxCard(label, iconName, info) {
      var inner = '<span class="fc-inbox-icon">' + icon(iconName) + '</span><span class="fc-inbox-copy"><span class="fc-kicker">' + escapeHtml(label) + '</span><strong>' + escapeHtml(info.count) + '</strong></span>';
      return info.href
        ? '<a class="fc-inbox-card" href="' + escapeHtml(info.href) + '">' + inner + '</a>'
        : '<div class="fc-inbox-card">' + inner + '</div>';
    }
    var sidebar = document.createElement('aside');
    sidebar.id = 'vscl-vertical-sidebar';
    sidebar.className = 'fc-sidebar';
    sidebar.setAttribute('aria-label', 'Навигация VSCL');
    sidebar.innerHTML =
      '<a class="fc-sidebar-brand" href="/"><img src="' + escapeHtml(logoSrc) + '" alt="VSCL.RU"><span>VSCL.RU</span></a>' +
      '<div class="fc-inbox-row">' + inboxCard('Сообщения', 'mail', messages) + inboxCard('Уведомления', 'bell', notifications) + '</div>' +
      '<div class="fc-game-slot"><span class="fc-game-chevron" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span></div>' +
      '<nav class="fc-sidebar-nav" aria-label="Основное меню"><span class="fc-sidebar-section">Основное</span>' + navMain +
      '<span class="fc-sidebar-section fc-sidebar-section-second">Ещё</span>' + navExtra + '</nav>' +
      '<div class="fc-sidebar-bottom">' + adminReturn + userBlock + '</div>';
    if (adminButton) {
      state.adminButton = adminButton;
      state.adminButtonParent = adminButton.parentNode;
      state.adminButtonNext = adminButton.nextSibling;
      var adminSlot = sidebar.querySelector('.fc-admin-slot');
      if (adminSlot) adminSlot.appendChild(adminButton);
    }
    if (gameContext) {
      state.gameContext = gameContext;
      state.gameParent = gameContext.parentNode;
      state.gameNext = gameContext.nextSibling;
      state.gameAriaExpanded = gameLink ? gameLink.getAttribute('aria-expanded') : null;
      var slot = sidebar.querySelector('.fc-game-slot');
      if (slot) {
        slot.insertBefore(gameContext, slot.firstChild);
        if (!slot.dataset.fcGameBound) {
          slot.dataset.fcGameBound = '1';
          slot.addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            toggleGameMenu();
          });
        }
        if (gameLink && !gameLink.querySelector('.fc-game-name')) {
          var gameLabel = document.createElement('span');
          gameLabel.className = 'fc-game-name';
          gameLabel.textContent = gameName;
          gameLink.appendChild(gameLabel);
        }
      }
      var gameMenu = gameContext.querySelector('.dropdown-menu');
      if (gameMenu) {
        state.gameMenu = gameMenu;
        state.gameMenuParent = gameMenu.parentNode;
        state.gameMenuNext = gameMenu.nextSibling;
        gameMenu.classList.add('fc-game-menu');
        document.body.appendChild(gameMenu);
      }
    } else {
      var fallback = sidebar.querySelector('.fc-game-slot');
      if (fallback) fallback.innerHTML = '<span class="fc-game-fallback">' + escapeHtml(gameName) + '</span>';
    }
    return sidebar;
  }

  function closeGameMenu() {
    if (!state.gameMenu) return;
    state.gameMenu.classList.remove('show');
    var link = state.gameContext && state.gameContext.querySelector('.nav-link');
    if (link) link.setAttribute('aria-expanded', 'false');
    var block = state.gameContext && state.gameContext.closest('.fc-game-slot');
    if (block) block.classList.remove('is-open');
  }
  function toggleGameMenu(forceOpen) {
    if (!state.gameMenu || !state.gameContext) return;
    var menu = state.gameMenu;
    var open = typeof forceOpen === 'boolean' ? forceOpen : !menu.classList.contains('show');
    menu.classList.toggle('show', open);
    var link = state.gameContext.querySelector('.nav-link');
    if (link) link.setAttribute('aria-expanded', String(open));
    var block = state.gameContext.closest('.fc-game-slot');
    if (block) block.classList.toggle('is-open', open);
    if (open) {
      closeUserMenus();
      var rect = (link || state.gameContext).getBoundingClientRect();
      var menuWidth = menu.offsetWidth || 240;
      var menuHeight = menu.offsetHeight || 320;
      var left = rect.right + 8;
      if (left + menuWidth > window.innerWidth - 8) left = window.innerWidth - menuWidth - 8;
      var top = rect.top;
      if (top + menuHeight > window.innerHeight - 8) top = window.innerHeight - menuHeight - 8;
      menu.style.setProperty('left', Math.max(8, left) + 'px', 'important');
      menu.style.setProperty('top', Math.max(8, top) + 'px', 'important');
      menu.style.setProperty('position', 'fixed', 'important');
    }
  }
  function closeUserMenus() {
    var open = document.querySelectorAll('#vscl-vertical-sidebar .fc-user-menu.show');
    Array.prototype.forEach.call(open, function (menu) {
      menu.classList.remove('show');
      var trigger = menu.parentNode && menu.parentNode.querySelector('.fc-user-trigger');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });
  }
  function toggleUserMenu(trigger) {
    var menu = trigger.parentNode && trigger.parentNode.querySelector('.fc-user-menu');
    if (!menu) return;
    var open = !menu.classList.contains('show');
    menu.classList.toggle('show', open);
    trigger.setAttribute('aria-expanded', String(open));
    if (open) closeGameMenu();
  }

  function favoriteCard(card) {
    var titleLink = card.querySelector('.card-title a') || card.querySelector('a[href*="/tournaments/"]');
    var title = clean(titleLink && titleLink.textContent || card.querySelector('.card-title') && card.querySelector('.card-title').textContent || 'Турнир');
    var href = titleLink && titleLink.getAttribute('href') || '#';
    var image = card.querySelector('.card-img-top');
    var imageSrc = image && image.getAttribute('src') || '';
    var items = Array.prototype.slice.call(card.querySelectorAll('.list-group-item')).map(function (li) { return clean(li.textContent); });
    var participants = '';
    var date = '';
    items.forEach(function (text) {
      if (!participants && /участник/i.test(text)) participants = text;
      if (!date && /(?:январ|феврал|март|апрел|ма[йя]|июн|июл|август|сентябр|октябр|ноябр|декабр).*?\d{4}/i.test(text)) date = text;
    });
    if (!date && items.length) date = items[items.length - 1];
    var badge = card.querySelector('.badge');
    var status = clean(badge && badge.textContent || '');
    var media = imageSrc
      ? '<img src="' + escapeHtml(imageSrc) + '" alt="">'
      : '<span class="fc-t-card-placeholder">VSCL</span>';
    var article = document.createElement('article');
    article.className = 'fc-tournament-card';
    article.innerHTML =
      '<a class="fc-t-card-media" href="' + escapeHtml(href) + '">' + media + '</a>' +
      '<div class="fc-t-card-body"><div class="fc-t-card-date">' + escapeHtml(date) + '</div>' +
      '<h3 class="fc-t-card-title"><a href="' + escapeHtml(href) + '">' + escapeHtml(title) + '</a></h3>' +
      '<div class="fc-t-card-meta"><span class="fc-t-card-participants">' + escapeHtml(participants) + '</span>' +
      (status ? '<span class="fc-t-card-status">' + escapeHtml(status) + '</span>' : '') + '</div></div>';
    return article;
  }

  function enhanceTournaments(main) {
    var container = main.querySelector('.container.pt-3');
    if (!container || container.classList.contains('vscl-vertical-tournaments')) return;
    var originalTitle = container.querySelector(':scope > h2');
    var row = container.querySelector(':scope > .row');
    if (!originalTitle || !row || clean(originalTitle.textContent).toLowerCase() !== 'турниры') return;
    var cards = Array.prototype.slice.call(row.querySelectorAll('.card-deck .card'));
    if (!cards.length) return;
    container.classList.add('vscl-vertical-tournaments');
    originalTitle.classList.add('fc-original-title');
    var createHref = hrefFor('Создать турнир', '/request');
    var fragment = document.createElement('div');
    fragment.className = 'fc-tournaments-insert';
    fragment.innerHTML =
      '<div class="fc-page-head"><div><h1>Турниры VSCL.RU</h1></div>' +
      '<a class="fc-create-link" href="' + escapeHtml(createHref) + '">' + icon('plus') + '<span>Создать турнир</span></a></div>' +
      '<div class="fc-page-tabs" role="tablist" aria-label="Разделы турниров">' +
      '<button class="fc-page-tab is-active" type="button" role="tab" aria-selected="true" data-fc-tab="overview">Обзор</button>' +
      '<button class="fc-page-tab" type="button" role="tab" aria-selected="false" data-fc-tab="mine">Мои турниры</button></div>';
    row.classList.add('fc-overview-only');
    container.insertBefore(fragment, row);
    var mine = document.createElement('section');
    mine.className = 'fc-mine-panel';
    var mineHeading = '<h2 class="fc-section-title">Мои турниры</h2>';
    function mineBackButton() { return '<button class="fc-back-overview" type="button">Вернуться в обзор</button>'; }
    mine.innerHTML = mineHeading + '<div class="fc-mine-card"><p>Загрузка списка турниров…</p>' + mineBackButton() + '</div>';
    row.parentNode.insertBefore(mine, row.nextSibling);
    var tabs = fragment.querySelector('.fc-page-tabs');
    var mineLoading = false, mineLoaded = false;
    function loadMine() {
      if (mineLoading || mineLoaded) return;
      if (typeof fetch !== 'function') return;
      var user = userInfo();
      if (user.guest || !/\/player\/\d+\//.test(user.href || '')) {
        mine.innerHTML = mineHeading + '<div class="fc-mine-card"><p>Войдите в аккаунт, чтобы увидеть свои турниры.</p>' + mineBackButton() + '</div>';
        return;
      }
      mineLoading = true;
      fetch(user.href.replace(/\/$/, '') + '/tournaments', { credentials: 'same-origin' })
        .then(function (response) { if (!response.ok) throw new Error('HTTP ' + response.status); return response.text(); })
        .then(function (html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var links = doc.querySelectorAll('a[href*="/tournaments/"][href*="/information"]');
          var items = [], seen = {};
          Array.prototype.forEach.call(links, function (link) {
            var href = link.getAttribute('href') || '';
            if (!href || seen[href] || !link.closest('.list-group')) return;
            seen[href] = 1;
            var titleEl = link.querySelector('span.font-weight-light') || link.querySelector('span');
            var gameEl = titleEl && titleEl.querySelector('.d-block');
            var titleClone = titleEl ? titleEl.cloneNode(true) : link.cloneNode(true);
            var gameClone = titleClone.querySelector('.d-block');
            if (gameClone) gameClone.parentNode.removeChild(gameClone);
            var dateEl = link.querySelector('.flex-grow-1.px-5');
            var statusEl = link.querySelector('.badge');
            items.push({
              href: href,
              title: clean(titleClone.textContent) || clean(link.textContent) || 'Турнир',
              game: clean(gameEl && gameEl.textContent || ''),
              date: clean(dateEl && dateEl.textContent || ''),
              status: clean(statusEl && statusEl.textContent || '')
            });
          });
          var listHtml = items.length
            ? '<div class="fc-mine-list">' + items.map(function (item) {
                return '<a class="fc-mine-item" href="' + escapeHtml(item.href) + '"><span class="fc-mine-item-main"><strong>' + escapeHtml(item.title) + '</strong><span>' +
                  escapeHtml(item.game) + (item.game && item.date ? ' · ' : '') + escapeHtml(item.date) + '</span></span>' +
                  (item.status ? '<span class="fc-mine-item-status">' + escapeHtml(item.status) + '</span>' : '') + '</a>';
              }).join('') + '</div>'
            : '<p>У вас пока нет турниров.</p>';
          mine.innerHTML = mineHeading + '<div class="fc-mine-card">' + listHtml + mineBackButton() + '</div>';
          mineLoaded = true;
          mineLoading = false;
        })
        .catch(function () {
          mineLoading = false;
          mine.innerHTML = mineHeading + '<div class="fc-mine-card"><p>Не удалось загрузить ваши турниры. Попробуйте обновить страницу.</p>' + mineBackButton() + '</div>';
        });
    }
    function selectTab(name) {
      container.classList.toggle('fc-tab-mine', name === 'mine');
      Array.prototype.forEach.call(tabs.querySelectorAll('[data-fc-tab]'), function (tab) {
        var active = tab.getAttribute('data-fc-tab') === name;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
    }
    tabs.addEventListener('click', function (event) {
      var tab = event.target.closest('[data-fc-tab]');
      if (tab) {
        var name = tab.getAttribute('data-fc-tab');
        selectTab(name);
        if (name === 'mine') loadMine();
      }
    });
    mine.addEventListener('click', function (event) {
      if (event.target.closest('.fc-back-overview')) selectTab('overview');
    });
    state.tournaments = { container: container, tabs: tabs, mine: mine };
  }

  function enhanceTopNavigation(main) {
    var container = main.querySelector('.container.pt-3');
    if (!container || container.querySelector('.fc-top-tabs')) return;
    var path = location.pathname || '';
    var isTeamRanking = document.documentElement.classList.contains('vscl-ranking-page') || /^\/(?:stats-team|stats\/team)\/ranking(?:\/|$)/.test(path);
    var isPlayers = /^\/stats\/ranking(?:\/|$)/.test(path) || /^\/stats\/top(?:\/|$)/.test(path);
    var isPredictions = /^\/prediction(?:\/|$)/.test(path);
    if (!isTeamRanking && !isPlayers && !isPredictions) return;
    var tabs = document.createElement('nav');
    tabs.className = 'fc-top-tabs';
    tabs.setAttribute('aria-label', 'Разделы рейтингов');
    var items = [
      ['Команды', '/stats-team/ranking', isTeamRanking],
      ['Игроки', '/stats/top', isPlayers],
      ['Прогнозисты', '/prediction', isPredictions]
    ];
    tabs.innerHTML = items.map(function (item) {
      return '<a class="fc-top-tab' + (item[2] ? ' is-active' : '') + '"' + (item[2] ? ' aria-current="page"' : '') + ' href="' + item[1] + '">' + item[0] + '</a>';
    }).join('');
    container.insertBefore(tabs, container.firstChild);
  }

  function build() {
    if (state.built || !document.body || !isVerticalTheme()) return;
    if (document.getElementById('vscl-vertical-sidebar')) return;
    var sidebar = buildSidebar();
    var main = document.createElement('div');
    main.id = 'vscl-vertical-main';
    var movable = Array.prototype.slice.call(document.body.children).filter(function (node) {
      if (node === sidebar || node === main || node === state.gameMenu) return false;
      if (/^(SCRIPT|STYLE|LINK|NOSCRIPT|TEMPLATE)$/.test(node.tagName)) return false;
      if (node.matches && node.matches('header, .modal, .modal-backdrop, .swal2-container, .tooltip, .popover')) return false;
      return true;
    });
    if (movable.length) document.body.insertBefore(main, movable[0]);
    else document.body.appendChild(main);
    movable.forEach(function (node) {
      state.moved.push({ node: node, parent: node.parentNode, next: node.nextSibling });
      main.appendChild(node);
    });
    document.body.insertBefore(sidebar, main);
    state.sidebar = sidebar;
    state.main = main;
    state.built = true;
    document.documentElement.classList.add('vscl-vertical-shell');
    enhanceTournaments(main);
    enhanceTopNavigation(main);
    document.documentElement.classList.add('vscl-vertical-ready');
    document.documentElement.classList.toggle('vscl-vertical-dmv', isDmvPage());
    window.setTimeout(refreshUserWidget, 500);
    window.setTimeout(refreshUserWidget, 1600);
    window.setTimeout(loadRemoteVcoin, 400);
    window.setTimeout(loadRemoteAvatar, 350);
  }

  function teardown() {
    if (!state.built) {
      if (document.documentElement.classList.contains('vscl-vertical-shell')) document.documentElement.classList.remove('vscl-vertical-shell');
      document.documentElement.classList.remove('vscl-vertical-ready');
      document.documentElement.classList.remove('vscl-vertical-dmv');
      return;
    }
    if (state.adminButton && state.adminButtonParent) {
      try {
        var abNext = state.adminButtonNext && state.adminButtonNext.parentNode === state.adminButtonParent ? state.adminButtonNext : null;
        state.adminButtonParent.insertBefore(state.adminButton, abNext);
      } catch (error) {}
    }
    if (state.gameMenu && state.gameMenuParent) {
      try {
        state.gameMenu.classList.remove('show', 'fc-game-menu');
        state.gameMenu.style.removeProperty('left');
        state.gameMenu.style.removeProperty('top');
        state.gameMenu.style.removeProperty('position');
        var gmNext = state.gameMenuNext && state.gameMenuNext.parentNode === state.gameMenuParent ? state.gameMenuNext : null;
        state.gameMenuParent.insertBefore(state.gameMenu, gmNext);
      } catch (error) {}
    }
    if (state.gameContext && state.gameParent) {
      try {
        var restoredLink = state.gameContext.querySelector('.nav-link');
        var gameNameLabel = restoredLink && restoredLink.querySelector('.fc-game-name');
        if (gameNameLabel) gameNameLabel.parentNode.removeChild(gameNameLabel);
        if (restoredLink) {
          delete restoredLink.dataset.fcGameBound;
          if (state.gameAriaExpanded === null) restoredLink.removeAttribute('aria-expanded');
          else restoredLink.setAttribute('aria-expanded', state.gameAriaExpanded);
        }
        var next = state.gameNext && state.gameNext.parentNode === state.gameParent ? state.gameNext : null;
        state.gameParent.insertBefore(state.gameContext, next);
      } catch (error) {}
    }
    for (var i = state.moved.length - 1; i >= 0; i--) {
      var record = state.moved[i];
      try {
        var nextNode = record.next && record.next.parentNode === record.parent ? record.next : null;
        record.parent.insertBefore(record.node, nextNode);
      } catch (error) {}
    }
    if (state.sidebar && state.sidebar.parentNode) state.sidebar.parentNode.removeChild(state.sidebar);
    if (state.main && state.main.parentNode) state.main.parentNode.removeChild(state.main);
    document.documentElement.classList.remove('vscl-vertical-shell', 'vscl-vertical-ready', 'vscl-vertical-dmv');
    state = {
      built: false, sidebar: null, main: null, moved: [], gameContext: null,
      gameParent: null, gameNext: null, gameAriaExpanded: null, gameMenu: null, gameMenuParent: null, gameMenuNext: null,
      adminButton: null, adminButtonParent: null, adminButtonNext: null,
      tournaments: null, scheduled: false, vcoinFetched: false, avatarFetched: false
    };
  }

  function scheduleSync() {
    if (state.scheduled) return;
    state.scheduled = true;
    setTimeout(function () { state.scheduled = false; sync(); }, 0);
    setTimeout(function () {
      if (isVerticalTheme() && !document.documentElement.classList.contains('vscl-vertical-ready')) {
        document.documentElement.classList.add('vscl-vertical-ready');
      }
    }, 1200);
  }
  function sync() {
    if (isVerticalTheme()) { build(); }
    else teardown();
  }
  function applySettings(next) {
    var wasActive = isVerticalTheme();
    settings = normalizeSettings(next);
    var nowActive = isVerticalTheme();
    if (wasActive && !nowActive) teardown();
    else if (nowActive && !wasActive) scheduleSync();
  }

  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    try {
      chrome.runtime.onMessage.addListener(function (message) {
        if (message && typeof message === 'object' && message.type === MESSAGE_SET) applySettings(message.settings);
      });
    } catch (error) {}
  }
  window.addEventListener('storage', function (event) {
    if (event.key === SETTINGS_KEY) applySettings(readLocalSettings());
  });
  document.addEventListener('click', function (event) {
    if (!state.built || !event.target.closest) return;
    var userTrigger = event.target.closest('#vscl-vertical-sidebar .fc-user-trigger');
    if (userTrigger) { toggleUserMenu(userTrigger); return; }
    if (event.target.closest('.fc-game-menu')) return;
    if (!event.target.closest('#vscl-vertical-sidebar .fc-game-slot')) closeGameMenu();
    if (!event.target.closest('#vscl-vertical-sidebar .fc-user')) closeUserMenus();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { closeGameMenu(); closeUserMenus(); }
    else if ((event.key === 'Enter' || event.key === ' ') && event.target && event.target.classList && event.target.classList.contains('fc-user-trigger')) {
      event.preventDefault();
      toggleUserMenu(event.target);
    }
  });
  window.addEventListener('resize', function () { closeGameMenu(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { if (isVerticalTheme()) scheduleSync(); }, { once: true });
  else if (isVerticalTheme()) scheduleSync();
})();
