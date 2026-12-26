(() => {
  'use strict';

  const FEATURES = [
    {
      id: 'redesign',
      section: 'design',
      sectionTitle: 'Оформление',
      title: 'Обновленный дизайн',
      description: 'Новый интерфейс VSCL.RU: шрифты, карточки, таблицы, баннеры и статистика.',
      icon: 'palette'
    },
    {
      id: 'statsWidget',
      section: 'stats',
      sectionTitle: 'Статистика',
      title: 'MVP-виджет статистики',
      description: 'Сводка лучших игроков над таблицей результатов по картам.',
      icon: 'chart'
    },
    {
      id: 'bracketHighlight',
      section: 'match',
      sectionTitle: 'Матчи',
      title: 'Подсветка моих матчей',
      description: 'Матчи с вашей командой выделяются в сетке; есть режим «Мой путь».',
      icon: 'user'
    },
    {
      id: 'homeMatchWidget',
      section: 'match',
      sectionTitle: 'Матчи',
      title: 'Виджет матча на главной',
      description: 'Блок над новостями с вашим текущим матчем: LIVE или предстоящий.',
      icon: 'sparkles'
    },
    {
      id: 'playerProfile',
      section: 'stats',
      sectionTitle: 'Статистика',
      title: 'Частые соперники в профиле',
      description: 'Вкладка с командами-соперниками рядом с тиммейтами на странице игрока.',
      icon: 'user'
    },
    {
      id: 'dotaReplay',
      section: 'dota',
      sectionTitle: 'Dota 2',
      title: '2D-реплей Dota 2',
      description: 'Кнопка на матчах VSCL и Dotabuff открывает карту с реальными позициями героев, таймлайном и событиями.',
      icon: 'sparkles'
    }
  ];

  const SETTINGS_KEY = 'vsclEnhancerSettings';
  const MESSAGE_GET = 'vscl:get-settings';
  const MESSAGE_SET = 'vscl:set-settings';

  function makeDefaults() {
    const features = {};
    for (const feature of FEATURES) features[feature.id] = true;
    return { enabled: true, theme: 'classic', features };
  }

  function normalizeSettings(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const sourceFeatures = source.features && typeof source.features === 'object' ? source.features : {};
    const features = {};
    for (const feature of FEATURES) {
      features[feature.id] = sourceFeatures[feature.id] !== false;
    }
    return {
      enabled: source.enabled !== false,
    theme: source.theme && source.theme !== 'classic' ? 'vertical' : 'classic',
      features
    };
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[char]));
  }

  const masterInput = document.getElementById('master-enabled');
  const masterLabel = document.getElementById('master-label');
  const featureList = document.getElementById('feature-list');
  const themeSwitch = document.getElementById('theme-switch');
  const offNote = document.getElementById('off-note');
  const content = document.getElementById('content');
  const toast = document.getElementById('toast');

  let settings = normalizeSettings(makeDefaults());
  let toastTimer = null;
  let settingsTouched = false;

  function buildFeatureList() {
    const sections = [];
    for (const feature of FEATURES) {
      let section = sections.find((item) => item.id === feature.section);
      if (!section) {
        section = { id: feature.section, title: feature.sectionTitle, features: [] };
        sections.push(section);
      }
      section.features.push(feature);
    }

    featureList.innerHTML = sections.map((section) => `
      <section class="feature-section" data-section="${section.id}">
        <div class="section-head">
          <span class="section-label">${escapeHtml(section.title)}</span>
          <span class="section-count" data-section-count="${section.id}"></span>
        </div>
        <div class="feature-card">
          ${section.features.map((feature) => `
            <label class="feature-row">
              <span class="feature-icon" aria-hidden="true">
                <svg class="icon"><use href="#icon-${feature.icon}"></use></svg>
              </span>
              <span class="feature-copy">
                <span class="feature-title">${escapeHtml(feature.title)}</span>
                <span class="feature-desc">${escapeHtml(feature.description)}</span>
              </span>
              <input class="switch-input" type="checkbox" role="switch" data-feature="${feature.id}" aria-label="${escapeHtml(feature.title)}">
              <span class="switch" aria-hidden="true"></span>
            </label>
          `).join('')}
        </div>
      </section>
    `).join('');
  }

  function render() {
    const off = !settings.enabled;
    document.body.classList.toggle('is-off', off);
    masterInput.checked = settings.enabled;
    masterLabel.textContent = settings.enabled ? 'Включено' : 'Отключено';
    offNote.hidden = settings.enabled;
    if (themeSwitch) {
      const themeDisabled = off || settings.features.redesign === false;
      for (const option of themeSwitch.querySelectorAll('[data-theme]')) {
        const selected = option.dataset.theme === settings.theme;
        option.classList.toggle('is-active', selected);
        option.setAttribute('aria-pressed', String(selected));
        option.disabled = themeDisabled;
      }
    }

    for (const input of featureList.querySelectorAll('[data-feature]')) {
      const id = input.dataset.feature;
      input.checked = settings.features[id] !== false;
      input.disabled = off;
      const row = input.closest('.feature-row');
      if (row) row.classList.toggle('is-disabled', off);
    }

    for (const count of featureList.querySelectorAll('[data-section-count]')) {
      const sectionId = count.dataset.sectionCount;
      const items = FEATURES.filter((feature) => feature.section === sectionId);
      const activeItems = items.filter((feature) => settings.features[feature.id] !== false).length;
      count.textContent = `${activeItems} из ${items.length}`;
    }
  }

  function readCache() {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      return raw ? normalizeSettings(JSON.parse(raw)) : null;
    } catch (error) {
      return null;
    }
  }

  function writeCache(value) {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(value));
    } catch (error) {
      // Popup still works for the current session if extension storage is unavailable.
    }
  }

  function queryTabs(queryInfo) {
    return new Promise((resolve) => {
      if (!chrome.tabs || !chrome.tabs.query) {
        resolve([]);
        return;
      }
      try {
        chrome.tabs.query(queryInfo, (tabs) => {
          if (chrome.runtime.lastError) {
            resolve([]);
            return;
          }
          resolve(tabs || []);
        });
      } catch (error) {
        resolve([]);
      }
    });
  }

  function sendToTab(tabId, message) {
    return new Promise((resolve) => {
      if (typeof tabId !== 'number' || !chrome.tabs || !chrome.tabs.sendMessage) {
        resolve(null);
        return;
      }
      try {
        chrome.tabs.sendMessage(tabId, message, (response) => {
          if (chrome.runtime.lastError) {
            resolve(null);
            return;
          }
          resolve(response || null);
        });
      } catch (error) {
        resolve(null);
      }
    });
  }

  async function loadSettings() {
    const activeTabs = await queryTabs({ active: true, currentWindow: true });
    const activeTab = activeTabs.find((tab) => typeof tab.id === 'number');
    if (!activeTab) return;

    const response = await sendToTab(activeTab.id, { type: MESSAGE_GET });
    if (response && response.stored && !settingsTouched) {
      settings = normalizeSettings(response.settings);
      writeCache(settings);
      render();
      return;
    }

    if (response && !settingsTouched) {
      await sendToTab(activeTab.id, { type: MESSAGE_SET, settings });
    }
  }

  function saveSettings() {
    writeCache(settings);
    return queryTabs({}).then((tabs) => Promise.all(
      tabs
        .filter((tab) => typeof tab.id === 'number')
        .map((tab) => sendToTab(tab.id, { type: MESSAGE_SET, settings }))
    ));
  }

  function setTab(name) {
    for (const tab of document.querySelectorAll('.tab')) {
      const selected = tab.dataset.tab === name;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    for (const panel of document.querySelectorAll('.tab-panel')) {
      panel.hidden = panel.id !== `panel-${name}`;
    }
    content.scrollTop = 0;
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 1700);
  }

  function setVersion() {
    const version = chrome.runtime.getManifest().version;
    const headerVersion = document.getElementById('header-version');
    const aboutVersion = document.getElementById('about-version');
    if (headerVersion) headerVersion.textContent = `v${version}`;
    if (aboutVersion) aboutVersion.textContent = version;
  }

  async function resetSettings() {
    settingsTouched = true;
    settings = normalizeSettings(makeDefaults());
    render();
    saveSettings();
    showToast('Настройки сброшены');
  }

  function reloadActiveTab(button) {
    if (button.disabled) return;
    button.disabled = true;
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (chrome.runtime.lastError) {
        window.close();
        return;
      }
      const tab = tabs && tabs[0];
      if (!tab || typeof tab.id !== 'number') {
        window.close();
        return;
      }
      chrome.tabs.reload(tab.id, { bypassCache: true }, () => {
        window.close();
      });
    });
  }

  function bindEvents() {
    masterInput.addEventListener('change', () => {
      settingsTouched = true;
      settings.enabled = masterInput.checked;
      render();
      saveSettings();
    });

    featureList.addEventListener('change', (event) => {
      const input = event.target.closest('input[data-feature]');
      if (!input || input.disabled) return;
      settingsTouched = true;
      settings.features[input.dataset.feature] = input.checked;
      render();
      saveSettings();
    });

    if (themeSwitch) {
      themeSwitch.addEventListener('click', (event) => {
        const option = event.target.closest('[data-theme]');
        if (!option || option.disabled) return;
        settingsTouched = true;
        settings.theme = option.dataset.theme === 'vertical' ? 'vertical' : 'classic';
        render();
        saveSettings();
      });
    }

    const tabs = Array.from(document.querySelectorAll('.tab'));
    for (const tab of tabs) {
      tab.addEventListener('click', () => setTab(tab.dataset.tab));
      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const currentIndex = tabs.indexOf(tab);
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        const next = tabs[(currentIndex + direction + tabs.length) % tabs.length];
        setTab(next.dataset.tab);
        next.focus();
      });
    }

    document.addEventListener('click', (event) => {
      const action = event.target.closest('[data-action]');
      if (!action) return;
      if (action.dataset.action === 'reload') reloadActiveTab(action);
      if (action.dataset.action === 'reset') resetSettings();
    });
  }

  buildFeatureList();
  bindEvents();
  setVersion();
  settings = readCache() || settings;
  render();
  loadSettings();
})();
