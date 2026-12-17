<p align="center">
  <img src="icons/icon128.png" width="120" alt="VSCL-Enhancer">
</p>

<h1 align="center">VSCL-Enhancer</h1>

<p align="center">
  Расширение для браузера для VSCL.RU: обновлённый дизайн, утилиты и быстрые действия.<br>
  Панель управления с включением функций на лету — без перезагрузки вкладки.
</p>

<p align="center">
  <a href="../../releases/latest"><img src="https://img.shields.io/github/v/release/r3dri/VSCL-Enhancer?style=flat-square" alt="Release"></a>
  <img src="https://img.shields.io/badge/manifest-v3-28a745?style=flat-square" alt="Manifest V3">
  <img src="https://img.shields.io/badge/браузеры-Chromium-ffc107?style=flat-square" alt="Chromium">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-28a745?style=flat-square" alt="MIT"></a>
  <a href="https://github.com/r3dri/VSCL-Enhancer"><img src="https://img.shields.io/badge/github-репозиторий-181717?style=flat-square" alt="GitHub"></a>
</p>

## Возможности

- **Обновлённый дизайн**: новые шрифты (Manrope и Unbounded, встроены в расширение), карточки, таблицы, баннеры и статистика VSCL.RU.
- **Панель управления**: главный переключатель энчансера и отдельные функции, сброс настроек к значениям по умолчанию.
- **Применение на лету**: настройки подхватываются на открытых вкладках VSCL.RU без перезагрузки.
- **Утилиты**: переход на главную VSCL.RU, перезагрузка активной вкладки с обходом кэша.
- **Без лишних запросов**: шрифты вшиты в расширение, сторонние серверы не используются.

## Установка

Расширение не опубликовано в магазине и устанавливается вручную в режиме разработчика:

1. Скачайте архив расширения со страницы [Releases](../../releases/latest) (файл `VSCL-Enhancer-vX.Y.Z.zip`) и распакуйте его. Альтернатива — кнопка **Code → Download ZIP** на [GitHub](https://github.com/r3dri/VSCL-Enhancer) или `git clone`.
2. Откройте страницу расширений браузера: `chrome://extensions/`, `edge://extensions/`, `brave://extensions/`, `opera://extensions/` или `browser://extensions/` в Яндекс Браузере.
3. Включите **Режим разработчика** (Developer mode).
4. Нажмите **Загрузить распакованное расширение** (Load unpacked) и выберите папку с `manifest.json`.
5. Откройте или обновите вкладку [VSCL.RU](https://www.vscl.ru/) — стили применятся автоматически.

> Расширение рассчитано на Chromium-браузеры. В Firefox может потребоваться дополнительная сборка манифеста.

## Использование

Нажмите на иконку VSCL-Enhancer на панели браузера, чтобы открыть панель управления.

| Вкладка | Что внутри |
|---|---|
| Функции | главный переключатель энчансера и отдельные функции |
| Утилиты | открыть главную VSCL.RU, сбросить настройки |
| О расширении | ссылки на автора и исходный код |

Кнопка **Перезагрузить** внизу панели перезагружает активную вкладку с обходом кэша.

## Установка после обновления

После изменений в файлах нажмите кнопку обновления (⟳) у VSCL-Enhancer на странице расширений и перезагрузите вкладку VSCL.RU. Версия берётся из `manifest.json` и показывается в панели управления.

## Как это работает

- `manifest.json` подключает `inject.js` на страницы `vscl.ru` и `www.vscl.ru` (HTTP и HTTPS) при `document_start`.
- Скрипт внедряет в `<head>` тег `<style id="vscl-light-refresh">`; `MutationObserver` возвращает его на место, если сайт удаляет тег.
- Настройки лежат в `localStorage` сайта под ключом `vsclEnhancerSettings` и синхронизируются между вкладками.
- Панель управления общается с контент-скриптом сообщениями `vscl:get-settings` и `vscl:set-settings`.

## Структура проекта

| Файл | Назначение |
|---|---|
| `manifest.json` | Манифест расширения (Manifest V3) |
| `inject.js` | Контент-скрипт: стили, настройки, синхронизация |
| `popup.html` | Разметка панели управления |
| `popup.css`, `popup-fonts.css` | Стили и шрифты панели |
| `popup.js` | Логика панели управления |
| `icons/` | Иконки расширения (16, 32, 48, 128 px) |

## Лицензия

[MIT](LICENSE)
