// VSCL-Enhancer: redesigned player profile (uses the global redesign toggle)
(function () {
  'use strict';

  var SETTINGS_KEY = 'vsclEnhancerSettings';
  var STYLE_ID = 'vscl-player-redesign-style';
  var PAGE_CLASS = 'vscl-player-page';
  var TEAM_PAGE_CLASS = 'vscl-team-page';
  var SETTINGS_PAGE_CLASS = 'vscl-settings-page';
  var RANKING_PAGE_CLASS = 'vscl-ranking-page';
  var MATCH_PAGE_CLASS = 'vscl-match-page';
  var TOURNAMENT_STATS_PAGE_CLASS = 'vscl-tournament-stats-page';
  var STAGE_PAGE_CLASS = 'vscl-stage-page';
  var FILTERS_PAGE_CLASS = 'vscl-filters-page';
  var EVENTS_PAGE_CLASS = 'vscl-events-page';
  var HOME_PAGE_CLASS = 'vscl-home-page';
  var TOP_PLAYERS_PAGE_CLASS = 'vscl-top-players-page';
  var MESSAGE_SET = 'vscl:set-settings';

  var css = [
    'html.vscl-player-page .row.h-100 {',
    '  display: grid;',
    '  grid-template-columns: 300px minmax(0, 1fr);',
    '  align-items: start;',
    '  gap: 22px;',
    '  margin: 0;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-3,',
    'html.vscl-player-page .row.h-100 > .col-9 {',
    '  width: auto;',
    '  max-width: none;',
    '  flex: none;',
    '  padding: 0;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-3 {',
    '  padding: 18px;',
    '  background: #fff;',
    '  border: 1px solid rgba(13, 19, 33, .08);',
    '  border-radius: 20px;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 10px 28px rgba(13, 19, 33, .06);',
    '}',
    'html.vscl-player-page .row.h-100 > .col-3 > img.w-100.border {',
    '  display: block;',
    '  width: 100% !important;',
    '  aspect-ratio: 1 / 1;',
    '  object-fit: cover;',
    '  border: 0 !important;',
    '  border-radius: 16px !important;',
    '  box-shadow: 0 12px 28px rgba(13, 19, 33, .14);',
    '}',
    'html.vscl-player-page .row.h-100 > .col-3 > h1.py-2 {',
    '  margin: 14px 0 12px !important;',
    '  padding: 0 !important;',
    '  color: var(--vs-ink);',
    '  line-height: 1.15;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-3 > h1 > span:first-child {',
    '  color: var(--vs-ink);',
    '  font: 800 24px/1.15 var(--vs-display) !important;',
    '  letter-spacing: -.03em;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-3 > h1 > span:last-child {',
    '  margin-top: 3px;',
    '  color: #414c61;',
    '  font: 600 17px/1.35 var(--vs-body) !important;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-3 > .list-group {',
    '  margin-top: 4px;',
    '  overflow: hidden;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 12px !important;',
    '  background: #f8fafc !important;',
    '  box-shadow: none !important;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-3 > .list-group > .list-group-item {',
    '  padding: 9px 11px !important;',
    '  color: var(--vs-muted);',
    '  background: transparent !important;',
    '  border-color: rgba(13, 19, 33, .07) !important;',
    '  font-size: 12px;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-3 > .list-group > .list-group-item strong { color: var(--vs-ink); font-weight: 700; }',
    'html.vscl-player-page .row.h-100 > .col-3 > .list-group > .list-group-item a { color: var(--vs-accent-2); font-weight: 700; }',
    'html.vscl-player-page .row.h-100 > .col-9 > .card.h-100 {',
    '  height: auto !important;',
    '  overflow: hidden;',
    '  background: #fff;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 20px !important;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 10px 28px rgba(13, 19, 33, .06) !important;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-header.bg-white {',
    '  padding: 10px 14px !important;',
    '  background: #fff !important;',
    '  border-bottom: 1px solid rgba(13, 19, 33, .08) !important;',
    '}',
    'html.vscl-player-page .nav-tabs.card-header-tabs {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 4px;',
    '  width: 100%;',
    '  margin: 0 !important;',
    '  padding: 0 !important;',
    '  flex-wrap: nowrap;',
    '  border-bottom: 0 !important;',
    '}',
    'html.vscl-player-page .nav-tabs.card-header-tabs .nav-item { display: flex; flex: 1 1 0; min-width: 0; }',
    'html.vscl-player-page .nav-tabs.card-header-tabs .nav-link {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  width: 100%;',
    '  min-height: 38px;',
    '  padding: 9px 12px !important;',
    '  color: var(--vs-muted) !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 8px !important;',
    '  font: 700 12px/1.2 var(--vs-body) !important;',
    '  white-space: nowrap;',
    '  transition: background .16s ease, color .16s ease, box-shadow .16s ease;',
    '}',
    'html.vscl-player-page .nav-tabs.card-header-tabs .nav-link:hover {',
    '  color: var(--vs-accent) !important;',
    '  background: rgba(15, 52, 96, .06) !important;',
    '}',
    'html.vscl-player-page .nav-tabs.card-header-tabs .nav-link.active {',
    '  color: #fff !important;',
    '  background: linear-gradient(120deg, var(--vs-accent) 0%, var(--vs-accent-2) 60%, var(--vs-blue) 100%) !important;',
    '  box-shadow: 0 4px 12px rgba(15, 52, 96, .22) !important;',
    '}',
    'html.vscl-player-page .nav-tabs.card-header-tabs .nav-link.disabled { opacity: .45; }',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body.px-0 {',
    '  padding: 14px 16px 18px !important;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body {',
    '  padding: 16px 18px 20px !important;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile > .card {',
    '  margin: 0 0 14px;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 0 !important;',
    '  box-shadow: none !important;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile > .card > .card-header {',
    '  margin: 0;',
    '  padding: 14px 16px !important;',
    '  background: linear-gradient(120deg, rgba(15, 52, 96, .055), rgba(58, 160, 232, .075)) !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 16px !important;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile > .card > .card-header h5 {',
    '  color: var(--vs-ink);',
    '  font: 800 15px/1.25 var(--vs-display) !important;',
    '  letter-spacing: -.02em;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile > .card > .card-header .list-unstyled { margin-top: 4px !important; }',
    'html.vscl-player-page .accordion#accordionProfile > .card > .card-header .list-unstyled li {',
    '  color: var(--vs-muted);',
    '  font-size: 11px;',
    '}',
    'html.vscl-player-page .badge-wl { padding: 5px 7px; border-radius: 6px; font-size: 10px; font-weight: 800; }',
    'html.vscl-player-page .badge-wl.badge-success { color: #0d7a3e !important; background: rgba(18, 161, 80, .12) !important; }',
    'html.vscl-player-page .badge-wl.badge-danger { color: #c9352c !important; background: rgba(239, 62, 47, .12) !important; }',
    'html.vscl-player-page .accordion#accordionProfile > .card > .collapse > .card-body {',
    '  padding: 16px 2px 2px !important;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .row.mb-3 > .col > .card {',
    '  background: #f8fafc !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 14px !important;',
    '  box-shadow: none !important;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .row.mb-3 > .col > .card .card-body { padding: 12px 14px !important; }',
    'html.vscl-player-page .accordion#accordionProfile .row.mb-3 > .col > .card p {',
    '  margin-bottom: 2px;',
    '  color: var(--vs-ink);',
    '  font: 800 16px/1.2 var(--vs-display) !important;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .row.mb-3 > .col > .card small {',
    '  color: var(--vs-muted);',
    '  font-size: 10px;',
    '  font-weight: 600;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .row.mb-3 > .col:nth-child(1) > .card p { color: #12a150; }',
    'html.vscl-player-page .accordion#accordionProfile .row.mb-3 > .col:nth-child(2) > .card p { color: #6b7385; }',
    'html.vscl-player-page .accordion#accordionProfile .row.mb-3 > .col:nth-child(3) > .card p { color: #ef3e2f; }',
    'html.vscl-player-page .accordion#accordionProfile .card-body h5.card-title {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 8px;',
    '  margin: 20px 0 10px !important;',
    '  color: var(--vs-muted) !important;',
    '  font: 800 11px/1.3 var(--vs-body) !important;',
    '  letter-spacing: .08em;',
    '  text-transform: uppercase;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .card-body h5.card-title::before {',
    '  content: "";',
    '  width: 7px;',
    '  height: 7px;',
    '  flex: 0 0 auto;',
    '  border-radius: 50%;',
    '  background: var(--vs-blue);',
    '  box-shadow: 0 0 0 3px rgba(58, 160, 232, .14);',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .card-body > .mb-3 > a.list-group-item {',
    '  display: flex !important;',
    '  align-items: center;',
    '  gap: 10px;',
    '  margin: 0 0 8px !important;',
    '  padding: 10px 12px !important;',
    '  color: var(--vs-ink) !important;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 12px !important;',
    '  box-shadow: none !important;',
    '  transition: background .16s ease, border-color .16s ease, box-shadow .16s ease, transform .16s ease;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .card-body > .mb-3 > a.list-group-item:hover {',
    '  background: #f7fbff !important;',
    '  border-color: rgba(58, 160, 232, .45) !important;',
    '  box-shadow: 0 6px 16px rgba(15, 52, 96, .06) !important;',
    '  transform: translateY(-1px);',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .card-body > .mb-3 > a.list-group-item img {',
    '  width: 38px !important;',
    '  height: 38px !important;',
    '  object-fit: cover;',
    '  border-radius: 10px !important;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .card-body > .mb-3 > .list-group {',
    '  display: flex;',
    '  flex-direction: column;',
    '  gap: 8px;',
    '  background: transparent !important;',
    '  box-shadow: none !important;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .card-body > .mb-3 > .list-group > a.list-group-item {',
    '  margin: 0 !important;',
    '  padding: 11px 12px !important;',
    '  color: var(--vs-ink) !important;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 12px !important;',
    '  box-shadow: none !important;',
    '  transition: background .16s ease, border-color .16s ease, box-shadow .16s ease;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .card-body > .mb-3 > .list-group > a.list-group-item:hover {',
    '  background: #f7fbff !important;',
    '  border-color: rgba(58, 160, 232, .45) !important;',
    '  box-shadow: 0 6px 16px rgba(15, 52, 96, .06) !important;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .card-body > .mb-3 > .list-group > a.list-group-item img.rounded-circle {',
    '  width: 40px !important;',
    '  height: 40px !important;',
    '  border-radius: 12px !important;',
    '  object-fit: cover;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .card-body > .mb-3 > .row { row-gap: 12px; }',
    'html.vscl-player-page .accordion#accordionProfile .card-body > .mb-3 > .row > .col-3 .card {',
    '  overflow: hidden;',
    '  background: #f8fafc !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 16px !important;',
    '  box-shadow: none !important;',
    '  transition: transform .16s ease, box-shadow .16s ease, border-color .16s ease;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .card-body > .mb-3 > .row > .col-3 .card:hover {',
    '  border-color: rgba(58, 160, 232, .4) !important;',
    '  box-shadow: 0 10px 22px rgba(15, 52, 96, .08) !important;',
    '  transform: translateY(-2px);',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .card-body > .mb-3 > .row > .col-3 .card img {',
    '  display: block;',
    '  width: 100% !important;',
    '  height: auto !important;',
    '  aspect-ratio: 1 / 1;',
    '  object-fit: cover;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .card-body > .mb-3 > .row > .col-3 .card .card-body {',
    '  padding: 10px 8px !important;',
    '  text-align: center;',
    '}',
    'html.vscl-player-page .accordion#accordionProfile .card-body > .mb-3 > .row > .col-3 .card .card-body a {',
    '  color: var(--vs-ink) !important;',
    '  font: 700 12px/1.2 var(--vs-body) !important;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-header.bg-white.p-0 {',
    '  padding: 0 !important;',
    '  background: #fff !important;',
    '  border-bottom: 1px solid rgba(13, 19, 33, .08) !important;',
    '}',
    'html.vscl-player-page .nav-justified.nav-underline {',
    '  display: flex;',
    '  gap: 4px;',
    '  padding: 8px 14px;',
    '  margin: 0 !important;',
    '  border: 0 !important;',
    '  list-style: none;',
    '}',
    'html.vscl-player-page .nav-justified.nav-underline .nav-item { flex: 1 1 0; min-width: 0; }',
    'html.vscl-player-page .nav-justified.nav-underline .nav-link {',
    '  position: relative;',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  min-height: 34px;',
    '  padding: 7px 10px !important;',
    '  color: var(--vs-muted) !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 8px !important;',
    '  font: 700 11px/1.2 var(--vs-body) !important;',
    '  white-space: nowrap;',
    '  transition: background .16s ease, color .16s ease;',
    '}',
    'html.vscl-player-page .nav-justified.nav-underline .nav-link:hover {',
    '  color: var(--vs-accent) !important;',
    '  background: rgba(15, 52, 96, .06) !important;',
    '}',
    'html.vscl-player-page .nav-justified.nav-underline .nav-link.active {',
    '  color: var(--vs-accent) !important;',
    '  background: rgba(15, 52, 96, .08) !important;',
    '}',
    'html.vscl-player-page .nav-justified.nav-underline .nav-link.active::after {',
    '  content: "";',
    '  position: absolute;',
    '  left: 12px;',
    '  right: 12px;',
    '  bottom: 2px;',
    '  height: 2px;',
    '  border-radius: 2px;',
    '  background: var(--vs-blue);',
    '}',
    'html.vscl-player-page .stats-groups { display: grid; gap: 12px; margin: 0; }',
    'html.vscl-player-page .stats-group {',
    '  display: grid;',
    '  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));',
    '  gap: 10px;',
    '  margin: 0;',
    '  padding: 0;',
    '  list-style: none;',
    '  border: 0 !important;',
    '}',
    'html.vscl-player-page .stats-group-item {',
    '  flex: none !important;',
    '  min-width: 0;',
    '  min-height: 112px;',
    '  display: flex;',
    '  flex-direction: column;',
    '  align-items: center;',
    '  justify-content: center;',
    '  padding: 14px 10px !important;',
    '  background: #f8fafc !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 14px !important;',
    '  text-align: center;',
    '}',
    'html.vscl-player-page .stats-group-item h4 {',
    '  margin: 0;',
    '  color: var(--vs-ink);',
    '  font: 800 22px/1.15 var(--vs-display) !important;',
    '  letter-spacing: -.03em;',
    '}',
    'html.vscl-player-page .stats-group-item > span {',
    '  margin-top: 6px;',
    '  color: var(--vs-muted) !important;',
    '  font: 700 10px/1.3 var(--vs-body) !important;',
    '  letter-spacing: .03em;',
    '  text-transform: uppercase;',
    '}',
    'html.vscl-player-page .stats-group-item .text-muted { color: var(--vs-muted) !important; }',
    'html.vscl-player-page .stats-group-item canvas { max-width: 100%; }',
    'html.vscl-player-page .card-body > .row .card-title,',
    'html.vscl-player-page .card-body > .card-title {',
    '  margin-bottom: 10px;',
    '  color: var(--vs-ink) !important;',
    '  font: 800 13px/1.3 var(--vs-display) !important;',
    '}',
    'html.vscl-player-page .card-body > .row .list-group {',
    '  margin-bottom: 0;',
    '  overflow: hidden;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 12px !important;',
    '  box-shadow: none !important;',
    '}',
    'html.vscl-player-page .card-body > .row .list-group .list-group-item {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: space-between;',
    '  padding: 9px 12px !important;',
    '  color: var(--vs-ink);',
    '  background: #fff !important;',
    '  border-color: rgba(13, 19, 33, .07) !important;',
    '  font-size: 12px;',
    '}',
    'html.vscl-player-page .card-body > .row .list-group .list-group-item .badge {',
    '  min-width: 42px;',
    '  padding: 4px 8px;',
    '  color: var(--vs-accent);',
    '  background: rgba(15, 52, 96, .07);',
    '  border-radius: 6px;',
    '  font: 800 11px/1.2 var(--vs-body);',
    '  text-align: right;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body > table.table {',
    '  margin: 0;',
    '  border-collapse: separate;',
    '  border-spacing: 0;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body > table.table thead th {',
    '  padding: 10px 12px;',
    '  color: var(--vs-muted);',
    '  background: transparent;',
    '  border-bottom: 1px solid rgba(13, 19, 33, .08);',
    '  font: 800 10px/1.3 var(--vs-body);',
    '  letter-spacing: .04em;',
    '  text-transform: uppercase;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body > table.table tbody td {',
    '  padding: 10px 12px;',
    '  color: var(--vs-ink);',
    '  border-bottom: 1px solid rgba(13, 19, 33, .07);',
    '  font-size: 12px;',
    '  vertical-align: middle;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body > table.table tbody tr:last-child td { border-bottom: 0; }',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body > table.table tbody tr:hover { background: #f7fbff; }',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body > table.table img.rounded {',
    '  width: 32px !important;',
    '  height: 32px !important;',
    '  object-fit: cover;',
    '  border-radius: 8px !important;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body > table.table .circular-chart { height: 40px; }',
    'html.vscl-player-page .card-body > .row.mb-3 > .col > .card {',
    '  background: #f8fafc !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 14px !important;',
    '  box-shadow: none !important;',
    '}',
    'html.vscl-player-page .card-body > .row.mb-3 > .col > .card .card-body { padding: 12px 14px !important; }',
    'html.vscl-player-page .card-body > .row.mb-3 > .col > .card p {',
    '  margin-bottom: 2px;',
    '  color: var(--vs-ink);',
    '  font: 800 16px/1.2 var(--vs-display) !important;',
    '}',
    'html.vscl-player-page .card-body > .row.mb-3 > .col > .card small {',
    '  color: var(--vs-muted);',
    '  font-size: 10px;',
    '  font-weight: 600;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body > .list-group {',
    '  display: flex;',
    '  flex-direction: column;',
    '  gap: 8px;',
    '  padding: 1.5px !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  box-shadow: none !important;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body > .list-group > .list-group-item {',
    '  margin: 0 !important;',
    '  padding: 12px 14px !important;',
    '  color: var(--vs-ink) !important;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 12px !important;',
    '  box-shadow: none !important;',
    '  transition: background .16s ease, border-color .16s ease, box-shadow .16s ease, transform .16s ease;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body > .list-group > .list-group-item:hover {',
    '  background: #f7fbff !important;',
    '  border-color: rgba(58, 160, 232, .45) !important;',
    '  box-shadow: 0 6px 16px rgba(15, 52, 96, .06) !important;',
    '  transform: translateY(-1px);',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body > .list-group > .list-group-item img.rounded {',
    '  width: 38px !important;',
    '  height: 38px !important;',
    '  object-fit: cover;',
    '  border-radius: 10px !important;',
    '}',
    'html.vscl-player-page .card-body > .empty-result {',
    '  margin: 8px 0;',
    '  padding: 28px 18px;',
    '  background: #f8fafc;',
    '  border: 1px dashed rgba(13, 19, 33, .16);',
    '  border-radius: 14px;',
    '  text-align: center;',
    '}',
    'html.vscl-player-page .card-body > .empty-result p {',
    '  margin: 0;',
    '  color: var(--vs-muted);',
    '  font-size: 13px;',
    '  font-weight: 600;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body > .row > .col-6 .card .card-body > img[width="50"][height="50"] {',
    '  border-radius: 50% !important;',
    '  object-fit: cover;',
    '}',
    'html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body > .row > .col-6 .card .card-body { cursor: pointer; }',
    'html.vscl-player-page .vscl-game-selector {',
    '  position: relative;',
    '  z-index: 20;',
    '  margin: 0 0 14px;',
    '  font-family: var(--vs-body);',
    '}',
    'html.vscl-player-page .vscl-profile-game-selector {',
    '  width: 100%;',
    '  margin: 0 0 14px;',
    '}',
    'html.vscl-player-page .vscl-game-button {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 9px;',
    '  width: 100%;',
    '  padding: 8px 10px;',
    '  color: #283147;',
    '  background: #fff;',
    '  border: 1px solid rgba(13, 19, 33, .1);',
    '  border-radius: 11px;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .04);',
    '  cursor: pointer;',
    '  font: 700 12px/1.2 var(--vs-body);',
    '  transition: background .16s ease, border-color .16s ease;',
    '}',
    'html.vscl-player-page .vscl-game-button:hover { background: #f7fbff; border-color: rgba(58, 160, 232, .45); }',
    'html.vscl-player-page .vscl-game-icon-wrap {',
    '  position: relative;',
    '  width: 30px;',
    '  height: 30px;',
    '  flex: 0 0 auto;',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  overflow: hidden;',
    '  color: #fff;',
    '  border-radius: 50%;',
    '  box-shadow: inset 0 0 0 1px rgba(13, 19, 33, .06);',
    '}',
    'html.vscl-player-page .vscl-game-icon {',
    '  display: block;',
    '  position: absolute;',
    '  top: 50%;',
    '  left: 50%;',
    '  transform: translate(-50%, -50%);',
    '  width: 20px;',
    '  height: 20px;',
    '  margin: 0;',
    '  object-fit: contain;',
    '  filter: brightness(0) invert(1);',
    '  opacity: .92;',
    '}',
    'html.vscl-player-page .vscl-game-icon-fallback {',
    '  font: 800 9px/1 var(--vs-body);',
    '  letter-spacing: .02em;',
    '}',
    'html.vscl-player-page .vscl-game-button-name {',
    '  flex: 1;',
    '  min-width: 0;',
    '  overflow: hidden;',
    '  text-align: left;',
    '  text-overflow: ellipsis;',
    '  white-space: nowrap;',
    '}',
    'html.vscl-player-page .vscl-game-chevron {',
    '  width: 16px;',
    '  height: 16px;',
    '  flex: 0 0 auto;',
    '  opacity: .7;',
    '  transition: transform .16s ease;',
    '}',
    'html.vscl-player-page .vscl-game-selector.is-open .vscl-game-chevron { transform: rotate(180deg); }',
    'html.vscl-player-page .vscl-game-menu {',
    '  position: absolute;',
    '  top: calc(100% + 8px);',
    '  left: 0;',
    '  right: 0;',
    '  z-index: 60;',
    '  display: none;',
    '  max-height: 330px;',
    '  padding: 6px;',
    '  overflow-y: auto;',
    '  background: #fff;',
    '  border: 1px solid rgba(13, 19, 33, .1);',
    '  border-radius: 12px;',
    '  box-shadow: 0 16px 36px rgba(13, 19, 33, .16);',
    '}',
    'html.vscl-player-page .vscl-game-selector.is-open .vscl-game-menu { display: block; }',
    'html.vscl-player-page .vscl-game-menu:empty { display: none !important; }',
    'html.vscl-player-page .vscl-game-option {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 9px;',
    '  width: 100%;',
    '  padding: 8px 9px;',
    '  color: #3b465a;',
    '  background: transparent;',
    '  border: 0;',
    '  border-radius: 8px;',
    '  cursor: pointer;',
    '  font: 600 12px/1.2 var(--vs-body);',
    '  text-align: left;',
    '}',
    'html.vscl-player-page .vscl-game-option:hover { color: #0f3460; background: #f4f7fb; }',
    'html.vscl-player-page .vscl-game-option.is-active { color: #0f3460; background: rgba(15, 52, 96, .07); }',
    'html.vscl-player-page .vscl-game-option .vscl-game-icon-wrap { width: 26px; height: 26px; }',
    'html.vscl-player-page .vscl-game-option .vscl-game-icon { width: 17px; height: 17px; }',
    'html.vscl-player-page .vscl-disc-hidden { display: none !important; }',
    'html.vscl-player-page .vscl-prediction-card {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 10px;',
    '  margin-top: 12px;',
    '  padding: 11px 12px;',
    '  color: #283147 !important;',
    '  text-decoration: none !important;',
    '  background: #fff;',
    '  border: 1px solid rgba(13, 19, 33, .08);',
    '  border-radius: 12px;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .04);',
    '  transition: transform .16s ease, border-color .16s ease, box-shadow .16s ease;',
    '}',
    'html.vscl-player-page .vscl-prediction-card:hover {',
    '  color: #283147 !important;',
    '  background: #f7fbff;',
    '  border-color: var(--vs-accent-2);',
    '  box-shadow: 0 6px 16px rgba(15, 52, 96, .06);',
    '  transform: translateY(-1px);',
    '}',
    'html.vscl-player-page .vscl-prediction-icon {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  width: 34px;',
    '  height: 34px;',
    '  flex: 0 0 auto;',
    '  color: var(--vs-accent-2);',
    '  background: rgba(28, 95, 168, .08);',
    '  border-radius: 9px;',
    '}',
    'html.vscl-player-page .vscl-prediction-icon svg { width: 19px; height: 19px; }',
    'html.vscl-player-page .vscl-prediction-body {',
    '  display: flex;',
    '  flex: 1;',
    '  min-width: 0;',
    '  flex-direction: column;',
    '  gap: 2px;',
    '}',
    'html.vscl-player-page .vscl-prediction-label {',
    '  color: #283147;',
    '  font: 800 11px/1.2 var(--vs-body);',
    '  letter-spacing: .04em;',
    '  text-transform: uppercase;',
    '}',
    'html.vscl-player-page .vscl-prediction-hint {',
    '  color: #7b8499;',
    '  font: 600 10px/1.2 var(--vs-body);',
    '}',
    'html.vscl-player-page .vscl-prediction-value {',
    '  flex: 0 0 auto;',
    '  color: var(--vs-accent-2);',
    '  font: 800 18px/1 var(--vs-display);',
    '}',
    'html.vscl-player-page .vscl-prediction-arrow {',
    '  flex: 0 0 auto;',
    '  color: var(--vs-accent-2);',
    '  font-size: 16px;',
    '  transition: transform .16s ease;',
    '}',
    'html.vscl-player-page .vscl-prediction-card:hover .vscl-prediction-arrow { transform: translateX(2px); }',
    'html.vscl-player-page:not(.vscl-prediction-enhanced) .row.h-100 > .col-3 > .list-group > .list-group-item:has(a[href$="/prediction"]) { display: none !important; }',
    'html.vscl-player-page .vscl-discipline-static { cursor: default !important; }',
    'html.vscl-player-page .accordion#accordionProfile:not(.vscl-has-disc-selector) > .card > .card-header { visibility: hidden !important; }',
    'html.vscl-player-page .accordion#accordionProfile.vscl-has-disc-selector > .card > .card-header img { display: none !important; }',
    'html.vscl-player-page .accordion#accordionProfile.vscl-has-disc-selector > .card > .card-header h5 { display: none !important; }',
    'html.vscl-player-page .accordion#accordionProfile.vscl-has-disc-selector > .card > .card-header .ml-3 { margin-left: 0 !important; }',
    'html.vscl-team-page .profile > .row {',
    '  display: grid;',
    '  grid-template-columns: 300px minmax(0, 1fr);',
    '  align-items: start;',
    '  gap: 22px;',
    '  margin: 0;',
    '}',
    'html.vscl-team-page .profile > .row > .col-3,',
    'html.vscl-team-page .profile > .row > .col-9 {',
    '  width: auto;',
    '  max-width: none;',
    '  flex: none;',
    '  padding: 0;',
    '}',
    'html.vscl-team-page .profile > .row > .col-3 {',
    '  padding: 18px;',
    '  background: #fff;',
    '  border: 1px solid rgba(13, 19, 33, .08);',
    '  border-radius: 20px;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 10px 28px rgba(13, 19, 33, .06);',
    '}',
    'html.vscl-team-page .vcard-logo img {',
    '  display: block;',
    '  width: 100% !important;',
    '  aspect-ratio: 1 / 1;',
    '  object-fit: cover;',
    '  border: 0 !important;',
    '  border-radius: 16px !important;',
    '  box-shadow: 0 12px 28px rgba(13, 19, 33, .14);',
    '}',
    'html.vscl-team-page .vcard-logo { overflow: hidden; border: 0 !important; border-radius: 16px !important; }',
    'html.vscl-team-page .vcard-names { max-width: 100%; margin: 14px 0 12px !important; line-height: 1.15; }',
    'html.vscl-team-page .vcard-nickname {',
    '  display: block;',
    '  max-width: 100%;',
    '  color: var(--vs-ink) !important;',
    '  font: 800 24px/1.15 var(--vs-display) !important;',
    '  letter-spacing: -.03em;',
    '  overflow-wrap: anywhere;',
    '  word-break: break-word;',
    '  hyphens: auto;',
    '  white-space: normal;',
    '  text-wrap: balance;',
    '}',
    'html.vscl-team-page .vcard-fullname {',
    '  margin-top: 3px;',
    '  color: #414c61 !important;',
    '  font: 600 17px/1.35 var(--vs-body) !important;',
    '}',
    'html.vscl-team-page .vcard .matches {',
    '  margin: 12px 0 !important;',
    '  padding: 12px;',
    '  background: #f8fafc;',
    '  border: 1px solid var(--vs-line);',
    '  border-radius: 12px;',
    '}',
    'html.vscl-team-page .vcard .matches .small { color: var(--vs-muted); font-weight: 600; margin-bottom: 8px; }',
    'html.vscl-team-page .vcard .matches .progress { height: 6px; overflow: hidden; background: #e9edf2; border-radius: 999px; }',
    'html.vscl-team-page .vcard .matches .points { margin-top: 8px; color: var(--vs-muted); font-weight: 700; }',
    'html.vscl-team-page .profile > .row > .col-3 .list-group {',
    '  margin-top: 12px !important;',
    '  overflow: hidden;',
    '  background: #f8fafc !important;',
    '  border: 1px solid var(--vs-line) !important;',
    '  border-radius: 12px !important;',
    '  box-shadow: none !important;',
    '}',
    'html.vscl-team-page .profile > .row > .col-3 .list-group .list-group-item {',
    '  padding: 9px 11px !important;',
    '  color: var(--vs-muted);',
    '  background: transparent !important;',
    '  border-color: rgba(13, 19, 33, .07) !important;',
    '  font-size: 12px;',
    '}',
    'html.vscl-team-page .profile > .row > .col-3 .list-group .list-group-item strong { color: var(--vs-ink); font-weight: 700; }',
    'html.vscl-team-page .profile > .row > .col-3 .list-group .list-group-item a { color: var(--vs-accent-2); font-weight: 700; }',
    'html.vscl-team-page .profile > .row > .col-9 > .profile-content {',
    '  padding: 14px 16px 18px;',
    '  overflow: hidden;',
    '  background: #fff;',
    '  border: 1px solid rgba(13, 19, 33, .08);',
    '  border-radius: 20px;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 10px 28px rgba(13, 19, 33, .06);',
    '}',
    'html.vscl-team-page .profile-content .nav-tabs {',
    '  display: flex;',
    '  gap: 4px;',
    '  margin: 0 0 14px;',
    '  padding: 0 0 10px;',
    '  border-bottom: 1px solid var(--vs-line) !important;',
    '}',
    'html.vscl-team-page .profile-content .nav-tabs .nav-item { display: flex; flex: 1 1 0; min-width: 0; }',
    'html.vscl-team-page .profile-content .nav-tabs .nav-link {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  width: 100%;',
    '  min-height: 38px;',
    '  padding: 9px 12px !important;',
    '  color: var(--vs-muted) !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 8px !important;',
    '  font: 700 12px/1.2 var(--vs-body) !important;',
    '  white-space: nowrap;',
    '  transition: background .16s ease, color .16s ease, box-shadow .16s ease;',
    '}',
    'html.vscl-team-page .profile-content .nav-tabs .nav-link:hover {',
    '  color: var(--vs-accent) !important;',
    '  background: rgba(15, 52, 96, .06) !important;',
    '}',
    'html.vscl-team-page .profile-content .nav-tabs .nav-link.active {',
    '  color: #fff !important;',
    '  background: linear-gradient(120deg, var(--vs-accent) 0%, var(--vs-accent-2) 60%, var(--vs-blue) 100%) !important;',
    '  box-shadow: 0 4px 12px rgba(15, 52, 96, .22) !important;',
    '}',
    'html.vscl-team-page .profile-content .nav-tabs .nav-link.disabled { opacity: .45; }',
    'html.vscl-team-page .profile-content .nav-justified.nav-underline {',
    '  display: flex;',
    '  gap: 4px;',
    '  margin: 0 0 14px !important;',
    '  padding: 8px 0;',
    '  border: 0 !important;',
    '  list-style: none;',
    '}',
    'html.vscl-team-page .profile-content .nav-justified.nav-underline .nav-item { flex: 1 1 0; min-width: 0; }',
    'html.vscl-team-page .profile-content .nav-justified.nav-underline .nav-link {',
    '  position: relative;',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  min-height: 34px;',
    '  padding: 7px 10px !important;',
    '  color: var(--vs-muted) !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 8px !important;',
    '  font: 700 11px/1.2 var(--vs-body) !important;',
    '  white-space: nowrap;',
    '}',
    'html.vscl-team-page .profile-content .nav-justified.nav-underline .nav-link:hover { color: var(--vs-accent) !important; background: rgba(15, 52, 96, .06) !important; }',
    'html.vscl-team-page .profile-content .nav-justified.nav-underline .nav-link.active { color: var(--vs-accent) !important; background: rgba(15, 52, 96, .08) !important; }',
    'html.vscl-team-page .profile-content .nav-justified.nav-underline .nav-link.active::after {',
    '  content: "";',
    '  position: absolute;',
    '  left: 12px;',
    '  right: 12px;',
    '  bottom: 2px;',
    '  height: 2px;',
    '  border-radius: 2px;',
    '  background: var(--vs-blue);',
    '}',
    'html.vscl-team-page .profile-content .card-header.bg-white { background: #fff !important; border-bottom: 1px solid var(--vs-line) !important; padding: 10px 14px !important; }',
    'html.vscl-team-page .profile-content .card-header.bg-white.p-0 { padding: 0 !important; }',
    'html.vscl-team-page .profile-content > h5.card-title {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: space-between;',
    '  gap: 10px;',
    '  margin: 18px 0 10px !important;',
    '  color: var(--vs-ink) !important;',
    '  font: 800 15px/1.25 var(--vs-display) !important;',
    '  letter-spacing: -.02em;',
    '}',
    'html.vscl-team-page .profile-content > h5.card-title .btn {',
    '  min-height: 0;',
    '  margin: 0;',
    '  padding: 0 !important;',
    '  color: var(--vs-ink) !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  box-shadow: none !important;',
    '  font: inherit !important;',
    '}',
    'html.vscl-team-page .profile-content > h5.card-title .btn:hover { transform: none !important; box-shadow: none !important; background: transparent !important; }',
    'html.vscl-team-page .profile-content > h5.card-title .text-muted {',
    '  color: var(--vs-muted) !important;',
    '  font: 600 11px/1.2 var(--vs-body) !important;',
    '  letter-spacing: .03em;',
    '  text-transform: uppercase;',
    '}',
    'html.vscl-team-page .profile-content table.table:not(:has(thead)) {',
    '  width: 100%;',
    '  margin: 0 0 16px;',
    '  border-collapse: separate;',
    '  border-spacing: 0 8px;',
    '}',
    'html.vscl-team-page .profile-content table.table:not(:has(thead)) tbody td {',
    '  padding: 10px 12px;',
    '  color: var(--vs-ink);',
    '  background: #fff;',
    '  border-top: 1px solid var(--vs-line) !important;',
    '  border-bottom: 1px solid var(--vs-line) !important;',
    '  vertical-align: middle;',
    '  font-size: 12px;',
    '}',
    'html.vscl-team-page .profile-content table.table:not(:has(thead)) tbody tr { cursor: pointer; }',
    'html.vscl-team-page .profile-content table.table:not(:has(thead)) tbody tr:hover td { background: #f7fbff; }',
    'html.vscl-team-page .profile-content table.table:not(:has(thead)) tbody td:first-child {',
    '  width: 1%;',
    '  min-width: 56px;',
    '  padding-right: 8px;',
    '  border-left: 1px solid var(--vs-line) !important;',
    '  border-radius: 12px 0 0 12px;',
    '}',
    'html.vscl-team-page .profile-content table.table:not(:has(thead)) tbody td:last-child {',
    '  border-right: 1px solid var(--vs-line) !important;',
    '  border-radius: 0 12px 12px 0;',
    '  color: var(--vs-accent-2);',
    '  font: 800 10px/1.2 var(--vs-body);',
    '  letter-spacing: .04em;',
    '  text-transform: uppercase;',
    '  text-align: right;',
    '}',
    'html.vscl-team-page .profile-content table.table:not(:has(thead)) tbody td img {',
    '  display: block;',
    '  width: 40px !important;',
    '  height: 40px !important;',
    '  max-width: none !important;',
    '  min-width: 40px;',
    '  object-fit: cover;',
    '  border-radius: 50% !important;',
    '  box-shadow: 0 0 0 1px var(--vs-line);',
    '}',
    'html.vscl-team-page .profile-content table.table:not(:has(thead)) tbody td:nth-child(2) { font-weight: 800; }',
    'html.vscl-team-page .profile-content table.table:not(:has(thead)) tbody td:nth-child(3) { color: var(--vs-muted); font-size: 11.5px; }',
    'html.vscl-team-page .profile-content table.table:has(thead) { width: 100%; margin: 0; border-collapse: separate; border-spacing: 0; }',
    'html.vscl-team-page .profile-content table.table:has(thead) thead th {',
    '  padding: 10px 12px;',
    '  color: var(--vs-muted);',
    '  background: transparent;',
    '  border-bottom: 1px solid var(--vs-line);',
    '  font: 800 10px/1.3 var(--vs-body);',
    '  letter-spacing: .04em;',
    '  text-transform: uppercase;',
    '}',
    'html.vscl-team-page .profile-content table.table:has(thead) tbody td {',
    '  padding: 10px 12px;',
    '  color: var(--vs-ink);',
    '  border-bottom: 1px solid rgba(13, 19, 33, .07);',
    '  vertical-align: middle;',
    '  font-size: 12px;',
    '}',
    'html.vscl-team-page .profile-content table.table:has(thead) tbody tr:last-child td { border-bottom: 0; }',
    'html.vscl-team-page .profile-content table.table:has(thead) tbody tr:hover { background: #f7fbff; }',
    'html.vscl-team-page .profile-content table.table:has(thead) img.rounded {',
    '  width: 32px !important;',
    '  height: 32px !important;',
    '  object-fit: cover;',
    '  border-radius: 8px !important;',
    '}',
    'html.vscl-team-page .profile-content > a.list-group-item {',
    '  display: flex !important;',
    '  align-items: center;',
    '  gap: 10px;',
    '  margin: 0 0 8px !important;',
    '  padding: 10px 12px !important;',
    '  color: var(--vs-ink) !important;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 12px !important;',
    '  box-shadow: none !important;',
    '  transition: background .16s ease, border-color .16s ease, box-shadow .16s ease, transform .16s ease;',
    '}',
    'html.vscl-team-page .profile-content > a.list-group-item:hover {',
    '  background: #f7fbff !important;',
    '  border-color: rgba(58, 160, 232, .45) !important;',
    '  box-shadow: 0 6px 16px rgba(15, 52, 96, .06) !important;',
    '  transform: translateY(-1px);',
    '}',
    'html.vscl-team-page .profile-content > a.list-group-item img.rounded {',
    '  width: 38px !important;',
    '  height: 38px !important;',
    '  object-fit: cover;',
    '  border-radius: 10px !important;',
    '}',
    'html.vscl-team-page .profile-content .list-group {',
    '  overflow: hidden;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 12px !important;',
    '  box-shadow: none !important;',
    '}',
    'html.vscl-team-page .profile-content .list-group .list-group-item {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: space-between;',
    '  padding: 9px 12px !important;',
    '  color: var(--vs-ink);',
    '  background: #fff !important;',
    '  border-color: rgba(13, 19, 33, .07) !important;',
    '  font-size: 12px;',
    '}',
    'html.vscl-team-page .profile-content .list-group .list-group-item .badge {',
    '  min-width: 42px;',
    '  padding: 4px 8px;',
    '  color: var(--vs-accent-2);',
    '  background: rgba(15, 52, 96, .07);',
    '  border-radius: 6px;',
    '  font: 800 11px/1.2 var(--vs-body);',
    '  text-align: right;',
    '}',
    'html.vscl-team-page .profile-content .tournament-list { display: flex; flex-direction: column; gap: 8px; }',
    'html.vscl-team-page .profile-content .tournament-list > a {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 12px;',
    '  padding: 12px 14px;',
    '  color: var(--vs-ink) !important;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 12px !important;',
    '  box-shadow: none !important;',
    '  text-decoration: none !important;',
    '  transition: background .16s ease, border-color .16s ease, box-shadow .16s ease;',
    '}',
    'html.vscl-team-page .profile-content .tournament-list > a:hover {',
    '  background: #f7fbff !important;',
    '  border-color: rgba(58, 160, 232, .45) !important;',
    '  box-shadow: 0 6px 16px rgba(15, 52, 96, .06) !important;',
    '}',
    'html.vscl-team-page .profile-content .tournament-list .image img { width: 34px !important; height: 34px !important; object-fit: contain; }',
    'html.vscl-team-page .profile-content .tournament-list .identity { flex: 10 1 0; min-width: 0; }',
    'html.vscl-team-page .profile-content .tournament-list .name { color: var(--vs-ink); font-size: 12.5px; font-weight: 800; }',
    'html.vscl-team-page .profile-content .tournament-list .description { color: var(--vs-muted); font-size: 11px; }',
    'html.vscl-team-page .profile-content .tournament-list .datetime,',
    'html.vscl-team-page .profile-content .tournament-list .size { color: var(--vs-muted); font-size: 11px; }',
    'html.vscl-team-page .profile-content .tournament-list .state {',
    '  padding: 4px 8px;',
    '  color: var(--vs-accent-2) !important;',
    '  background: rgba(15, 52, 96, .07);',
    '  border-radius: 6px;',
    '  font: 800 9px/1.2 var(--vs-body);',
    '  letter-spacing: .04em;',
    '  text-transform: uppercase;',
    '}',
    'html.vscl-team-page .profile-content .tournament-list .state.live { color: #12a150 !important; background: rgba(18, 161, 80, .12) !important; }',
    'html.vscl-team-page .profile-content .match-list { display: flex; flex-direction: column; gap: 8px; }',
    'html.vscl-team-page .profile-content .match-list > .d-flex { margin: 8px 0 4px !important; padding-bottom: 8px !important; border-bottom: 1px solid var(--vs-line) !important; }',
    'html.vscl-team-page .profile-content .match-list h5 { margin: 0; color: var(--vs-ink); font: 800 14px/1.25 var(--vs-display) !important; }',
    'html.vscl-team-page .profile-content .match-list .match-item {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 5px;',
    '  padding: 10px 12px;',
    '  color: var(--vs-ink) !important;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 12px !important;',
    '  box-shadow: none !important;',
    '  text-decoration: none !important;',
    '  transition: background .16s ease, border-color .16s ease, box-shadow .16s ease;',
    '}',
    'html.vscl-team-page .profile-content .match-list .match-item:hover {',
    '  background: #f7fbff !important;',
    '  border-color: rgba(58, 160, 232, .45) !important;',
    '  box-shadow: 0 6px 16px rgba(15, 52, 96, .06) !important;',
    '}',
    'html.vscl-team-page .profile-content .match-list .match-item .match-opponent-logo img { width: 34px !important; height: 34px !important; object-fit: cover; border-radius: 10px !important; }',
    'html.vscl-team-page .profile-content .match-list .match-item .match-opponent { flex: 10 1 100px !important; min-width: 0; }',
    'html.vscl-team-page .profile-content .match-list .match-item .match-opponent-title { flex: 1 1 auto; min-width: 0; }',
    'html.vscl-team-page .profile-content .match-list .match-item .match-opponent-logo { flex: 0 0 auto; }',
    'html.vscl-team-page .profile-content .match-list .match-item .match-opponent-name { max-width: 100%; }',
    'html.vscl-team-page .profile-content .match-list .match-item .match-score { padding: 0 7.5px !important; }',
    'html.vscl-team-page .profile-content .card { background: #f8fafc !important; border: 1px solid rgba(13, 19, 33, .08) !important; border-radius: 14px !important; box-shadow: none !important; }',
    'html.vscl-team-page .profile-content .card .card-body { padding: 12px 14px !important; }',
    'html.vscl-team-page .profile-content .stats-groups { display: grid; gap: 12px; margin: 0; }',
    'html.vscl-team-page .profile-content .stats-group {',
    '  display: grid;',
    '  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));',
    '  gap: 10px;',
    '  margin: 0;',
    '  padding: 0;',
    '  list-style: none;',
    '  border: 0 !important;',
    '}',
    'html.vscl-team-page .profile-content .stats-group-item {',
    '  flex: none !important;',
    '  min-width: 0;',
    '  min-height: 112px;',
    '  display: flex;',
    '  flex-direction: column;',
    '  align-items: center;',
    '  justify-content: center;',
    '  padding: 14px 10px !important;',
    '  background: #f8fafc !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 14px !important;',
    '  text-align: center;',
    '}',
    'html.vscl-team-page .profile-content .stats-group-item h4 { margin: 0; color: var(--vs-ink); font: 800 22px/1.15 var(--vs-display) !important; letter-spacing: -.03em; }',
    'html.vscl-team-page .profile-content .stats-group-item > span { margin-top: 6px; color: var(--vs-muted) !important; font: 700 10px/1.3 var(--vs-body) !important; letter-spacing: .03em; text-transform: uppercase; }',
    'html.vscl-team-page .profile-content .stats-group-item .text-muted { color: var(--vs-muted) !important; }',
    'html.vscl-team-page .profile-content .stats-group-item canvas { max-width: 100%; }',
    'html.vscl-team-page .profile-content .card-title { color: var(--vs-ink) !important; font: 800 13px/1.3 var(--vs-display) !important; }',
    'html.vscl-team-page .profile-content .row.mb-3 > .col > .card {',
    '  background: #f8fafc !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 14px !important;',
    '  box-shadow: none !important;',
    '}',
    'html.vscl-team-page .profile-content .row.mb-3 > .col > .card .card-body { padding: 12px 14px !important; }',
    'html.vscl-team-page .profile-content .row.mb-3 > .col > .card p {',
    '  margin-bottom: 2px;',
    '  color: var(--vs-ink);',
    '  font: 800 16px/1.2 var(--vs-display) !important;',
    '}',
    'html.vscl-team-page .profile-content .row.mb-3 > .col > .card small { color: var(--vs-muted); font-size: 10px; font-weight: 600; }',
    'html.vscl-team-page .profile-content > hr { margin: 18px 0; border-top: 1px solid var(--vs-line); }',
    'html.vscl-team-page .profile-content > .empty-result {',
    '  margin: 8px 0;',
    '  padding: 28px 18px;',
    '  background: #f8fafc;',
    '  border: 1px dashed rgba(13, 19, 33, .16);',
    '  border-radius: 14px;',
    '  text-align: center;',
    '}',
    'html.vscl-team-page .profile-content > .empty-result p { margin: 0; color: var(--vs-muted); font-size: 13px; font-weight: 600; }',
    'html.vscl-team-page .container > .card.mt-4 {',
    '  margin-top: 16px !important;',
    '  overflow: hidden;',
    '  border: 1px solid var(--vs-line) !important;',
    '  border-radius: 20px !important;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 10px 28px rgba(13, 19, 33, .06) !important;',
    '}',
    'html.vscl-team-page .container > .card.mt-4 > .card-header {',
    '  margin-bottom: 0 !important;',
    '  padding: 14px 16px !important;',
    '  background: #fff !important;',
    '  border-bottom: 1px solid var(--vs-line) !important;',
    '}',
    'html.vscl-team-page .container > .card.mt-4 > .card-body { padding: 0 16px 18px !important; }',
    'html.vscl-team-page .container > .card.mt-4 .nav-tabs {',
    '  display: flex;',
    '  gap: 4px;',
    '  width: 100%;',
    '  margin: 0 !important;',
    '  padding: 0 !important;',
    '  border-bottom: 0 !important;',
    '}',
    'html.vscl-team-page .container > .card.mt-4 .nav-tabs .nav-item { display: flex; flex: 1 1 0; min-width: 0; }',
    'html.vscl-team-page .container > .card.mt-4 .nav-tabs .nav-link {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  width: 100%;',
    '  min-height: 38px;',
    '  padding: 9px 12px !important;',
    '  color: var(--vs-muted) !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 8px !important;',
    '  font: 700 12px/1.2 var(--vs-body) !important;',
    '}',
    'html.vscl-team-page .container > .card.mt-4 .nav-tabs .nav-link:hover { color: var(--vs-accent-2) !important; background: rgba(28, 95, 168, .06) !important; }',
    'html.vscl-team-page .container > .card.mt-4 .nav-tabs .nav-link.active { color: #fff !important; background: linear-gradient(120deg, var(--vs-accent) 0%, var(--vs-accent-2) 60%, var(--vs-blue) 100%) !important; box-shadow: 0 4px 12px rgba(15, 52, 96, .22) !important; }',
    'html.vscl-team-page .container > .card.mt-4 h5 { color: var(--vs-ink); font: 800 15px/1.25 var(--vs-display) !important; }',
    'html.vscl-team-page .row.mb-4 > .col > .card {',
    '  background: #f8fafc !important;',
    '  border: 1px solid rgba(13, 19, 33, .08) !important;',
    '  border-radius: 14px !important;',
    '  box-shadow: none !important;',
    '}',
    'html.vscl-team-page .row.mb-4 > .col > .card.card-body { padding: 14px 16px !important; }',
    'html.vscl-team-page .row.mb-4 > .col > .card .font-weight-bold { display: block; color: var(--vs-ink); font: 800 24px/1.15 var(--vs-display) !important; letter-spacing: -.03em; }',
    'html.vscl-team-page .row.mb-4 > .col > .card small.text-muted { display: block; margin-top: 6px; color: var(--vs-muted) !important; font: 700 10px/1.3 var(--vs-body) !important; letter-spacing: .03em; text-transform: uppercase; }',
    'html.vscl-team-page #accordion .card { margin-bottom: 10px; overflow: hidden; background: #fff !important; border: 1px solid var(--vs-line) !important; border-radius: 14px !important; box-shadow: none !important; }',
    'html.vscl-team-page #accordion .card-header { padding: 0 !important; background: #f8fafc !important; border-bottom: 1px solid var(--vs-line) !important; }',
    'html.vscl-team-page #accordion .card-header h2 { margin: 0 !important; }',
    'html.vscl-team-page #accordion .card-header .btn.btn-link {',
    '  display: flex !important;',
    '  align-items: center;',
    '  justify-content: space-between;',
    '  width: 100%;',
    '  min-height: 46px;',
    '  padding: 10px 14px !important;',
    '  color: var(--vs-ink) !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 0 !important;',
    '  box-shadow: none !important;',
    '  font: 800 13px/1.2 var(--vs-body) !important;',
    '  text-align: left;',
    '}',
    'html.vscl-team-page #accordion .card-header .btn.btn-link:hover { background: #f2f7fd !important; transform: none !important; }',
    'html.vscl-team-page #accordion .card-header small { color: var(--vs-accent-2) !important; font: 800 11px/1.2 var(--vs-body) !important; }',
    'html.vscl-team-page #accordion .collapse { padding: 14px !important; }',
    'html.vscl-team-page #accordion .collapse h6 { margin-top: 14px; color: var(--vs-ink); font: 800 12px/1.3 var(--vs-body) !important; }',
    'html.vscl-team-page #accordion .collapse .list-group { overflow: hidden; border: 1px solid var(--vs-line) !important; border-radius: 12px !important; box-shadow: none !important; }',
    'html.vscl-team-page #accordion .collapse .list-group-item { padding: 9px 11px !important; color: var(--vs-ink); background: #fff !important; border-color: var(--vs-line) !important; font-size: 11.5px; }',
    'html.vscl-team-page #accordion .collapse a.list-group-item { margin-bottom: 6px; border: 1px solid var(--vs-line) !important; border-radius: 10px !important; text-decoration: none !important; }',
    'html.vscl-team-page #accordion .collapse a.list-group-item:hover { background: #f7fbff !important; border-color: rgba(28, 95, 168, .35) !important; }',
    'html.vscl-team-page #accordion .collapse svg.circular-chart { height: 40px; }',
    'html.vscl-team-page #accordion .collapse .btn-light { min-height: 38px; color: var(--vs-accent-2) !important; background: #f4f7fb !important; border: 1px solid rgba(28, 95, 168, .18) !important; border-radius: 9px !important; font-weight: 700; }',
    'html.vscl-team-page .row > .col-4 > .card.mt-4 {',
    '  margin-top: 16px !important;',
    '  overflow: hidden;',
    '  background: #fff !important;',
    '  border: 1px solid var(--vs-line) !important;',
    '  border-radius: 16px !important;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 10px 24px rgba(13, 19, 33, .06) !important;',
    '}',
    'html.vscl-team-page .row > .col-4 > .card.mt-4 .card-img-top { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }',
    'html.vscl-team-page .row > .col-4 > .card.mt-4 .card-img-overlay { background: linear-gradient(0deg, rgba(7, 13, 25, .72), transparent 55%); }',
    'html.vscl-team-page .row > .col-4 > .card.mt-4 .card-title { color: #fff !important; font: 800 18px/1.15 var(--vs-display) !important; }',
    'html.vscl-team-page .row > .col-4 > .card.mt-4 .list-group { border: 0 !important; border-radius: 0 !important; }',
    'html.vscl-team-page .row > .col-4 > .card.mt-4 .list-group-item { padding: 9px 12px !important; background: #fff !important; border-color: var(--vs-line) !important; font-size: 11.5px; }',
    'html.vscl-team-page .row > .col-4 > .card.mt-4 .list-group-item .btn-light { min-height: 38px; color: var(--vs-accent-2) !important; background: #f4f7fb !important; border: 0 !important; border-radius: 0 0 16px 16px !important; font-weight: 700; }',
    'html.vscl-team-page .container > .card.mt-4 table.table {',
    '  width: 100%;',
    '  margin-bottom: 0;',
    '  border-collapse: separate;',
    '  border-spacing: 0;',
    '}',
    'html.vscl-team-page .container > .card.mt-4 table.table thead th {',
    '  padding: 10px 12px;',
    '  color: var(--vs-muted);',
    '  border-bottom: 1px solid var(--vs-line) !important;',
    '  font: 800 10px/1.3 var(--vs-body);',
    '  letter-spacing: .04em;',
    '  text-transform: uppercase;',
    '}',
    'html.vscl-team-page .container > .card.mt-4 table.table tbody td {',
    '  padding: 10px 12px;',
    '  color: var(--vs-ink);',
    '  border-bottom: 1px solid rgba(13, 19, 33, .07) !important;',
    '  vertical-align: middle;',
    '  font-size: 12px;',
    '}',
    'html.vscl-team-page .container > .card.mt-4 table.table tbody tr:last-child td { border-bottom: 0 !important; }',
    'html.vscl-team-page .container > .card.mt-4 table.table tbody tr:hover { background: #f7fbff; }',
    'html.vscl-team-page .container > .card.mt-4 table.table img.rounded { width: 32px !important; height: 32px !important; object-fit: cover; border-radius: 8px !important; }',
    'html.vscl-team-page .container > .card.mt-4 .list-group { overflow: hidden; border: 1px solid var(--vs-line) !important; border-radius: 12px !important; box-shadow: none !important; }',
    'html.vscl-team-page .container > .card.mt-4 .list-group-item { padding: 9px 11px !important; color: var(--vs-ink); background: #fff !important; border-color: var(--vs-line) !important; font-size: 11.5px; }',
    'html.vscl-team-page .container > .card.mt-4 a.list-group-item { display: flex !important; align-items: center; gap: 10px; margin: 0 0 8px !important; padding: 10px 12px !important; color: var(--vs-ink) !important; background: #fff !important; border: 1px solid var(--vs-line) !important; border-radius: 12px !important; box-shadow: none !important; text-decoration: none !important; transition: background .16s ease, border-color .16s ease, box-shadow .16s ease; }',
    'html.vscl-team-page .container > .card.mt-4 a.list-group-item:hover { background: #f7fbff !important; border-color: rgba(28, 95, 168, .35) !important; box-shadow: 0 6px 16px rgba(15, 52, 96, .06) !important; }',
    'html.vscl-team-page .container > .card.mt-4 a.list-group-item img.rounded { width: 38px !important; height: 38px !important; object-fit: cover; border-radius: 10px !important; }',
    'html.vscl-team-page .container > .card.mt-4 .row.text-center.mt-4 > .col > .card { background: #f8fafc !important; border: 1px solid var(--vs-line) !important; border-radius: 12px !important; box-shadow: none !important; }',
    'html.vscl-team-page .container > .card.mt-4 .nav-link.btn { min-height: 34px; padding: 7px 13px !important; color: var(--vs-muted) !important; background: transparent !important; border: 0 !important; border-radius: 8px !important; font: 700 11px/1.2 var(--vs-body) !important; }',
    'html.vscl-team-page .container > .card.mt-4 .nav-link.btn.active { color: #fff !important; background: var(--vs-accent-2) !important; box-shadow: 0 3px 8px rgba(28, 95, 168, .18) !important; }',
    'html.vscl-settings-page .container.pt-3 { padding-top: 28px !important; }',
    'html.vscl-settings-page .card {',
    '  border: 1px solid var(--vs-line) !important;',
    '  border-radius: 18px !important;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 10px 28px rgba(13, 19, 33, .06) !important;',
    '}',
    'html.vscl-settings-page .card-header {',
    '  padding: 14px 18px !important;',
    '  background: #fff !important;',
    '  border-bottom: 1px solid var(--vs-line) !important;',
    '}',
    'html.vscl-settings-page .card-body { padding: 18px !important; }',
    'html.vscl-settings-page .card-title { color: var(--vs-ink) !important; font: 800 16px/1.25 var(--vs-display) !important; }',
    'html.vscl-settings-page .nav-tabs {',
    '  display: flex;',
    '  flex-wrap: wrap;',
    '  gap: 4px;',
    '  padding: 4px;',
    '  background: #fff;',
    '  border: 1px solid var(--vs-line) !important;',
    '  border-radius: 12px;',
    '}',
    'html.vscl-settings-page .nav-tabs .nav-item { display: flex; }',
    'html.vscl-settings-page .nav-tabs .nav-link {',
    '  padding: 9px 13px !important;',
    '  color: var(--vs-muted) !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 8px !important;',
    '  font: 700 12px/1.2 var(--vs-body) !important;',
    '}',
    'html.vscl-settings-page .nav-tabs .nav-link:hover { color: var(--vs-accent-2) !important; background: rgba(28, 95, 168, .06) !important; }',
    'html.vscl-settings-page .nav-tabs .nav-link.active {',
    '  color: #fff !important;',
    '  background: linear-gradient(120deg, var(--vs-accent) 0%, var(--vs-accent-2) 60%, var(--vs-blue) 100%) !important;',
    '  box-shadow: 0 4px 12px rgba(15, 52, 96, .22) !important;',
    '}',
    'html.vscl-settings-page .nav-pills .nav-link {',
    '  padding: 10px 13px !important;',
    '  color: var(--vs-muted) !important;',
    '  border-radius: 10px !important;',
    '  font: 700 12px/1.25 var(--vs-body) !important;',
    '}',
    'html.vscl-settings-page .nav-pills .nav-link.active {',
    '  color: #fff !important;',
    '  background: var(--vs-accent-2) !important;',
    '}',
    'html.vscl-settings-page .nav-pills .nav-link:hover { color: var(--vs-accent-2) !important; background: rgba(28, 95, 168, .06) !important; }',
    'html.vscl-settings-page .list-group {',
    '  overflow: hidden;',
    '  border: 1px solid var(--vs-line) !important;',
    '  border-radius: 14px !important;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .04) !important;',
    '}',
    'html.vscl-settings-page .list-group-item {',
    '  padding: 11px 14px !important;',
    '  color: var(--vs-ink);',
    '  border-color: var(--vs-line) !important;',
    '  font-size: 12px;',
    '}',
    'html.vscl-settings-page .list-group-item.active {',
    '  color: #fff !important;',
    '  background: var(--vs-accent-2) !important;',
    '  border-color: var(--vs-accent-2) !important;',
    '}',
    'html.vscl-settings-page .form-group label,',
    'html.vscl-settings-page label { color: var(--vs-ink); font-size: 12px; font-weight: 700; }',
    'html.vscl-settings-page .form-control,',
    'html.vscl-settings-page select,',
    'html.vscl-settings-page textarea {',
    '  min-height: 42px;',
    '  padding: 9px 12px !important;',
    '  color: var(--vs-ink) !important;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .14) !important;',
    '  border-radius: 10px !important;',
    '  font-size: 12.5px;',
    '}',
    'html.vscl-settings-page .form-control:focus {',
    '  border-color: var(--vs-accent-2) !important;',
    '  box-shadow: 0 0 0 3px rgba(28, 95, 168, .12) !important;',
    '}',
    'html.vscl-settings-page .input-group-text {',
    '  color: var(--vs-muted);',
    '  background: #f8fafc !important;',
    '  border: 1px solid rgba(13, 19, 33, .14) !important;',
    '  border-radius: 10px !important;',
    '  font-size: 12px;',
    '  font-weight: 700;',
    '}',
    'html.vscl-settings-page .input-group > .form-control:not(:last-child) { border-radius: 10px 0 0 10px !important; }',
    'html.vscl-settings-page .input-group > .input-group-append > .input-group-text { border-radius: 0 10px 10px 0 !important; }',
    'html.vscl-settings-page .input-group > .input-group-prepend > .input-group-text { border-radius: 10px 0 0 10px !important; }',
    'html.vscl-settings-page .custom-control-label { color: var(--vs-ink); font-size: 12px; }',
    'html.vscl-settings-page .custom-control-input:checked ~ .custom-control-label::before {',
    '  background: var(--vs-accent-2) !important;',
    '  border-color: var(--vs-accent-2) !important;',
    '}',
    'html.vscl-settings-page .btn {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  min-height: 40px;',
    '  border-radius: 9px !important;',
    '  font-weight: 800;',
    '}',
    'html.vscl-settings-page .btn-primary { background: var(--vs-accent-2) !important; border-color: var(--vs-accent-2) !important; }',
    'html.vscl-settings-page .btn-outline-primary { color: var(--vs-accent-2) !important; border-color: rgba(28, 95, 168, .4) !important; }',
    'html.vscl-settings-page .btn-outline-primary:hover { color: #fff !important; background: var(--vs-accent-2) !important; }',
    'html.vscl-settings-page .table { margin-bottom: 0; }',
    'html.vscl-settings-page .table thead th {',
    '  padding: 10px 12px;',
    '  color: var(--vs-muted);',
    '  border-bottom: 1px solid var(--vs-line) !important;',
    '  font: 800 10px/1.3 var(--vs-body);',
    '  letter-spacing: .04em;',
    '  text-transform: uppercase;',
    '}',
    'html.vscl-settings-page .table tbody td {',
    '  padding: 10px 12px;',
    '  color: var(--vs-ink);',
    '  border-bottom: 1px solid rgba(13, 19, 33, .07) !important;',
    '  font-size: 12px;',
    '}',
    'html.vscl-settings-page .modal-content {',
    '  overflow: hidden;',
    '  border: 1px solid var(--vs-line) !important;',
    '  border-radius: 18px !important;',
    '  box-shadow: 0 24px 70px rgba(13, 19, 33, .24) !important;',
    '}',
    'html.vscl-settings-page .modal-dialog { max-width: 520px; }',
    'html.vscl-settings-page .modal-header {',
    '  padding: 16px 20px !important;',
    '  background: #fff;',
    '  border-bottom: 1px solid var(--vs-line) !important;',
    '}',
    'html.vscl-settings-page .modal-title { color: var(--vs-ink) !important; font: 800 18px/1.25 var(--vs-display) !important; }',
    'html.vscl-settings-page .modal-body { padding: 18px 20px !important; }',
    'html.vscl-settings-page .modal-footer { gap: 8px; padding: 14px 20px !important; border-top: 1px solid var(--vs-line) !important; }',
    'html.vscl-settings-page .modal .card { box-shadow: none !important; }',
    'html.vscl-settings-page .alert { border-radius: 12px !important; }',
    'html.vscl-player-page .vscl-pp-tabs { margin-top: 2px; }',
    '@media (max-width: 991.98px) {',
    '  html.vscl-player-page .row.h-100 { grid-template-columns: 1fr; }',
    '  html.vscl-player-page .row.h-100 > .col-3 { position: static; }',
    '  html.vscl-player-page .row.h-100 > .col-3 { display: grid; grid-template-columns: 132px minmax(0, 1fr); gap: 12px 16px; align-items: start; }',
    '  html.vscl-player-page .row.h-100 > .col-3 > img.w-100.border { width: 132px !important; }',
    '  html.vscl-player-page .row.h-100 > .col-3 > h1.py-2 { align-self: center; margin: 2px 0 0 !important; }',
    '  html.vscl-player-page .row.h-100 > .col-3 > .list-group { grid-column: 1 / -1; }',
    '  html.vscl-player-page .row.h-100 > .col-3 > .vscl-prediction-card { grid-column: 1 / -1; }',
    '}',
    '@media (max-width: 575.98px) {',
    '  html.vscl-player-page .row.h-100 { gap: 14px; }',
    '  html.vscl-player-page .row.h-100 > .col-3 { padding: 14px; border-radius: 16px; }',
    '  html.vscl-player-page .row.h-100 > .col-3 { grid-template-columns: 96px minmax(0, 1fr); gap: 10px 12px; }',
    '  html.vscl-player-page .row.h-100 > .col-3 > img.w-100.border { width: 96px !important; }',
    '  html.vscl-player-page .row.h-100 > .col-9 > .card > .card-body.px-0 { padding: 12px !important; }',
    '  html.vscl-player-page .nav-tabs.card-header-tabs .nav-link { padding: 8px 9px !important; font-size: 11px !important; }',
    '  html.vscl-player-page .vscl-profile-game-selector { width: 100%; }',
    '}',
    '@media (max-width: 991.98px) {',
    '  html.vscl-team-page .profile > .row { grid-template-columns: 1fr; }',
    '}',
    '@media (max-width: 575.98px) {',
    '  html.vscl-team-page .profile > .row { gap: 14px; }',
    '  html.vscl-team-page .profile > .row > .col-3 { padding: 14px; border-radius: 16px; }',
    '  html.vscl-team-page .profile-content .nav-tabs .nav-link { padding: 8px 9px !important; font-size: 11px !important; }',
    '  html.vscl-team-page .profile-content table.table:not(:has(thead)) tbody td { padding: 8px 9px; }',
    '}',
    'html.vscl-ranking-page .container.pt-3 .offset-3.col-9 > .d-flex {',
    '  min-height: 54px;',
    '  margin-bottom: 16px !important;',
    '  padding: 8px 12px !important;',
    '  background: #fff;',
    '  border: 1px solid var(--vs-line);',
    '  border-radius: 16px;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 8px 22px rgba(13, 19, 33, .05);',
    '}',
    'html.vscl-ranking-page .container.pt-3 .offset-3.col-9 > .d-flex h3 { margin: 0; color: var(--vs-ink); font: 800 16px/1.25 var(--vs-display) !important; }',
    'html.vscl-ranking-page .container.pt-3 .offset-3.col-9 > .d-flex .btn-secondary {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  width: 36px;',
    '  height: 36px;',
    '  min-height: 36px;',
    '  padding: 0 !important;',
    '  color: var(--vs-accent-2) !important;',
    '  background: #f8fafc !important;',
    '  border: 1px solid var(--vs-line) !important;',
    '  border-radius: 50% !important;',
    '}',
    'html.vscl-ranking-page .container.pt-3 .offset-3.col-9 > .d-flex .btn-secondary.disabled { opacity: .45; }',
    'html.vscl-ranking-page .container.pt-3 > .row > .col-3 { padding: 0; }',
    'html.vscl-ranking-page .vscl-ranking-original { display: none !important; }',
    'html.vscl-ranking-page .container.pt-3 > .row > .col-3 > .list-group { display: none !important; }',
    'html.vscl-ranking-page .vscl-ranking-filters {',
    '  position: sticky;',
    '  top: 82px;',
    '  padding: 16px;',
    '  background: #fff;',
    '  border: 1px solid var(--vs-line);',
    '  border-radius: 20px;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 10px 28px rgba(13, 19, 33, .06);',
    '}',
    'html.vscl-ranking-page .vscl-ranking-filter-label {',
    '  margin-bottom: 8px;',
    '  color: var(--vs-muted);',
    '  font: 800 10px/1.2 var(--vs-body);',
    '  letter-spacing: .06em;',
    '  text-transform: uppercase;',
    '}',
    'html.vscl-ranking-page .vscl-ranking-field + .vscl-ranking-field {',
    '  margin-top: 18px;',
    '  padding-top: 16px;',
    '  border-top: 1px solid var(--vs-line);',
    '}',
    'html.vscl-ranking-page .vscl-ranking-game-dropdown {',
    '  width: 100% !important;',
    '  min-width: 0 !important;',
    '  margin: 0 !important;',
    '  padding: 0 !important;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .13) !important;',
    '  border-radius: 14px !important;',
    '  box-shadow: none !important;',
    '}',
    'html.vscl-ranking-page .vscl-ranking-game-toggle {',
    '  display: flex !important;',
    '  align-items: center !important;',
    '  gap: 10px !important;',
    '  width: 100%;',
    '  min-height: 50px;',
    '  padding: 8px 12px !important;',
    '  color: var(--vs-ink) !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 14px !important;',
    '  font: 700 13px/1.2 var(--vs-body) !important;',
    '  text-decoration: none !important;',
    '  white-space: nowrap;',
    '}',
    'html.vscl-ranking-page .vscl-ranking-game-toggle:hover { color: var(--vs-ink) !important; background: #f7fbff !important; }',
    'html.vscl-ranking-page .vscl-ranking-game-toggle::after { display: none !important; }',
    'html.vscl-ranking-page .vscl-ranking-game-toggle .vscl-game-icon-wrap { width: 34px; height: 34px; box-shadow: 0 4px 12px rgba(13, 19, 33, .16); }',
    'html.vscl-ranking-page .vscl-ranking-game-toggle .vscl-game-icon { width: 21px; height: 21px; }',
    'html.vscl-ranking-page .vscl-ranking-game-toggle-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; }',
    'html.vscl-ranking-page .vscl-ranking-game-toggle .vscl-game-chevron { flex: 0 0 auto; width: 16px; height: 16px; color: var(--vs-muted); transition: transform .18s ease; }',
    'html.vscl-ranking-page .vscl-ranking-game-dropdown.is-open .vscl-game-chevron { transform: rotate(180deg); }',
    'html.vscl-ranking-page .vscl-ranking-game-dropdown > .dropdown-menu {',
    '  left: 0 !important;',
    '  right: auto !important;',
    '  width: 100% !important;',
    '  min-width: 100% !important;',
    '  max-height: 380px;',
    '  margin-top: 8px !important;',
    '}',
    'html.vscl-ranking-page .vscl-ranking-game-dropdown.is-open > .dropdown-menu { display: block !important; }',
    'html.vscl-ranking-page .vscl-ranking-game-option .vscl-game-icon-wrap { width: 28px; height: 28px; }',
    'html.vscl-ranking-page .vscl-ranking-game-option .vscl-game-icon { width: 18px; height: 18px; }',
    'html.vscl-ranking-page .vscl-ranking-period-grid { display: grid; grid-template-columns: 1.1fr 1.2fr .7fr; gap: 8px; }',
    'html.vscl-ranking-page .vscl-ranking-period-dropdown { position: relative; min-width: 0; }',
    'html.vscl-ranking-page .vscl-ranking-period-toggle {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: space-between;',
    '  gap: 6px;',
    '  width: 100%;',
    '  min-height: 38px;',
    '  padding: 7px 8px 7px 10px;',
    '  color: var(--vs-ink);',
    '  background: #fff;',
    '  border: 1px solid rgba(13, 19, 33, .13);',
    '  border-radius: 10px;',
    '  font: 700 11px/1.2 var(--vs-body);',
    '  text-align: left;',
    '  cursor: pointer;',
    '  transition: border-color .16s ease, box-shadow .16s ease;',
    '}',
    'html.vscl-ranking-page .vscl-ranking-period-toggle:hover { border-color: rgba(28, 95, 168, .42); }',
    'html.vscl-ranking-page .vscl-ranking-period-dropdown.is-open .vscl-ranking-period-toggle { border-color: var(--vs-accent-2); box-shadow: 0 0 0 3px rgba(28, 95, 168, .1); }',
    'html.vscl-ranking-page .vscl-ranking-period-value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    'html.vscl-ranking-page .vscl-ranking-period-toggle .vscl-game-chevron { flex: 0 0 auto; width: 14px; height: 14px; color: var(--vs-muted); transition: transform .18s ease; }',
    'html.vscl-ranking-page .vscl-ranking-period-dropdown.is-open .vscl-game-chevron { transform: rotate(180deg); }',
    'html.vscl-ranking-page .vscl-ranking-period-menu {',
    '  position: absolute;',
    '  top: calc(100% + 6px);',
    '  left: 0;',
    '  z-index: 1050;',
    '  display: none;',
    '  width: max-content;',
    '  min-width: 100%;',
    '  max-width: 220px;',
    '  max-height: 260px;',
    '  padding: 6px;',
    '  overflow-y: auto;',
    '  background: #fff;',
    '  border: 1px solid var(--vs-line);',
    '  border-radius: 12px;',
    '  box-shadow: 0 16px 36px rgba(13, 19, 33, .16);',
    '}',
    'html.vscl-ranking-page .vscl-ranking-period-dropdown:last-child .vscl-ranking-period-menu { left: auto; right: 0; }',
    'html.vscl-ranking-page .vscl-ranking-period-dropdown.is-open .vscl-ranking-period-menu { display: block; }',
    'html.vscl-ranking-page .vscl-ranking-period-option {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: space-between;',
    '  gap: 10px;',
    '  padding: 8px 10px;',
    '  color: var(--vs-ink);',
    '  background: transparent;',
    '  border-radius: 8px;',
    '  font: 700 11px/1.2 var(--vs-body);',
    '  text-decoration: none !important;',
    '  white-space: nowrap;',
    '}',
    'html.vscl-ranking-page .vscl-ranking-period-option:hover { color: var(--vs-accent-2); background: #f4f7fb; }',
    'html.vscl-ranking-page .vscl-ranking-period-option.is-active { color: var(--vs-accent-2); background: rgba(28, 95, 168, .07); }',
    'html.vscl-ranking-page .vscl-ranking-period-check { flex: 0 0 auto; color: var(--vs-accent-2); font-size: 11px; font-weight: 800; }',
    'html.vscl-ranking-page .vscl-ranking-period-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }',
    'html.vscl-ranking-page .vscl-ranking-period-field > span { color: var(--vs-muted); font: 700 10px/1.2 var(--vs-body); letter-spacing: .03em; text-transform: uppercase; }',
    'html.vscl-ranking-page .vscl-ranking-select {',
    '  width: 100%;',
    '  min-height: 38px;',
    '  padding: 7px 9px !important;',
    '  color: var(--vs-ink) !important;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .13) !important;',
    '  border-radius: 10px !important;',
    '  font: 700 11px/1.2 var(--vs-body) !important;',
    '  cursor: pointer;',
    '}',
    'html.vscl-ranking-page .vscl-ranking-select:focus { border-color: var(--vs-accent-2) !important; box-shadow: 0 0 0 3px rgba(28, 95, 168, .12) !important; outline: 0; }',
    'html.vscl-ranking-page .vscl-ranking-table-card {',
    '  overflow-x: auto;',
    '  background: #fff;',
    '  border: 1px solid var(--vs-line);',
    '  border-radius: 20px;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 10px 28px rgba(13, 19, 33, .06);',
    '}',
    'html.vscl-ranking-page .vscl-ranking-table-card > table.table {',
    '  width: 100%;',
    '  margin: 0 !important;',
    '  border: 0 !important;',
    '  border-collapse: separate !important;',
    '  border-spacing: 0;',
    '  background: transparent;',
    '}',
    'html.vscl-ranking-page .vscl-ranking-table-card > table.table thead th {',
    '  padding: 13px 14px !important;',
    '  color: var(--vs-muted) !important;',
    '  background: #f8fafc !important;',
    '  border: 0 !important;',
    '  border-bottom: 1px solid var(--vs-line) !important;',
    '  font: 800 10px/1.2 var(--vs-body) !important;',
    '  letter-spacing: .05em;',
    '  text-transform: uppercase;',
    '  white-space: nowrap;',
    '}',
    'html.vscl-ranking-page .vscl-ranking-table-card > table.table tbody td {',
    '  padding: 12px 14px !important;',
    '  color: var(--vs-ink);',
    '  background: transparent;',
    '  border: 0 !important;',
    '  border-bottom: 1px solid rgba(13, 19, 33, .07) !important;',
    '  vertical-align: middle;',
    '}',
    'html.vscl-ranking-page .vscl-ranking-table-card > table.table tbody tr:last-child td { border-bottom: 0 !important; }',
    'html.vscl-ranking-page .vscl-ranking-table-card > table.table tbody tr:hover { background: #f7fbff; }',
    'html.vscl-ranking-page .vscl-ranking-table-card > table.table tbody td:first-child { color: var(--vs-accent-2); font-weight: 800; }',
    'html.vscl-ranking-page .vscl-ranking-table-card > table.table tbody td img { width: 40px !important; height: 40px !important; object-fit: cover; border-radius: 12px !important; border: 0 !important; }',
    'html.vscl-ranking-page .vscl-ranking-table-card > table.table tbody td a.text-reset { color: var(--vs-ink) !important; font-weight: 700 !important; }',
    'html.vscl-ranking-page .vscl-ranking-table-card > table.table tbody td small a { color: var(--vs-muted) !important; }',
    'html.vscl-ranking-page .vscl-ranking-table-card > table.table tbody td small a:hover { color: var(--vs-accent-2) !important; }',
    '@media (max-width: 991.98px) {',
    '  html.vscl-ranking-page .vscl-ranking-filters { position: static; }',
    '  html.vscl-ranking-page .container.pt-3 > .row > .col-3 { margin-bottom: 16px; }',
    '}',
    '.match-important-info .round-info > .mt-2 > .d-flex { display: grid !important; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; width: 272px; max-width: 100%; margin: 0 auto !important; }',
    '.match-important-info .round-info .score { display: flex !important; align-items: center !important; justify-content: center !important; min-width: 0 !important; padding: 0 !important; }',
    '.match-important-info .round-info .score h1 { margin: 0 !important; min-width: 0 !important; text-align: center !important; }',
    '.match-important-info .round-info .best-of { padding: 0 8px !important; text-align: center !important; }',
    'html.vscl-match-page .vscl-match-join-group {',
    '  display: inline-flex;',
    '  align-items: stretch;',
    '  width: 100%;',
    '  flex: 1 1 auto;',
    '  min-width: 0;',
    '  margin: 0 0 14px;',
    '}',
    'html.vscl-match-page .card:has(.vscl-match-join-group) { overflow: visible !important; }',
    'html.vscl-match-page .vscl-match-join-main {',
    '  flex: 1 1 auto;',
    '  min-width: 0;',
    '  min-height: 46px;',
    '  padding: 10px 20px;',
    '  color: #fff;',
    '  background: var(--vs-accent-2);',
    '  border: 1px solid var(--vs-accent-2);',
    '  border-right: 0;',
    '  border-radius: 10px 0 0 10px;',
    '  font: 800 13px/1.2 var(--vs-body);',
    '  letter-spacing: .02em;',
    '  text-transform: uppercase;',
    '  cursor: pointer;',
    '  transition: filter .16s ease, background .16s ease;',
    '}',
    'html.vscl-match-page .vscl-match-join-main:hover { filter: brightness(1.08); }',
    'html.vscl-match-page .vscl-match-join-dropdown { position: relative; display: flex; flex: 0 0 auto; }',
    'html.vscl-match-page .vscl-match-join-toggle {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  width: 46px;',
    '  min-height: 46px;',
    '  padding: 0;',
    '  color: #fff;',
    '  background: var(--vs-accent-2);',
    '  border: 1px solid var(--vs-accent-2);',
    '  border-left: 1px solid rgba(255, 255, 255, .28);',
    '  border-radius: 0 10px 10px 0;',
    '  cursor: pointer;',
    '  transition: filter .16s ease;',
    '}',
    'html.vscl-match-page .vscl-match-join-toggle:hover { filter: brightness(1.08); }',
    'html.vscl-match-page .vscl-match-join-toggle svg { width: 17px; height: 17px; }',
    'html.vscl-match-page .vscl-match-join-menu {',
    '  position: absolute;',
    '  top: calc(100% + 8px);',
    '  right: 0;',
    '  z-index: 1100;',
    '  display: none;',
    '  min-width: 190px;',
    '  padding: 6px;',
    '  background: #fff;',
    '  border: 1px solid var(--vs-line);',
    '  border-radius: 12px;',
    '  box-shadow: 0 16px 36px rgba(13, 19, 33, .16);',
    '}',
    'html.vscl-match-page .vscl-match-join-dropdown.is-open .vscl-match-join-menu { display: block; }',
    'html.vscl-match-page .vscl-match-join-menu-item {',
    '  display: flex;',
    '  align-items: center;',
    '  width: 100%;',
    '  padding: 9px 11px;',
    '  color: var(--vs-ink);',
    '  background: transparent;',
    '  border: 0;',
    '  border-radius: 8px;',
    '  font: 700 12px/1.2 var(--vs-body);',
    '  text-align: left;',
    '  cursor: pointer;',
    '}',
    'html.vscl-match-page .vscl-match-join-menu-item:hover { color: var(--vs-accent-2); background: #f4f7fb; }',
    'html.vscl-match-page .vscl-match-original-join-container,',
    'html.vscl-match-page .vscl-match-original-join,',
    'html.vscl-match-page .vscl-match-original-join-input { display: none !important; }',
    'html.vscl-tournament-stats-page .alert-info {',
    '  color: #1c5fa8 !important;',
    '  background: #eef5fd !important;',
    '  border: 1px solid rgba(28, 95, 168, .18) !important;',
    '  border-radius: 14px !important;',
    '}',
    'html.vscl-tournament-stats-page .alert-info .alert-heading { color: #1c5fa8 !important; }',
    'html.vscl-tournament-stats-page .card.mb-4 {',
    '  overflow: hidden;',
    '  border: 1px solid var(--vs-line) !important;',
    '  border-radius: 16px !important;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 8px 22px rgba(13, 19, 33, .05) !important;',
    '}',
    'html.vscl-tournament-stats-page .card.mb-4 > .card-body { padding: 10px !important; }',
    'html.vscl-tournament-stats-page .card.mb-4 > .card-body > .nav-justified {',
    '  display: flex;',
    '  gap: 4px;',
    '  width: 100%;',
    '  margin: 0 !important;',
    '  padding: 0 !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '}',
    'html.vscl-tournament-stats-page .card.mb-4 > .card-body > .nav-justified .nav-item { display: flex; flex: 1 1 0; min-width: 0; }',
    'html.vscl-tournament-stats-page .card.mb-4 > .card-body > .nav-justified .nav-link {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  width: 100%;',
    '  min-height: 38px;',
    '  padding: 9px 12px !important;',
    '  color: var(--vs-muted) !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 8px !important;',
    '  font: 700 12px/1.2 var(--vs-body) !important;',
    '  white-space: nowrap;',
    '}',
    'html.vscl-tournament-stats-page .card.mb-4 > .card-body > .nav-justified .nav-link:hover { color: var(--vs-accent-2) !important; background: rgba(28, 95, 168, .06) !important; }',
    'html.vscl-tournament-stats-page .card.mb-4 > .card-body > .nav-justified .nav-link.active { color: #fff !important; background: linear-gradient(120deg, var(--vs-accent) 0%, var(--vs-accent-2) 60%, var(--vs-blue) 100%) !important; box-shadow: 0 4px 12px rgba(15, 52, 96, .22) !important; }',
    'html.vscl-tournament-stats-page ul.nav-underline {',
    '  display: flex;',
    '  gap: 4px;',
    '  margin: 0 0 14px !important;',
    '  padding: 4px;',
    '  background: #fff;',
    '  border: 1px solid var(--vs-line) !important;',
    '  border-radius: 12px;',
    '  list-style: none;',
    '}',
    'html.vscl-tournament-stats-page ul.nav-underline .nav-item { display: flex; flex: 1 1 0; min-width: 0; }',
    'html.vscl-tournament-stats-page ul.nav-underline .nav-link {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  width: 100%;',
    '  min-height: 36px;',
    '  padding: 8px 12px !important;',
    '  color: var(--vs-muted) !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 8px !important;',
    '  font: 700 12px/1.2 var(--vs-body) !important;',
    '  text-align: center;',
    '}',
    'html.vscl-tournament-stats-page ul.nav-underline .nav-link:hover { color: var(--vs-accent-2) !important; background: rgba(28, 95, 168, .06) !important; }',
    'html.vscl-tournament-stats-page ul.nav-underline .nav-link.active { color: #fff !important; background: var(--vs-accent-2) !important; border-bottom-color: transparent !important; box-shadow: 0 3px 8px rgba(28, 95, 168, .18) !important; }',
    'html.vscl-tournament-stats-page .row > .col-4 > h5.card-title { margin-bottom: 10px; color: var(--vs-ink); font: 800 14px/1.25 var(--vs-display) !important; letter-spacing: -.02em; }',
    'html.vscl-tournament-stats-page .row > .col-4 > .list-group { overflow: visible; background: transparent !important; border: 0 !important; border-radius: 0 !important; }',
    'html.vscl-tournament-stats-page .row > .col-4 > .list-group > .list-group-item {',
    '  margin: 0 0 8px !important;',
    '  padding: 10px 12px !important;',
    '  background: #fff !important;',
    '  border: 1px solid var(--vs-line) !important;',
    '  border-radius: 12px !important;',
    '  box-shadow: 0 2px 8px rgba(13, 19, 33, .04) !important;',
    '}',
    'html.vscl-tournament-stats-page .row > .col-4 > .list-group > .list-group-item:hover { background: #f7fbff !important; border-color: rgba(58, 160, 232, .42) !important; }',
    'html.vscl-tournament-stats-page .row > .col-4 > .list-group > .list-group-item img { width: 40px !important; height: 40px !important; object-fit: cover; border-radius: 50% !important; }',
    'html.vscl-tournament-stats-page .row > .col-4 > .list-group > .list-group-item h6 a { color: var(--vs-ink) !important; }',
    'html.vscl-tournament-stats-page .row > .col-4 > .list-group > .list-group-item .small a { color: var(--vs-muted) !important; }',
    'html.vscl-tournament-stats-page .row > .col-4 > .list-group > .list-group-item > div:last-child:not(.d-flex) { color: var(--vs-accent-2); font: 800 13px/1.2 var(--vs-display) !important; }',
    'html.vscl-tournament-stats-page .vscl-tournament-table-card {',
    '  margin: 0 0 20px;',
    '  overflow-x: auto;',
    '  background: #fff;',
    '  border: 1px solid var(--vs-line);',
    '  border-radius: 16px;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 8px 22px rgba(13, 19, 33, .05);',
    '}',
    'html.vscl-tournament-stats-page .vscl-tournament-table-card > table.table {',
    '  width: 100%;',
    '  margin: 0 !important;',
    '  border: 0 !important;',
    '  border-collapse: separate !important;',
    '  border-spacing: 0;',
    '  background: transparent;',
    '}',
    'html.vscl-tournament-stats-page .vscl-tournament-table-card > table.table thead th {',
    '  padding: 11px 12px !important;',
    '  color: var(--vs-muted) !important;',
    '  background: #f8fafc !important;',
    '  border: 0 !important;',
    '  border-bottom: 1px solid var(--vs-line) !important;',
    '  font: 800 10px/1.2 var(--vs-body) !important;',
    '  letter-spacing: .04em;',
    '  text-transform: uppercase;',
    '  white-space: nowrap;',
    '}',
    'html.vscl-tournament-stats-page .vscl-tournament-table-card > table.table tbody td {',
    '  padding: 10px 12px !important;',
    '  color: var(--vs-ink);',
    '  background: transparent;',
    '  border: 0 !important;',
    '  border-bottom: 1px solid rgba(13, 19, 33, .07) !important;',
    '  vertical-align: middle;',
    '  font-size: 12px;',
    '}',
    'html.vscl-tournament-stats-page .vscl-tournament-table-card > table.table tbody tr:last-child td { border-bottom: 0 !important; }',
    'html.vscl-tournament-stats-page .vscl-tournament-table-card > table.table tbody tr:hover { background: #f7fbff; }',
    'html.vscl-tournament-stats-page .vscl-tournament-table-card > table.table tbody td img { width: 32px !important; height: 32px !important; object-fit: cover; border-radius: 8px !important; }',
    'html.vscl-tournament-stats-page .vscl-tournament-table-card > table.table tbody td a { color: var(--vs-accent-2) !important; }',
    'html.vscl-tournament-stats-page .row > .col-3.mb-4 > a.card.text-white {',
    '  position: relative;',
    '  display: block;',
    '  overflow: hidden;',
    '  aspect-ratio: 16 / 9;',
    '  border: 0 !important;',
    '  border-radius: 18px !important;',
    '  background: #0b1320;',
    '  box-shadow: 0 8px 24px rgba(13, 19, 33, .12);',
    '  text-decoration: none !important;',
    '  cursor: pointer;',
    '  transition: transform .18s ease, box-shadow .18s ease;',
    '}',
    'html.vscl-tournament-stats-page .row > .col-3.mb-4 > a.card.text-white > img.card-img { width: 100% !important; height: 100% !important; object-fit: cover; aspect-ratio: 16 / 9; }',
    'html.vscl-tournament-stats-page .row > .col-3.mb-4 > a.card.text-white > .card-img-overlay { padding: 0 !important; background: linear-gradient(180deg, rgba(7, 13, 25, .08), rgba(7, 13, 25, .55) 70%, rgba(7, 13, 25, .8)); transition: background .18s ease; }',
    'html.vscl-tournament-stats-page .row > .col-3.mb-4 > a.card.text-white .display-6 { color: #fff !important; font: 800 24px/1.1 var(--vs-display) !important; letter-spacing: -.02em; text-align: center; text-shadow: 0 2px 14px rgba(0, 0, 0, .5); }',
    'html.vscl-tournament-stats-page .row > .col-3.mb-4 > a.card.text-white::after {',
    '  content: "→";',
    '  position: absolute;',
    '  right: 12px;',
    '  bottom: 12px;',
    '  z-index: 2;',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  width: 34px;',
    '  height: 34px;',
    '  color: #fff;',
    '  background: rgba(255, 255, 255, .16);',
    '  border: 1px solid rgba(255, 255, 255, .35);',
    '  border-radius: 50%;',
    '  font: 800 16px/1 var(--vs-body);',
    '  backdrop-filter: blur(6px);',
    '  -webkit-backdrop-filter: blur(6px);',
    '  transition: transform .18s ease, background .18s ease;',
    '}',
    'html.vscl-tournament-stats-page .row > .col-3.mb-4 > a.card.text-white:hover { transform: translateY(-3px); box-shadow: 0 16px 36px rgba(13, 19, 33, .18); }',
    'html.vscl-tournament-stats-page .row > .col-3.mb-4 > a.card.text-white:hover > .card-img-overlay { background: linear-gradient(180deg, rgba(7, 13, 25, .16), rgba(7, 13, 25, .62) 70%, rgba(7, 13, 25, .88)); }',
    'html.vscl-tournament-stats-page .row > .col-3.mb-4 > a.card.text-white:hover::after { background: var(--vs-accent-2); transform: translateX(2px); }',
    'html.vscl-tournament-stats-page .row > .col-12.mb-4:has(> canvas) {',
    '  margin-bottom: 16px !important;',
    '  padding: 16px;',
    '  background: #fff;',
    '  border: 1px solid var(--vs-line);',
    '  border-radius: 18px;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 8px 22px rgba(13, 19, 33, .05);',
    '}',
    'html.vscl-tournament-stats-page .row > .col-12.mb-4:has(> canvas) > canvas { max-width: 100%; display: block; }',
    'html.vscl-tournament-stats-page .vscl-chart-original { display: none !important; }',
    'html.vscl-tournament-stats-page .vscl-chart-canvas { display: block; max-width: 100%; }',
    'html.vscl-tournament-stats-page .vscl-tournament-chart-card {',
    '  min-width: 0;',
    '  margin-bottom: 16px !important;',
    '  padding: 16px;',
    '  background: #fff;',
    '  border: 1px solid var(--vs-line);',
    '  border-radius: 18px;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 8px 22px rgba(13, 19, 33, .05);',
    '}',
    'html.vscl-tournament-stats-page .vscl-tournament-chart-card > canvas { display: block; max-width: 100%; }',
    'html.vscl-tournament-stats-page .vscl-tournament-chart-pair {',
    '  display: grid;',
    '  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);',
    '  gap: 16px;',
    '  align-items: stretch;',
    '  margin: 0 0 16px;',
    '}',
    'html.vscl-tournament-stats-page .vscl-tournament-chart-pair > .vscl-tournament-chart-card { margin-bottom: 0 !important; }',
    'html.vscl-tournament-stats-page .vscl-tournament-chart-pair > .vscl-tournament-chart-single {',
    '  grid-column: 1 / -1;',
    '}',
    '@media (max-width: 767.98px) {',
    '  html.vscl-tournament-stats-page .vscl-tournament-chart-pair { grid-template-columns: 1fr; }',
    '}',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) {',
    '  display: grid !important;',
    '  grid-template-columns: 290px minmax(0, 1fr);',
    '  grid-template-rows: auto 1fr;',
    '  align-items: stretch;',
    '  overflow: hidden;',
    '  border-radius: 20px !important;',
    '}',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-header {',
    '  display: flex !important;',
    '  flex-direction: column;',
    '  flex-wrap: nowrap;',
    '  align-items: stretch;',
    '  justify-content: flex-start !important;',
    '  gap: 16px;',
    '  grid-column: 1;',
    '  grid-row: 1;',
    '  padding: 18px !important;',
    '  background: #fff !important;',
    '  border-right: 1px solid var(--vs-line) !important;',
    '  border-bottom: 0 !important;',
    '}',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-header .nav { display: flex; flex-direction: column; flex-wrap: nowrap; gap: 4px; margin: 0; padding: 4px; background: #f8fafc; border: 1px solid var(--vs-line); border-radius: 12px; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-header .nav::before { display: block; width: 100%; padding: 2px 6px 4px; color: var(--vs-muted); font: 800 9px/1.2 var(--vs-body); letter-spacing: .08em; text-transform: uppercase; box-sizing: border-box; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-header .nav:nth-child(1)::before { content: "Показатель"; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-header .nav:nth-child(2)::before { content: "Сторона"; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-header .nav-item { display: flex; width: 100%; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-header .nav-link { display: flex; align-items: center; width: 100%; padding: 7px 10px !important; color: var(--vs-muted) !important; background: transparent !important; border: 0 !important; border-radius: 8px !important; font: 700 11px/1.2 var(--vs-body) !important; text-align: left; white-space: nowrap; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-header .nav-link:hover { color: var(--vs-accent-2) !important; background: #eef5fd !important; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-header .nav-link.active { color: #fff !important; background: var(--vs-accent-2) !important; box-shadow: 0 3px 8px rgba(28, 95, 168, .22) !important; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-body { grid-column: 2; grid-row: 1 / span 2; padding: 24px !important; background: radial-gradient(circle at 50% 35%, rgba(58, 160, 232, .12), transparent 58%), #f8fafc; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-body > .d-flex {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center !important;',
    '  width: 100%;',
    '  max-width: 100%;',
    '  height: 576px;',
    '  margin: 0 auto !important;',
    '  overflow: hidden;',
    '}',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-body > .d-flex > [id^="heatmap"] {',
    '  flex: 0 0 auto;',
    '  transform-origin: center center;',
    '  background: radial-gradient(circle at 50% 40%, #13243b 0%, #07101c 72%) !important;',
    '  border: 1.7778px solid rgba(58, 160, 232, .32) !important;',
    '  border-radius: 42.6667px !important;',
    '  box-shadow: 0 35.5556px 96px rgba(7, 16, 28, .28), 0 0 0 10.6667px rgba(28, 95, 168, .06) !important;',
    '}',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-body > .d-flex.vscl-heatmap-parent { overflow: visible; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-body.pb-0 {',
    '  grid-column: 1;',
    '  grid-row: 2;',
    '  padding: 0 18px 18px !important;',
    '  background: #fff !important;',
    '  border-right: 1px solid var(--vs-line) !important;',
    '}',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-body.pb-0 > .nav { display: flex; flex-direction: column; flex-wrap: nowrap; gap: 4px; margin: 0; padding: 4px; background: #f8fafc; border: 1px solid var(--vs-line); border-radius: 12px; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-body.pb-0 > .nav::before { content: "Тип гранаты"; display: block; width: 100%; padding: 2px 6px 4px; color: var(--vs-muted); font: 800 9px/1.2 var(--vs-body); letter-spacing: .08em; text-transform: uppercase; box-sizing: border-box; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-body.pb-0 > .nav .nav-item { display: flex; width: 100%; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-body.pb-0 > .nav .nav-link { display: flex; align-items: center; width: 100%; padding: 7px 10px !important; color: var(--vs-muted) !important; background: transparent !important; border: 0 !important; border-radius: 8px !important; font: 700 11px/1.2 var(--vs-body) !important; text-align: left; white-space: nowrap; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-body.pb-0 > .nav .nav-link:hover { color: var(--vs-accent-2) !important; background: #eef5fd !important; }',
    'html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-body.pb-0 > .nav .nav-link.active { color: #fff !important; background: var(--vs-accent-2) !important; box-shadow: 0 3px 8px rgba(28, 95, 168, .22) !important; }',
    'html.vscl-tournament-stats-page .vscl-heatmap-frame {',
    '  position: relative;',
    '  width: 576px;',
    '  max-width: 100%;',
    '  aspect-ratio: 1 / 1;',
    '  margin: 0 auto !important;',
    '  overflow: hidden;',
    '  isolation: isolate;',
    '  background: radial-gradient(circle at 50% 40%, #13243b 0%, #07101c 72%);',
    '  border: 1px solid rgba(58, 160, 232, .32);',
    '  border-radius: 24px;',
    '  box-shadow: 0 20px 54px rgba(7, 16, 28, .28), 0 0 0 6px rgba(28, 95, 168, .06);',
    '}',
    'html.vscl-tournament-stats-page [id^="heatmap"] {',
    '  position: relative;',
    '  width: 1024px !important;',
    '  height: 1024px !important;',
    '  max-width: none !important;',
    '  aspect-ratio: auto;',
    '  margin: 0 !important;',
    '  overflow: hidden !important;',
    '  background: transparent;',
    '  border: 0 !important;',
    '  border-radius: 0 !important;',
    '  box-shadow: none !important;',
    '  clip-path: none !important;',
    '  transform: scale(0.5625);',
    '  transform-origin: top left;',
    '}',
    'html.vscl-tournament-stats-page [id^="heatmap"] > img { display: block; width: 100% !important; height: 100% !important; object-fit: cover; border-radius: 0 !important; filter: saturate(1.12) contrast(1.04); }',
    'html.vscl-tournament-stats-page [id^="heatmap"] > canvas { width: 100% !important; height: 100% !important; left: 0 !important; top: 0 !important; border-radius: 0 !important; }',
    'html.vscl-tournament-stats-page [id^="heatmap"].vscl-heatmap-custom > canvas.heatmap-canvas { display: none !important; }',
    'html.vscl-tournament-stats-page .vscl-heatmap-frame::after {',
    '  content: "";',
    '  position: absolute;',
    '  inset: 0;',
    '  z-index: 3;',
    '  pointer-events: none;',
    '  border-radius: inherit;',
    '  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .12), inset 0 0 70px rgba(0, 0, 0, .34);',
    '}',
    '@media (max-width: 991.98px) {',
    '  html.vscl-tournament-stats-page .card:has([id^="heatmap"]) { display: block !important; }',
    '  html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-header { border-right: 0 !important; border-bottom: 1px solid var(--vs-line) !important; }',
    '  html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-body { grid-column: 1; }',
    '  html.vscl-tournament-stats-page .card:has([id^="heatmap"]) > .card-body.pb-0 { border-right: 0 !important; }',
    '}',
    '/* Tournament stage Groups */',
    'html.vscl-stage-page .card:has(.standings) {',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  box-shadow: none !important;',
    '  border-radius: 0 !important;',
    '  overflow: visible !important;',
    '}',
    'html.vscl-stage-page .card:has(.standings) > .card-header {',
    '  padding: 0 0 14px !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '}',
    'html.vscl-stage-page .card:has(.standings) > .card-header h4 {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 10px;',
    '  color: var(--vs-ink) !important;',
    '  font-size: 17px !important;',
    '  font-weight: 800 !important;',
    '}',
    'html.vscl-stage-page .card:has(.standings) > .card-header h4::before {',
    '  content: "";',
    '  width: 4px;',
    '  height: 19px;',
    '  border-radius: 99px;',
    '  background: var(--vs-accent-2);',
    '}',
    'html.vscl-stage-page .card:has(.standings) > .card-block.py-4 {',
    '  padding: 0 !important;',
    '  background: transparent !important;',
    '}',
    'html.vscl-stage-page .card:has(.standings) > .card-block.py-4 > .row {',
    '  display: grid !important;',
    '  grid-template-columns: repeat(2, minmax(0, 1fr));',
    '  gap: 20px;',
    '  margin: 0 !important;',
    '}',
    'html.vscl-stage-page .card:has(.standings) > .card-block.py-4 > .row > .col-6 {',
    '  width: auto !important;',
    '  max-width: none !important;',
    '  flex: none !important;',
    '  margin-bottom: 0 !important;',
    '  padding: 0 !important;',
    '}',
    'html.vscl-stage-page .col-6.mb-5:has(> .standings) {',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .18) !important;',
    '  border-radius: 18px !important;',
    '  box-shadow: 0 8px 24px rgba(13, 19, 33, .10), 0 1px 3px rgba(13, 19, 33, .06);',
    '  overflow: hidden;',
    '  padding: 0 !important;',
    '}',
    'html.vscl-stage-page .vscl-stage-group-head {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: space-between;',
    '  gap: 12px;',
    '  padding: 14px 16px;',
    '  background: linear-gradient(135deg, #eef6ff 0%, #dfecfa 100%);',
    '  border-bottom: 1px solid rgba(13, 19, 33, .12);',
    '}',
    'html.vscl-stage-page .vscl-stage-group-name {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 9px;',
    '  color: var(--vs-accent) !important;',
    '  font: 800 15px/1.2 var(--vs-body);',
    '  letter-spacing: 0;',
    '}',
    'html.vscl-stage-page .vscl-stage-group-name::before {',
    '  content: "";',
    '  width: 8px;',
    '  height: 8px;',
    '  border-radius: 50%;',
    '  background: var(--vs-blue);',
    '  box-shadow: 0 0 0 3px rgba(58, 160, 232, .18);',
    '}',
    'html.vscl-stage-page .standings {',
    '  width: 100%;',
    '  margin: 0 !important;',
    '  border: 0 !important;',
    '  border-collapse: separate !important;',
    '  border-spacing: 0;',
    '  background: #fff !important;',
    '  table-layout: fixed;',
    '}',
    'html.vscl-stage-page .standings th:not(:first-child),',
    'html.vscl-stage-page .standings td:not(:first-child) { width: 42px; }',
    'html.vscl-stage-page .standings thead tr { background: #e5eef8; }',
    'html.vscl-stage-page .standings thead th {',
    '  padding: 10px 8px !important;',
    '  color: #4d5a70 !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-bottom: 1px solid rgba(13, 19, 33, .16) !important;',
    '  font: 800 10px/1.2 var(--vs-body) !important;',
    '  letter-spacing: .04em;',
    '  text-align: center;',
    '  text-transform: uppercase;',
    '  white-space: nowrap;',
    '}',
    'html.vscl-stage-page .standings thead th:first-child {',
    '  padding-left: 14px !important;',
    '  color: var(--vs-accent) !important;',
    '  background: #d9e7f6 !important;',
    '  font-size: 13px !important;',
    '  letter-spacing: 0;',
    '  text-align: left;',
    '  text-transform: none;',
    '  box-shadow: inset 0 -1px 0 rgba(28, 95, 168, .16);',
    '}',
    'html.vscl-stage-page .vscl-stage-group-head + .standings thead th:first-child {',
    '  color: #4d5a70 !important;',
    '  background: transparent !important;',
    '  font-size: 10px !important;',
    '  letter-spacing: .04em;',
    '  text-transform: uppercase;',
    '  box-shadow: none !important;',
    '}',
    'html.vscl-stage-page .standings tbody tr { transition: background .15s ease; }',
    'html.vscl-stage-page .standings tbody tr[onclick] { cursor: pointer; }',
    'html.vscl-stage-page .standings tbody tr[onclick]:hover { background: #e8f2fc; }',
    'html.vscl-stage-page .standings tbody tr[onclick]:first-child { background: linear-gradient(90deg, rgba(58, 160, 232, .13), rgba(58, 160, 232, 0) 68%); }',
    'html.vscl-stage-page .standings tbody td {',
    '  padding: 10px 8px !important;',
    '  color: var(--vs-ink) !important;',
    '  border: 0 !important;',
    '  border-bottom: 1px solid #dbe3ed !important;',
    '  font: 700 12px/1.2 var(--vs-body) !important;',
    '  text-align: center;',
    '  vertical-align: middle;',
    '  white-space: nowrap;',
    '}',
    'html.vscl-stage-page .standings tbody td:first-child {',
    '  max-width: none;',
    '  overflow: hidden;',
    '  padding-left: 14px !important;',
    '  font-weight: 800 !important;',
    '  text-align: left;',
    '  text-overflow: ellipsis;',
    '}',
    'html.vscl-stage-page .standings tbody td.font-weight-bold { color: var(--vs-accent-2) !important; font-weight: 800 !important; }',
    'html.vscl-stage-page .standings tbody tr:has(.btn-white) { background: #e7eef7; }',
    'html.vscl-stage-page .standings tbody tr:has(.btn-white) td {',
    '  padding: 8px 12px !important;',
    '  border-bottom: 0 !important;',
    '}',
    'html.vscl-stage-page .standings .btn-white {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  width: 100%;',
    '  min-height: 34px;',
    '  margin: 0 !important;',
    '  padding: 7px 10px !important;',
    '  color: var(--vs-accent-2) !important;',
    '  background: #dfeefb !important;',
    '  border: 1px solid rgba(28, 95, 168, .22) !important;',
    '  border-radius: 8px !important;',
    '  font: 800 10px/1.2 var(--vs-body) !important;',
    '  box-shadow: none !important;',
    '  transition: background .15s ease, border-color .15s ease;',
    '}',
    'html.vscl-stage-page .standings .btn-white:hover { background: #d2e6f8 !important; border-color: rgba(28, 95, 168, .4) !important; }',
    'html.vscl-stage-page .matches-list {',
    '  margin: 0 !important;',
    '  padding: 4px 10px 12px !important;',
    '  list-style: none;',
    '  background: #edf3fa;',
    '  border-top: 1px solid rgba(13, 19, 33, .14);',
    '}',
    'html.vscl-stage-page .matches-list > li.text-center {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 6px;',
    '  margin: 0 !important;',
    '  padding: 12px 4px 6px !important;',
    '  color: #4c5a70 !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  font: 800 9px/1.2 var(--vs-body) !important;',
    '  letter-spacing: .08em;',
    '  text-align: left !important;',
    '  text-transform: uppercase;',
    '}',
    'html.vscl-stage-page .matches-list > li.text-center::before {',
    '  content: "";',
    '  width: 5px;',
    '  height: 5px;',
    '  border-radius: 50%;',
    '  background: var(--vs-blue);',
    '}',
    'html.vscl-stage-page .matches-item {',
    '  display: grid !important;',
    '  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);',
    '  align-items: center;',
    '  gap: 2px 8px;',
    '  margin: 0 0 6px !important;',
    '  padding: 8px 10px !important;',
    '  background: #fff;',
    '  border: 1px solid rgba(13, 19, 33, .18) !important;',
    '  border-radius: 10px !important;',
    '  cursor: pointer;',
    '  transition: border-color .15s ease, box-shadow .15s ease, transform .15s ease;',
    '}',
    'html.vscl-stage-page .matches-item:hover {',
    '  border-color: rgba(58, 160, 232, .58) !important;',
    '  box-shadow: 0 5px 14px rgba(13, 19, 33, .13);',
    '  transform: translateY(-1px);',
    '}',
    'html.vscl-stage-page .matches-item .time {',
    '  grid-column: 1 / -1;',
    '  color: #56637a;',
    '  font: 600 9.5px/1.2 var(--vs-body);',
    '  margin-bottom: 2px;',
    '  text-align: center;',
    '}',
    'html.vscl-stage-page .matches-item .team {',
    '  min-width: 0;',
    '  overflow: hidden;',
    '  color: var(--vs-ink);',
    '  font: 700 11.5px/1.25 var(--vs-body);',
    '  text-overflow: ellipsis;',
    '  white-space: nowrap;',
    '}',
    'html.vscl-stage-page .matches-item .team.text-right { text-align: right; }',
    'html.vscl-stage-page .matches-item .team.text-left { text-align: left; }',
    'html.vscl-stage-page .matches-item .score { display: flex; align-items: center; justify-content: center; padding: 0 !important; color: var(--vs-muted); font: 800 11.5px/1 var(--vs-body); }',
    'html.vscl-stage-page .matches-item .score .result {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 3px;',
    '  padding: 3px 7px;',
    '  color: var(--vs-ink);',
    '  background: #e9eff7;',
    '  border: 1px solid rgba(13, 19, 33, .12);',
    '  border-radius: 7px;',
    '  font: 800 11.5px/1 var(--vs-body);',
    '  white-space: nowrap;',
    '}',
    'html.vscl-stage-page .matches-item .score .opponent.win { color: #0d7a3e; }',
    'html.vscl-stage-page .matches-item .score .opponent.lose { color: #6b7688; }',
    'html.vscl-stage-page .matches-list .matches-item:last-child { margin-bottom: 0 !important; }',
    '@media (max-width: 991.98px) {',
    '  html.vscl-stage-page .card:has(.standings) > .card-block.py-4 > .row { grid-template-columns: 1fr; }',
    '}',
    '/* Matches and Tournaments filters */',
    'html.vscl-filters-page .vscl-filters-enhanced select.vscl-filter-native,',
    'html.vscl-filters-page .vscl-filters-enhanced .vscl-filter-original,',
    'html.vscl-filters-page .vscl-filters-enhanced .ts-wrapper,',
    'html.vscl-filters-page .vscl-filters-enhanced .ts-dropdown { display: none !important; }',
    'html.vscl-filters-page #filters { overflow: visible; }',
    'html.vscl-filters-page #filters .form-group { min-width: 0; }',
    'html.vscl-filters-page .vscl-filter-dropdown { position: relative; width: 100%; min-width: 0; }',
    'html.vscl-filters-page .vscl-filter-toggle {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 8px;',
    '  width: 100%;',
    '  min-height: 42px;',
    '  padding: 6px 9px 6px 10px;',
    '  color: var(--vs-ink);',
    '  background: #fff;',
    '  border: 1px solid rgba(13, 19, 33, .13);',
    '  border-radius: 10px;',
    '  font: 700 12px/1.2 var(--vs-body);',
    '  text-align: left;',
    '  cursor: pointer;',
    '  transition: border-color .16s ease, box-shadow .16s ease;',
    '}',
    'html.vscl-filters-page .vscl-filter-toggle:hover { border-color: rgba(28, 95, 168, .42); }',
    'html.vscl-filters-page .vscl-filter-dropdown.is-open .vscl-filter-toggle { border-color: var(--vs-accent-2); box-shadow: 0 0 0 3px rgba(28, 95, 168, .1); }',
    'html.vscl-filters-page .vscl-filter-value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    'html.vscl-filters-page .vscl-filter-toggle .vscl-game-chevron { flex: 0 0 auto; width: 14px; height: 14px; color: var(--vs-muted); transition: transform .18s ease; }',
    'html.vscl-filters-page .vscl-filter-dropdown.is-open .vscl-game-chevron { transform: rotate(180deg); }',
    'html.vscl-filters-page .vscl-filter-dropdown .vscl-game-icon-wrap { width: 30px; height: 30px; box-shadow: 0 4px 10px rgba(13, 19, 33, .14); }',
    'html.vscl-filters-page .vscl-filter-dropdown .vscl-game-icon { width: 15px; height: 15px; }',
    'html.vscl-filters-page .vscl-filter-game-generic svg { display: block; width: 16px; height: 16px; color: #fff; }',
    'html.vscl-filters-page .vscl-filter-menu {',
    '  position: absolute;',
    '  top: calc(100% + 6px);',
    '  left: 0;',
    '  z-index: 1060;',
    '  display: none;',
    '  width: max-content;',
    '  min-width: 100%;',
    '  max-width: 280px;',
    '  max-height: 300px;',
    '  padding: 6px;',
    '  overflow-y: auto;',
    '  background: #fff;',
    '  border: 1px solid var(--vs-line);',
    '  border-radius: 12px;',
    '  box-shadow: 0 16px 36px rgba(13, 19, 33, .16);',
    '}',
    'html.vscl-filters-page .vscl-filter-dropdown.is-open .vscl-filter-menu { display: block; }',
    'html.vscl-filters-page .vscl-filter-option {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 9px;',
    '  width: 100%;',
    '  padding: 8px 10px;',
    '  color: var(--vs-ink);',
    '  background: transparent;',
    '  border: 0;',
    '  border-radius: 8px;',
    '  font: 700 11px/1.2 var(--vs-body);',
    '  text-align: left;',
    '  white-space: nowrap;',
    '  cursor: pointer;',
    '}',
    'html.vscl-filters-page .vscl-filter-option:hover { color: var(--vs-accent-2); background: #f4f7fb; }',
    'html.vscl-filters-page .vscl-filter-option.is-active { color: var(--vs-accent-2); background: rgba(28, 95, 168, .07); }',
    'html.vscl-filters-page .vscl-filter-option .vscl-game-icon-wrap { width: 26px; height: 26px; box-shadow: none; }',
    'html.vscl-filters-page .vscl-filter-option .vscl-game-icon { width: 14px; height: 14px; }',
    'html.vscl-filters-page .vscl-filter-option .vscl-filter-option-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }',
    'html.vscl-filters-page .vscl-filter-check { flex: 0 0 auto; color: var(--vs-accent-2); font-size: 11px; font-weight: 800; }',
    '@media (max-width: 991.98px) {',
    '  html.vscl-filters-page .vscl-filter-menu { max-width: min(80vw, 280px); }',
    '}',
    '/* Tournament cards: list group and action button form one continuous block. */',
    'html.vscl-filters-page .card.mb-4.box-shadow > .list-group.list-group-flush {',
    '  border-bottom-left-radius: 0 !important;',
    '  border-bottom-right-radius: 0 !important;',
    '}',
    'html.vscl-filters-page .card.mb-4.box-shadow > .btn.btn-block.btn-light.rounded-0 {',
    '  border-radius: 0 !important;',
    '}',
    '/* Events page */',
    'html.vscl-events-page .card-deck {',
    '  display: flex;',
    '  flex-wrap: wrap;',
    '  align-items: stretch;',
    '  gap: 22px;',
    '  margin: 0 0 22px !important;',
    '}',
    'html.vscl-events-page .card-deck > .card.mb-4.box-shadow {',
    '  flex: 1 1 300px;',
    '  max-width: 21rem !important;',
    '  margin: 0 !important;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .16) !important;',
    '  border-radius: var(--vs-radius-lg) !important;',
    '  box-shadow: 0 8px 24px rgba(13, 19, 33, .10), 0 1px 3px rgba(13, 19, 33, .06) !important;',
    '  overflow: hidden;',
    '}',
    'html.vscl-events-page .card-deck > .card > a > img.card-img-top { display: block; width: 100%; height: 180px; object-fit: cover; }',
    'html.vscl-events-page .card-deck > .card > .card-body { padding: 14px 16px !important; background: #fff !important; }',
    'html.vscl-events-page .card-deck > .card > .card-body .card-title { font-size: 15px !important; line-height: 1.3 !important; }',
    'html.vscl-events-page .card-deck > .card > .card-body .card-title a { color: var(--vs-ink) !important; }',
    'html.vscl-events-page .card-deck > .card > .list-group.list-group-flush { margin: 0 !important; padding: 8px 14px 10px !important; background: #fff !important; border-radius: 0 !important; }',
    'html.vscl-events-page .card-deck > .card > .list-group.list-group-flush > .list-group-item { padding: 8px 0 !important; color: #4c5a70 !important; background: transparent !important; border: 0 !important; border-bottom: 1px solid #edf0f4 !important; font: 700 11.5px/1.35 var(--vs-body) !important; }',
    'html.vscl-events-page .card-deck > .card > .list-group.list-group-flush > .list-group-item:last-child { border-bottom: 0 !important; }',
    'html.vscl-events-page .card-deck > .card > .btn.btn-block.btn-light.rounded-0 { padding: 12px 14px !important; color: var(--vs-accent-2) !important; background: #f4f8fc !important; border: 0 !important; border-top: 1px solid var(--vs-line) !important; border-radius: 0 !important; font: 800 11px/1.2 var(--vs-body) !important; box-shadow: none !important; }',
    'html.vscl-events-page .card-deck > .card > .btn.btn-block.btn-light.rounded-0:hover { background: #e7f1fb !important; transform: none !important; }',
    'html.vscl-events-page .col-4 > #filter { margin-bottom: 14px !important; padding: 10px !important; background: #fff !important; border: 1px solid var(--vs-line) !important; border-radius: 16px !important; box-shadow: var(--vs-shadow-1); }',
    'html.vscl-events-page .col-4 > #filter > .col-6 { padding-left: 5px !important; padding-right: 5px !important; }',
    'html.vscl-events-page .col-4 > h4 { display: flex; align-items: center; gap: 9px; margin: 18px 0 12px !important; font-size: 15px !important; }',
    'html.vscl-events-page .col-4 > h4::before { content: ""; width: 4px; height: 17px; border-radius: 99px; background: var(--vs-accent-2); }',
    'html.vscl-events-page .col-4 > .list-group { display: flex; flex-direction: column; gap: 8px; padding: 0 !important; background: transparent !important; border-radius: 0 !important; overflow: visible !important; }',
    'html.vscl-events-page .col-4 > .list-group > .list-group-item { padding: 10px 12px !important; background: #fff !important; border: 1px solid rgba(13, 19, 33, .14) !important; border-radius: 12px !important; box-shadow: 0 2px 8px rgba(13, 19, 33, .04); transition: border-color .16s ease, box-shadow .16s ease, transform .16s ease; }',
    'html.vscl-events-page .col-4 > .list-group > .list-group-item:hover { border-color: rgba(58, 160, 232, .5) !important; box-shadow: 0 5px 14px rgba(13, 19, 33, .08); transform: translateY(-1px); }',
    'html.vscl-events-page .col-4 > .list-group > .list-group-item .d-flex.flex-column { min-width: 0; }',
    'html.vscl-events-page .col-4 > .list-group > .list-group-item span.text-truncate { color: var(--vs-ink); font: 700 12px/1.35 var(--vs-body); }',
    'html.vscl-events-page .col-4 > .list-group > .list-group-item small.text-muted { color: var(--vs-muted) !important; font-size: 10px !important; }',
    'html.vscl-events-page .list-group-item .vscl-event-disc-icon, html.vscl-home-page .list-group-item .vscl-event-disc-icon { display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; width: 34px; height: 34px; margin-right: 10px; background: var(--vs-accent-2); border-radius: 50%; vertical-align: middle; box-sizing: border-box; }',
    'html.vscl-events-page .list-group-item .vscl-event-disc-icon img, html.vscl-home-page .list-group-item .vscl-event-disc-icon img { display: block; width: 20px !important; height: 20px !important; margin: 0 !important; padding: 0 !important; background: transparent !important; border: 0 !important; border-radius: 0 !important; filter: brightness(0) invert(1) !important; object-fit: contain; }',
    'html.vscl-home-page .list-group-item .vscl-event-disc-icon { width: 27px; height: 27px; margin-right: 8px; }',
    'html.vscl-home-page .list-group-item .vscl-event-disc-icon img { width: 16px !important; height: 16px !important; }',
    'html.vscl-events-page .col-4 .row > .col-12 > .list-group { background: #fff !important; border: 1px solid var(--vs-line) !important; border-radius: 14px !important; overflow: hidden; }',
    'html.vscl-events-page .col-4 .row > .col-12 > .list-group > .list-group-item { padding: 10px 12px !important; color: #4c5a70 !important; background: #fff !important; border: 0 !important; border-bottom: 1px solid #edf0f4 !important; font: 700 11.5px/1.3 var(--vs-body) !important; }',
    'html.vscl-events-page .col-4 .row > .col-12 > .list-group > .list-group-item:last-child { border-bottom: 0 !important; }',
    'html.vscl-top-players-page .container.pt-3 > form.vscl-top-players-filters {',
    '  width: 100%;',
    '  margin: 0 0 18px;',
    '  padding: 16px;',
    '  background: #fff;',
    '  border: 1px solid rgba(13, 19, 33, .08);',
    '  border-radius: 20px;',
    '  box-shadow: 0 1px 2px rgba(13, 19, 33, .05), 0 10px 28px rgba(13, 19, 33, .06);',
    '}',
    'html.vscl-top-players-page .vscl-top-players-filters > .row {',
    '  display: grid;',
    '  grid-template-columns: repeat(3, minmax(0, 1fr));',
    '  gap: 12px;',
    '  margin: 0;',
    '}',
    'html.vscl-top-players-page .vscl-top-players-filters .col-4 {',
    '  width: auto;',
    '  max-width: none;',
    '  flex: none;',
    '  padding: 0;',
    '}',
    'html.vscl-top-players-page .vscl-top-players-filters .form-group {',
    '  display: flex;',
    '  flex-direction: column;',
    '  gap: 7px;',
    '  min-width: 0;',
    '  margin: 0;',
    '}',
    'html.vscl-top-players-page .vscl-top-players-filters label {',
    '  margin: 0;',
    '  color: #6b7385;',
    '  font: 700 10px/1.2 var(--vs-body, "Manrope", sans-serif);',
    '  letter-spacing: .05em;',
    '  text-transform: uppercase;',
    '}',
    'html.vscl-top-players-page .vscl-top-players-filters select {',
    '  width: 100%;',
    '  min-height: 38px;',
    '  padding: 7px 9px !important;',
    '  color: #283147 !important;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .13) !important;',
    '  border-radius: 10px !important;',
    '  font: 700 11px/1.2 var(--vs-body, "Manrope", sans-serif) !important;',
    '  cursor: pointer;',
    '}',
    'html.vscl-top-players-page .vscl-top-players-filters select:focus {',
    '  outline: 0 !important;',
    '  border-color: var(--vs-accent-2) !important;',
    '  box-shadow: 0 0 0 3px rgba(28, 95, 168, .12) !important;',
    '}',
    'html.vscl-top-players-page .vscl-top-players-filters .invalid-feedback { display: none !important; }',
    '@media (max-width: 767.98px) {',
    '  html.vscl-top-players-page .vscl-top-players-filters > .row { grid-template-columns: 1fr; }',
    '}',
    "/* Match chat: brought into the updated card and form language. */",
    ".vscl-match-chat {",
    "  overflow: hidden !important;",
    "  color: var(--vs-ink);",
    "  background: #ffffff !important;",
    "  border: 1px solid var(--vs-line) !important;",
    "  border-radius: 16px !important;",
    "  box-shadow: 0 2px 4px rgba(13, 19, 33, .04), 0 12px 26px rgba(15, 52, 96, .06) !important;",
    "  font-family: var(--vs-body);",
    "}",
    ".vscl-match-chat-title {",
    "  margin: 0 !important;",
    "  padding: 15px 16px !important;",
    "  color: var(--vs-ink) !important;",
    "  background: transparent !important;",
    "  border-bottom: 1px solid var(--vs-line) !important;",
    "  font: 800 16px/1.25 var(--vs-display) !important;",
    "  letter-spacing: -.01em;",
    "}",
    ".vscl-match-chat,",
    ".vscl-match-chat > .card-header,",
    ".vscl-match-chat .vscl-match-chat-title { border-top-left-radius: 16px !important; border-top-right-radius: 16px !important; }",
    ".vscl-match-chat > .card-header { overflow: hidden !important; background: transparent !important; }",
    ".vscl-match-chat .card-body { padding: 14px 16px 16px !important; }",
    ".vscl-match-chat .vscl-chat-bubble {",
    "  color: var(--vs-ink) !important;",
    "  background: #eef5fb !important;",
    "  background-image: none !important;",
    "  border: 1px solid rgba(0, 123, 255, .14) !important;",
    "  border-radius: 12px 12px 12px 4px !important;",
    "  box-shadow: none !important;",
    "  font-size: 12px !important;",
    "  line-height: 1.5 !important;",
    "  padding: 10px 12px !important;",
    "}",
    ".vscl-match-chat .vscl-chat-bubble * { color: inherit !important; }",
    ".vscl-match-chat .vscl-chat-bubble::before,",
    ".vscl-match-chat .vscl-chat-bubble::after { content: none !important; display: none !important; background: transparent !important; border-color: transparent !important; }",
    ".vscl-match-chat .vscl-chat-bubble .vscl-chat-bubble { padding: 0 !important; color: inherit !important; background: transparent !important; border-color: transparent !important; border-radius: 0 !important; box-shadow: none !important; }",
    ".vscl-match-chat .vscl-chat-meta { color: var(--vs-muted) !important; font-size: 9px !important; line-height: 1.3 !important; }",
    ".vscl-match-chat textarea,",
    ".vscl-match-chat input[type=\"text\"],",
    ".vscl-match-chat [contenteditable=\"true\"] {",
    "  box-sizing: border-box;",
    "  width: 100%;",
    "  min-height: 76px;",
    "  padding: 10px 12px !important;",
    "  color: var(--vs-ink) !important;",
    "  background: #f8fafc !important;",
    "  border: 1px solid var(--vs-line-strong) !important;",
    "  border-radius: 10px !important;",
    "  box-shadow: none !important;",
    "  font: 500 12px/1.45 var(--vs-body) !important;",
    "  outline: 0 !important;",
    "  resize: vertical;",
    "}",
    ".vscl-match-chat textarea:focus,",
    ".vscl-match-chat input[type=\"text\"]:focus,",
    ".vscl-match-chat [contenteditable=\"true\"]:focus {",
    "  background: #ffffff !important;",
    "  border-color: var(--vs-accent-2) !important;",
    "  box-shadow: 0 0 0 3px rgba(0, 123, 255, .1) !important;",
    "}",
    ".vscl-match-chat .vscl-chat-send {",
    "  color: #ffffff !important;",
    "  background: var(--vs-accent-2) !important;",
    "  border: 1px solid var(--vs-accent-2) !important;",
    "  border-radius: 8px !important;",
    "  box-shadow: 0 3px 8px rgba(0, 123, 255, .18) !important;",
    "  font-weight: 700 !important;",
    "}",
    ".vscl-match-chat .vscl-chat-send:hover { filter: brightness(.94); }",
    ".vscl-match-chat small { color: var(--vs-muted) !important; }"
  ].join('\n');

  var navCss = [
    '.vscl-game-icon-wrap {',
    '  position: relative;',
    '  display: inline-flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  flex: 0 0 auto;',
    '  overflow: hidden;',
    '  color: #fff;',
    '  border-radius: 50%;',
    '}',
    '.vscl-game-icon-wrap .vscl-game-icon {',
    '  display: block;',
    '  position: absolute;',
    '  top: 50%;',
    '  left: 50%;',
    '  transform: translate(-50%, -50%);',
    '  width: 18px;',
    '  height: 18px;',
    '  margin: 0;',
    '  object-fit: contain;',
    '  filter: brightness(0) invert(1);',
    '  opacity: .92;',
    '}',
    '.vscl-game-icon-wrap.vscl-game-icon-fallback {',
    '  font: 800 9px/1 var(--vs-body);',
    '  letter-spacing: .02em;',
    '}',
    '.navbar-nav > .nav-item.dropdown.bg-white.border.game-context.d-none.d-xl-block:not(.vscl-game-context-enhanced) {',
    '  width: 42px !important;',
    '  height: 42px !important;',
    '  min-height: 42px;',
    '  padding: 0 !important;',
    '  overflow: visible !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 50% !important;',
    '  box-shadow: none !important;',
    '}',
    '.navbar-nav > .nav-item.dropdown.bg-white.border.game-context.d-none.d-xl-block:not(.vscl-game-context-enhanced) > .nav-link {',
    '  display: flex !important;',
    '  align-items: center !important;',
    '  justify-content: center !important;',
    '  width: 42px !important;',
    '  height: 42px !important;',
    '  min-height: 42px !important;',
    '  padding: 0 !important;',
    '  color: transparent !important;',
    '  font-size: 0 !important;',
    '  background: transparent !important;',
    '  border: 2px solid transparent !important;',
    '  border-radius: 50% !important;',
    '  box-shadow: none !important;',
    '}',
    '.navbar-nav > .nav-item.dropdown.bg-white.border.game-context.d-none.d-xl-block:not(.vscl-game-context-enhanced) > .nav-link::after { display: none !important; }',
    '.navbar-nav > .nav-item.dropdown.bg-white.border.game-context.d-none.d-xl-block.vscl-game-context-enhanced {',
    '  width: 42px !important;',
    '  height: 42px !important;',
    '  min-height: 42px;',
    '  padding: 0 !important;',
    '  overflow: visible !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 50% !important;',
    '  box-shadow: none !important;',
    '}',
    '.navbar-nav > .nav-item.dropdown.bg-white.border.game-context.d-none.d-xl-block.vscl-game-context-enhanced > .nav-link {',
    '  display: flex !important;',
    '  align-items: center !important;',
    '  justify-content: center !important;',
    '  width: 42px !important;',
    '  height: 42px !important;',
    '  min-height: 42px !important;',
    '  padding: 0 !important;',
    '  color: #fff !important;',
    '  background: transparent !important;',
    '  border: 2px solid rgba(15, 52, 96, .16) !important;',
    '  border-radius: 50% !important;',
    '  box-shadow: none !important;',
    '  transition: border-color .16s ease;',
    '}',
    '.navbar-nav > .nav-item.dropdown.bg-white.border.game-context.d-none.d-xl-block.vscl-game-context-enhanced > .nav-link:hover {',
    '  border-color: rgba(15, 52, 96, .42) !important;',
    '}',
    '.navbar-nav > .nav-item.dropdown.bg-white.border.game-context.d-none.d-xl-block.vscl-game-context-enhanced > .nav-link::after { display: none !important; }',
    '.navbar-nav > .nav-item.dropdown.bg-white.border.game-context.d-none.d-xl-block.vscl-game-context-enhanced > .nav-link .vscl-game-icon-wrap { width: 34px; height: 34px; box-shadow: 0 4px 12px rgba(13, 19, 33, .16); }',
    '.navbar-nav > .nav-item.dropdown.bg-white.border.game-context.d-none.d-xl-block.vscl-game-context-enhanced > .nav-link .vscl-game-icon { width: 21px; height: 21px; }',
    '.game-context.vscl-game-context-enhanced .dropdown-menu {',
    '  top: 100% !important;',
    '  left: auto !important;',
    '  right: 0 !important;',
    '  min-width: 235px;',
    '  max-height: calc(100vh - 120px);',
    '  margin-top: 10px !important;',
    '  padding: 6px !important;',
    '  overflow-y: auto !important;',
    '  background: #fff !important;',
    '  border: 1px solid rgba(13, 19, 33, .1) !important;',
    '  border-radius: 12px !important;',
    '  box-shadow: 0 16px 36px rgba(13, 19, 33, .16) !important;',
    '}',
    '.game-context.vscl-game-context-enhanced .dropdown-menu form { margin: 0 !important; }',
    '.game-context.vscl-game-context-enhanced .dropdown-item {',
    '  display: flex !important;',
    '  align-items: center !important;',
    '  gap: 10px !important;',
    '  width: 100% !important;',
    '  padding: 8px 9px !important;',
    '  color: #3b465a !important;',
    '  background: transparent !important;',
    '  border: 0 !important;',
    '  border-radius: 8px !important;',
    '  box-shadow: none !important;',
    '  font: 600 12px/1.2 var(--vs-body) !important;',
    '  text-align: left !important;',
    '  text-decoration: none !important;',
    '  text-transform: none !important;',
    '  letter-spacing: normal !important;',
    '}',
    '.game-context.vscl-game-context-enhanced .dropdown-item:hover { color: #0f3460 !important; background: #f4f7fb !important; }',
    '.game-context.vscl-game-context-enhanced .dropdown-item.is-active { color: #0f3460 !important; background: rgba(15, 52, 96, .07) !important; }',
    '.game-context.vscl-game-context-enhanced .dropdown-item .vscl-game-icon-wrap { width: 26px; height: 26px; }',
    '.game-context.vscl-game-context-enhanced .dropdown-item .vscl-game-icon { width: 17px; height: 17px; }',
    '.game-context.vscl-game-context-enhanced .vscl-nav-game-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.game-context.vscl-game-context-enhanced .vscl-nav-game-check { flex: 0 0 auto; margin-left: auto; color: var(--vs-accent-2); font-size: 12px; font-weight: 800; }'
  ].join('\n');

  var settings = { enabled: true, features: { redesign: true } };
  var active = true;
  var mounted = false;
  var navMounted = false;
  var NAV_STYLE_ID = 'vscl-game-context-style';

  function normalizeSettings(raw) {
    var source = raw && typeof raw === 'object' ? raw : {};
    var features = source.features && typeof source.features === 'object' ? source.features : {};
    return {
      enabled: source.enabled !== false,
      features: {
        redesign: features.redesign !== false
      }
    };
  }

  function isAdminPage() {
    return /^\/admin(?:\/|$)/.test(location.pathname);
  }

  function isActive() {
    return settings.enabled && settings.features.redesign && !isAdminPage();
  }

  function isPlayerPage() {
    return /^\/player\/\d+\/[^/?#]+(?:\/.*)?$/.test(location.pathname);
  }

  function isTeamPage() {
    return /^\/team\/\d+\/[^/?#]+(?:\/.*)?$/.test(location.pathname) ||
      /^\/stats\/team\/\d+(?:\/.*)?$/.test(location.pathname);
  }

  function isSettingsPage() {
    return /^\/user\/settings(?:\/.*)?$/.test(location.pathname);
  }

  function isRankingPage() {
    return /^\/stats\/team\/ranking(?:\/.*)?$/.test(location.pathname);
  }

  function isTopPlayersPage() {
    return /^\/stats\/(?:top|ranking)(?:\/|$)/.test(location.pathname);
  }

  function isMatchPage() {
    return /^\/tournaments\/\d+\/matches\/\d+(?:\/.*)?$/.test(location.pathname) ||
      /^\/matches\/\d+(?:\/.*)?$/.test(location.pathname);
  }

  function isTournamentStatsPage() {
    return /^\/tournaments\/\d+\/stats(?:\/.*)?$/.test(location.pathname) ||
      /^\/stats\/heatmaps?(?:\/.*)?$/.test(location.pathname);
  }

  function isStagePage() {
    return /^\/tournaments\/\d+\/stages(?:\/.*)?$/.test(location.pathname);
  }

  function isFiltersPage() {
    return /^\/matches\/list(?:\/.*)?$/.test(location.pathname) ||
      /^\/tournaments(?:\/(?:actual|past|list\/actual|list\/past))?\/?$/.test(location.pathname) ||
      /^\/events\/\d+(?:\/.*)?$/.test(location.pathname);
  }

  function isEventsPage() {
    return /^\/events(?:\/.*)?$/.test(location.pathname);
  }

  function isHomePage() {
    return location.pathname === '/';
  }

  function mountStyle() {
    var style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = css;
    }
    var parent = document.head || document.documentElement;
    if (parent && style.parentNode !== parent) parent.appendChild(style);
    mounted = true;
  }

  function removeStyle() {
    var style = document.getElementById(STYLE_ID);
    if (style && style.parentNode) style.parentNode.removeChild(style);
    mounted = false;
  }

  function mountNavStyle() {
    var style = document.getElementById(NAV_STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = NAV_STYLE_ID;
      style.textContent = navCss;
    }
    var parent = document.head || document.documentElement;
    if (parent && style.parentNode !== parent) parent.appendChild(style);
    navMounted = true;
  }

  function removeNavStyle() {
    var style = document.getElementById(NAV_STYLE_ID);
    if (style && style.parentNode) style.parentNode.removeChild(style);
    navMounted = false;
  }

  var gameSelector = null;
  var globalGameListeners = false;
  var navEnhancement = null;
  var rankingEnhancement = null;
  var topPlayersEnhancement = null;
  var matchJoinEnhancement = null;
  var filterEnhancement = null;
  var stageEnhancement = null;
  var eventsEnhancement = null;
  var tournamentStatsEnhancement = null;
  var disciplineCards = null;
  var disciplineOptions = null;
  var disciplineIndex = 0;
  var disciplineOriginalShow = null;
  var disciplineAccordion = null;
  var disciplineHeaderRecords = [];
  var predictionCard = null;
  var predictionOriginalRow = null;
  var predictionOriginalParent = null;
  var predictionOriginalNext = null;

  function cleanText(value) {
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

  function gameIconSlug(id, name) {
    var byId = {
      '3': 'cs2',
      '2': 'dota2',
      '4': 'fifa',
      '7': 'mlbb',
      '8': 'stdf',
      '9': 'lol',
      '10': 'tekken',
      '11': 'tanki',
      '12': 'mk',
      '13': 'starcraft',
      '14': 'tetris',
      '15': 'chess',
      '16': 'droneracing',
      '17': 'search'
    };
    if (byId[id]) return byId[id];
    var lower = cleanText(name).toLowerCase();
    if (lower.indexOf('counter strike') !== -1) return 'cs2';
    if (lower.indexOf('dota') !== -1) return 'dota2';
    if (lower.indexOf('fc') !== -1) return 'fifa';
    if (lower.indexOf('mobile legends') !== -1) return 'mlbb';
    if (lower.indexOf('standoff') !== -1) return 'stdf';
    if (lower.indexOf('league of legends') !== -1) return 'lol';
    if (lower.indexOf('tekken') !== -1) return 'tekken';
    if (lower.indexOf('мир танков') !== -1) return 'tanki';
    if (lower.indexOf('mortal kombat') !== -1) return 'mk';
    if (lower.indexOf('starcraft') !== -1) return 'starcraft';
    if (lower.indexOf('tetvis') !== -1) return 'tetris';
    if (lower.indexOf('chess') !== -1) return 'chess';
    if (lower.indexOf('гонка') !== -1 || lower.indexOf('дрон') !== -1) return 'droneracing';
    if (lower.indexOf('поиск') !== -1) return 'search';
    return '';
  }

  function gameInitials(name) {
    var words = cleanText(name).replace(/[^0-9A-Za-zА-Яа-яЁё]+/g, ' ').split(' ');
    var letters = '';
    for (var i = 0; i < words.length && letters.length < 2; i++) {
      if (words[i]) letters += words[i].charAt(0);
    }
    if (!letters) letters = cleanText(name).slice(0, 2);
    return letters.toUpperCase();
  }

  function gameFallbackColor(name) {
    var colors = ['#2f6fed', '#7a5cff', '#e05a5a', '#d98b2b', '#17a673', '#2c8fa8', '#9a5fb8'];
    var hash = 0;
    var text = cleanText(name);
    for (var i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    return colors[hash % colors.length];
  }

  function gameColor(option) {
    var byId = {
      '3': '#2f6fed',
      '2': '#c23b3b',
      '4': '#138a5b',
      '7': '#3b5bd9',
      '8': '#17a673',
      '9': '#b8860b',
      '10': '#8e44ad',
      '11': '#4a5568',
      '12': '#b33a2b',
      '13': '#2f6fed',
      '14': '#e05a5a',
      '15': '#2c8fa8',
      '16': '#5a6b85',
      '17': '#5a6b85',
      '8': '#17a673'
    };
    if (byId[option.id]) return byId[option.id];
    var slug = gameIconSlug(option.id, option.name);
    var bySlug = {
      cs2: '#2f6fed',
      dota2: '#c23b3b',
      fifa: '#138a5b',
      mlbb: '#3b5bd9',
      stdf: '#17a673',
      lol: '#b8860b',
      tekken: '#8e44ad',
      tanki: '#4a5568',
      mk: '#b33a2b',
      starcraft: '#2f6fed',
      tetris: '#e05a5a',
      chess: '#2c8fa8',
      droneracing: '#5a6b85',
      search: '#5a6b85'
    };
    if (slug && bySlug[slug]) return bySlug[slug];
    return gameFallbackColor(option.name);
  }

  function gameIconHtml(option) {
    var src = option.iconSrc || '';
    if (!src) {
      var slug = gameIconSlug(option.id, option.name);
      if (slug) src = '/img/disciplines/' + slug + '/icon-48x48-medium.png';
    }
    var color = gameColor(option);
    if (src) {
      return '<span class="vscl-game-icon-wrap" style="background:' + color + '">' +
        '<img class="vscl-game-icon" src="' + escapeHtml(src) + '" alt=""></span>';
    }
    return '<span class="vscl-game-icon-wrap vscl-game-icon-fallback" style="background:' + color + '">' +
      escapeHtml(gameInitials(option.name)) + '</span>';
  }

  function getCurrentGameName() {
    var link = document.querySelector('.game-context > .nav-link');
    if (!link) return '';
    var text = cleanText(link.textContent);
    if (text) return text;
    var title = cleanText(link.getAttribute('title'));
    if (title) return title;
    var label = cleanText(link.getAttribute('aria-label'));
    return label.replace(/^Выбор игры:\s*/i, '');
  }

  function readGameOptions() {
    var forms = document.querySelectorAll('form[action="/change-context"]');
    var options = [];
    var seen = {};
    for (var i = 0; i < forms.length; i++) {
      var input = forms[i].querySelector('input[name="gameId"]');
      var button = forms[i].querySelector('button');
      var id = input ? input.value : '';
      var name = cleanText(button ? button.textContent : '');
      if (!id || !name || seen[id]) continue;
      seen[id] = true;
      options.push({ id: id, name: name });
    }
    var currentLabel = getCurrentGameName();
    if (!currentLabel) {
      var disciplineTitle = document.querySelector('#accordionProfile .card-header h5');
      if (disciplineTitle) currentLabel = cleanText(disciplineTitle.textContent);
    }
    var current = null;
    for (i = 0; i < options.length; i++) {
      if (currentLabel && options[i].name.toLowerCase() === currentLabel.toLowerCase()) {
        current = options[i];
        break;
      }
    }
    if (!current && currentLabel) {
      current = { id: '', name: currentLabel };
      options.unshift(current);
    }
    if (!current && options.length) current = options[0];
    return { options: options, current: current };
  }

  function closeGameMenu() {
    if (!gameSelector) return;
    gameSelector.classList.remove('is-open');
    var button = gameSelector.querySelector('.vscl-game-button');
    if (button) button.setAttribute('aria-expanded', 'false');
  }

  function bindGlobalGameListeners() {
    if (globalGameListeners) return;
    globalGameListeners = true;
    document.addEventListener('click', function (event) {
      if (!gameSelector) return;
      if (gameSelector.contains(event.target)) return;
      closeGameMenu();
    });
    document.addEventListener('click', function (event) {
      if (!rankingEnhancement || !rankingEnhancement.dropdown) return;
      if (rankingEnhancement.dropdown.contains(event.target)) return;
      closeRankingGameMenu();
    });
    document.addEventListener('click', function (event) {
      closeRankingPeriodMenusOutside(event.target);
    });
    document.addEventListener('click', function (event) {
      closeFilterDropdownsOutside(event.target);
    });
    document.addEventListener('click', function (event) {
      if (!matchJoinEnhancement || !matchJoinEnhancement.dropdown) return;
      if (matchJoinEnhancement.dropdown.contains(event.target)) return;
      closeMatchJoinMenu();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeGameMenu();
        closeRankingGameMenu();
        closeRankingPeriodMenus();
        closeFilterDropdowns();
        closeMatchJoinMenu();
      }
    });
    document.addEventListener('click', function (event) {
      if (!event.target || !event.target.closest) return;
      var friendCard = event.target.closest('.row.h-100 > .col-9 > .card > .card-body > .row > .col-6 .card');
      if (!friendCard) return;
      if (event.target.closest('a, button')) return;
      var link = friendCard.querySelector('a[href*="/player/"]');
      if (!link) return;
      var href = link.getAttribute('href');
      if (!href) return;
      if (event.ctrlKey || event.metaKey) window.open(href, '_blank');
      else window.location.href = href;
    });
  }

  function gameChevronSvg() {
    return '<svg class="vscl-game-chevron" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
      '<path d="M5 7.5 10 12.5 15 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function getDisciplineData() {
    var accordion = document.querySelector('#accordionProfile');
    if (!accordion) return null;
    var cards = [];
    for (var i = 0; i < accordion.children.length; i++) {
      if (accordion.children[i].classList && accordion.children[i].classList.contains('card')) {
        cards.push(accordion.children[i]);
      }
    }
    if (!cards.length) return null;
    var options = [];
    var originalShow = [];
    var currentIndex = 0;
    var foundShown = false;
    for (i = 0; i < cards.length; i++) {
      var header = cards[i].querySelector('.card-header');
      var title = header ? header.querySelector('h5') : null;
      var image = header ? header.querySelector('img') : null;
      var collapse = cards[i].querySelector('.collapse');
      var shown = !!(collapse && collapse.classList.contains('show'));
      if (shown && !foundShown) {
        currentIndex = i;
        foundShown = true;
      }
      originalShow.push(shown);
      var option = {
        id: String(i),
        name: cleanText(title ? title.textContent : '') || 'Игра',
        iconSrc: image ? (image.getAttribute('src') || '') : '',
        collapse: collapse,
        toggle: cards[i].querySelector('[data-toggle="collapse"]')
      };
      options.push(option);
    }
    return {
      accordion: accordion,
      cards: cards,
      options: options,
      originalShow: originalShow,
      currentIndex: currentIndex
    };
  }

  function updateDisciplineSelection() {
    if (!gameSelector || !disciplineOptions) return;
    var button = gameSelector.querySelector('.vscl-game-button');
    var current = disciplineOptions[disciplineIndex];
    if (button && current) {
      button.innerHTML = gameIconHtml(current) +
        '<span class="vscl-game-button-name">' + escapeHtml(current.name) + '</span>' +
        gameChevronSvg();
    }
    var items = gameSelector.querySelectorAll('.vscl-game-option');
    for (var i = 0; i < items.length; i++) {
      var active = i === disciplineIndex;
      items[i].classList.toggle('is-active', active);
      items[i].setAttribute('aria-selected', active ? 'true' : 'false');
    }
  }

  function selectDiscipline(index) {
    if (!disciplineOptions || index < 0 || index >= disciplineOptions.length) return;
    disciplineIndex = index;
    for (var i = 0; i < disciplineCards.length; i++) {
      var card = disciplineCards[i];
      var active = i === index;
      card.classList.toggle('vscl-disc-hidden', !active);
      var collapse = card.querySelector('.collapse');
      if (collapse) collapse.classList.toggle('show', active);
      var toggle = card.querySelector('[data-toggle="collapse"]');
      if (toggle) {
        toggle.classList.toggle('collapsed', !active);
        toggle.setAttribute('aria-expanded', active ? 'true' : 'false');
      }
    }
    updateDisciplineSelection();
    closeGameMenu();
  }

  function removeDisciplineSelector() {
    if (gameSelector && gameSelector.parentNode) gameSelector.parentNode.removeChild(gameSelector);
    gameSelector = null;
    if (disciplineAccordion) disciplineAccordion.classList.remove('vscl-has-disc-selector');
    disciplineAccordion = null;
    if (disciplineCards) {
      for (var i = 0; i < disciplineCards.length; i++) {
        var card = disciplineCards[i];
        card.classList.remove('vscl-disc-hidden');
        var collapse = card.querySelector('.collapse');
        var toggle = card.querySelector('[data-toggle="collapse"]');
        if (collapse && disciplineOriginalShow && disciplineOriginalShow[i] !== undefined) {
          collapse.classList.toggle('show', disciplineOriginalShow[i]);
        }
        if (toggle && disciplineOriginalShow && disciplineOriginalShow[i] !== undefined) {
          toggle.classList.toggle('collapsed', !disciplineOriginalShow[i]);
          toggle.setAttribute('aria-expanded', disciplineOriginalShow[i] ? 'true' : 'false');
        }
      }
    }
    disciplineCards = null;
    disciplineOptions = null;
    disciplineOriginalShow = null;
    disciplineIndex = 0;
  }

  function buildDisciplineSelector() {
    if (gameSelector || !document.body) return;
    var data = getDisciplineData();
    if (!data || !data.options.length) return;
    disciplineAccordion = data.accordion;
    disciplineAccordion.classList.add('vscl-has-disc-selector');
    disciplineCards = data.cards;
    disciplineOptions = data.options;
    disciplineOriginalShow = data.originalShow;
    disciplineIndex = data.currentIndex;

    var wrap = document.createElement('div');
    wrap.className = 'vscl-game-selector vscl-profile-game-selector';

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'vscl-game-button';
    button.title = 'Выбор игры';
    button.setAttribute('aria-haspopup', 'listbox');
    button.setAttribute('aria-expanded', 'false');
    button.innerHTML = gameIconHtml(data.options[disciplineIndex]) +
      '<span class="vscl-game-button-name">' + escapeHtml(data.options[disciplineIndex].name) + '</span>' +
      gameChevronSvg();

    var menu = document.createElement('div');
    menu.className = 'vscl-game-menu';
    menu.setAttribute('role', 'listbox');

    if (data.options.length > 1) {
      for (var i = 0; i < data.options.length; i++) {
        (function (option, index) {
          var item = document.createElement('button');
          item.type = 'button';
          item.className = 'vscl-game-option';
          item.setAttribute('role', 'option');
          item.innerHTML = gameIconHtml(option) + '<span>' + escapeHtml(option.name) + '</span>';
          item.addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            selectDiscipline(index);
          });
          menu.appendChild(item);
        })(data.options[i], i);
      }
    }

    button.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      var open = wrap.classList.toggle('is-open');
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    wrap.appendChild(button);
    wrap.appendChild(menu);
    data.accordion.insertBefore(wrap, data.accordion.firstChild);
    gameSelector = wrap;
    selectDiscipline(disciplineIndex);
  }

  function makeDisciplineHeadersStatic() {
    if (disciplineHeaderRecords.length) return;
    var nodes = document.querySelectorAll('#accordionProfile > .card > .card-header [data-toggle="collapse"]');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var record = {
        node: node,
        className: node.className,
        attrs: {}
      };
      var attrNames = ['data-toggle', 'data-target', 'aria-controls', 'aria-expanded'];
      for (var j = 0; j < attrNames.length; j++) {
        record.attrs[attrNames[j]] = node.getAttribute(attrNames[j]);
        node.removeAttribute(attrNames[j]);
      }
      node.classList.remove('collapsed');
      node.classList.add('vscl-discipline-static');
      node.setAttribute('aria-expanded', 'true');
      disciplineHeaderRecords.push(record);
    }
  }

  function restoreDisciplineHeaders() {
    for (var i = 0; i < disciplineHeaderRecords.length; i++) {
      var record = disciplineHeaderRecords[i];
      for (var name in record.attrs) {
        if (!Object.prototype.hasOwnProperty.call(record.attrs, name)) continue;
        if (record.attrs[name] === null) record.node.removeAttribute(name);
        else record.node.setAttribute(name, record.attrs[name]);
      }
      record.node.className = record.className;
    }
    disciplineHeaderRecords = [];
  }

  function buildPredictionCard() {
    if (predictionCard || !document.body) return;
    var sidebar = document.querySelector('.row.h-100 > .col-3');
    if (!sidebar) return;
    var link = sidebar.querySelector('a[href$="/prediction"]');
    if (!link) return;
    var row = link.closest ? link.closest('.list-group-item') : null;
    if (!row) return;
    var list = row.parentElement;
    var count = cleanText(link.textContent) || '—';
    var card = document.createElement('a');
    card.className = 'vscl-prediction-card';
    card.href = link.getAttribute('href') || '#';
    card.title = 'Открыть страницу прогнозов';
    card.setAttribute('aria-label', 'Прогнозов: ' + count + '. Открыть страницу прогнозов');
    card.innerHTML =
      '<span class="vscl-prediction-icon">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v4a5 5 0 0 1-10 0V4Z"/>' +
      '<path d="M7 6H4v2a3 3 0 0 0 3 3"/><path d="M17 6h3v2a3 3 0 0 1-3 3"/></svg>' +
      '</span>' +
      '<span class="vscl-prediction-body">' +
      '<span class="vscl-prediction-label">Прогнозов</span>' +
      '<span class="vscl-prediction-hint">Открыть страницу прогнозов</span>' +
      '</span>' +
      '<span class="vscl-prediction-value">' + escapeHtml(count) + '</span>' +
      '<span class="vscl-prediction-arrow" aria-hidden="true">→</span>';
    predictionOriginalParent = row.parentNode;
    predictionOriginalNext = row.nextSibling;
    if (row.parentNode) row.parentNode.removeChild(row);
    if (list && list.parentNode) list.parentNode.insertBefore(card, list.nextSibling);
    else sidebar.appendChild(card);
    predictionOriginalRow = row;
    predictionCard = card;
  }

  function removePredictionCard() {
    if (predictionCard && predictionCard.parentNode) predictionCard.parentNode.removeChild(predictionCard);
    if (predictionOriginalRow && predictionOriginalParent) {
      if (predictionOriginalNext && predictionOriginalNext.parentNode === predictionOriginalParent) {
        predictionOriginalParent.insertBefore(predictionOriginalRow, predictionOriginalNext);
      } else {
        predictionOriginalParent.appendChild(predictionOriginalRow);
      }
    }
    predictionCard = null;
    predictionOriginalRow = null;
    predictionOriginalParent = null;
    predictionOriginalNext = null;
    document.documentElement.classList.remove('vscl-prediction-enhanced');
  }

  function enhanceNavbar() {
    if (navEnhancement || !document.body) return;
    var context = document.querySelector('.game-context');
    if (!context) return;
    var link = context.querySelector('.nav-link');
    if (!link) return;
    var data = readGameOptions();
    if (!data.current || !data.options.length) return;

    navEnhancement = {
      context: context,
      link: link,
      linkHtml: link.innerHTML,
      linkTitle: link.getAttribute('title'),
      linkLabel: link.getAttribute('aria-label'),
      buttons: []
    };
    link.innerHTML = gameIconHtml(data.current);
    link.setAttribute('title', data.current.name);
    link.setAttribute('aria-label', 'Выбор игры: ' + data.current.name);

    var forms = context.querySelectorAll('form[action="/change-context"]');
    for (var i = 0; i < forms.length; i++) {
      var button = forms[i].querySelector('button');
      if (!button) continue;
      var input = forms[i].querySelector('input[name="gameId"]');
      var id = input ? input.value : '';
      var name = cleanText(button.textContent);
      var isCurrent = id && data.current.id ? id === data.current.id : name === data.current.name;
      navEnhancement.buttons.push({ button: button, html: button.innerHTML });
      button.innerHTML = gameIconHtml({ id: id, name: name }) +
        '<span class="vscl-nav-game-name">' + escapeHtml(name) + '</span>' +
        (isCurrent ? '<span class="vscl-nav-game-check" aria-hidden="true">✓</span>' : '');
      button.classList.toggle('is-active', isCurrent);
    }
    context.classList.add('vscl-game-context-enhanced');
  }

  function restoreNavbar() {
    if (!navEnhancement) return;
    var record = navEnhancement;
    if (record.link) {
      record.link.innerHTML = record.linkHtml;
      if (record.linkTitle === null) record.link.removeAttribute('title');
      else record.link.setAttribute('title', record.linkTitle);
      if (record.linkLabel === null) record.link.removeAttribute('aria-label');
      else record.link.setAttribute('aria-label', record.linkLabel);
    }
    for (var i = 0; i < record.buttons.length; i++) {
      record.buttons[i].button.innerHTML = record.buttons[i].html;
      record.buttons[i].button.classList.remove('is-active');
    }
    if (record.context) record.context.classList.remove('vscl-game-context-enhanced');
    navEnhancement = null;
  }

  function closeRankingGameMenu() {
    if (!rankingEnhancement || !rankingEnhancement.dropdown) return;
    rankingEnhancement.dropdown.classList.remove('is-open');
    if (rankingEnhancement.toggle) rankingEnhancement.toggle.setAttribute('aria-expanded', 'false');
  }

  function closeRankingPeriodMenus(except) {
    if (!rankingEnhancement || !rankingEnhancement.periodDropdowns) return;
    for (var i = 0; i < rankingEnhancement.periodDropdowns.length; i++) {
      var item = rankingEnhancement.periodDropdowns[i];
      if (!item || !item.dropdown || item.dropdown === except) continue;
      item.dropdown.classList.remove('is-open');
      if (item.toggle) item.toggle.setAttribute('aria-expanded', 'false');
    }
  }

  function closeRankingPeriodMenusOutside(target) {
    if (!rankingEnhancement || !rankingEnhancement.periodDropdowns) return;
    for (var i = 0; i < rankingEnhancement.periodDropdowns.length; i++) {
      var item = rankingEnhancement.periodDropdowns[i];
      if (!item || !item.dropdown) continue;
      if (target && item.dropdown.contains(target)) continue;
      item.dropdown.classList.remove('is-open');
      if (item.toggle) item.toggle.setAttribute('aria-expanded', 'false');
    }
  }

  function closeFilterDropdowns(except) {
    if (!filterEnhancement || !filterEnhancement.records) return;
    for (var i = 0; i < filterEnhancement.records.length; i++) {
      var record = filterEnhancement.records[i];
      if (!record || !record.dropdown || record.dropdown === except) continue;
      record.dropdown.classList.remove('is-open');
      if (record.toggle) record.toggle.setAttribute('aria-expanded', 'false');
    }
  }

  function closeFilterDropdownsOutside(target) {
    if (!filterEnhancement || !filterEnhancement.records) return;
    for (var i = 0; i < filterEnhancement.records.length; i++) {
      var record = filterEnhancement.records[i];
      if (!record || !record.dropdown || (target && record.dropdown.contains(target))) continue;
      record.dropdown.classList.remove('is-open');
      if (record.toggle) record.toggle.setAttribute('aria-expanded', 'false');
    }
  }

  function rankingGroupLabel(group) {
    var header = group ? group.querySelector('.card-header') : null;
    return header ? cleanText(header.textContent).toLowerCase() : '';
  }

  function buildRankingUI() {
    if (rankingEnhancement) return;
    var sidebar = document.querySelector('.container.pt-3 > .row > .col-3');
    if (!sidebar) return;
    var groups = [];
    var labels = {};
    for (var i = 0; i < sidebar.children.length; i++) {
      var child = sidebar.children[i];
      if (!child.classList || !child.classList.contains('list-group')) continue;
      var label = rankingGroupLabel(child);
      if (!label) continue;
      groups.push(child);
      labels[label] = child;
    }
    if (!groups.length) return;

    function readLinks(group) {
      var out = [];
      if (!group) return out;
      var links = group.querySelectorAll('a.list-group-item');
      for (var j = 0; j < links.length; j++) {
        var href = links[j].getAttribute('href') || '';
        var name = cleanText(links[j].textContent);
        if (!href || !name) continue;
        out.push({ href: href, name: name, active: links[j].classList.contains('active') });
      }
      return out;
    }

    function slugFromHref(href) {
      var match = /\/stats\/team\/ranking\/([^/?#]+)/.exec(href || '');
      return match ? decodeURIComponent(match[1]) : '';
    }

    var filters = document.createElement('div');
    filters.className = 'vscl-ranking-filters';
    var dropdown = null;
    var toggle = null;
    var gameLinks = readLinks(labels['игра']);
    if (gameLinks.length) {
      var gameField = document.createElement('div');
      gameField.className = 'vscl-ranking-field';
      var gameLabel = document.createElement('div');
      gameLabel.className = 'vscl-ranking-filter-label';
      gameLabel.textContent = 'Игра';
      gameField.appendChild(gameLabel);

      dropdown = document.createElement('div');
      dropdown.className = 'nav-item dropdown bg-white border game-context vscl-game-context-enhanced vscl-ranking-game-dropdown';
      toggle = document.createElement('a');
      toggle.className = 'nav-link dropdown-toggle vscl-ranking-game-toggle';
      toggle.setAttribute('href', '#');
      toggle.setAttribute('role', 'button');
      toggle.setAttribute('aria-haspopup', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      var current = gameLinks[0];
      for (i = 0; i < gameLinks.length; i++) {
        if (gameLinks[i].active) {
          current = gameLinks[i];
          break;
        }
      }
      toggle.innerHTML = gameIconHtml({ id: slugFromHref(current.href), name: current.name }) +
        '<span class="vscl-ranking-game-toggle-name">' + escapeHtml(current.name) + '</span>' +
        gameChevronSvg();
      var menu = document.createElement('div');
      menu.className = 'dropdown-menu vscl-ranking-game-menu';
      for (i = 0; i < gameLinks.length; i++) {
        var entry = gameLinks[i];
        var option = document.createElement('a');
        option.className = 'dropdown-item vscl-ranking-game-option' + (entry.active ? ' is-active' : '');
        option.setAttribute('href', entry.href);
        option.innerHTML = gameIconHtml({ id: slugFromHref(entry.href), name: entry.name }) +
          '<span class="vscl-nav-game-name">' + escapeHtml(entry.name) + '</span>' +
          (entry.active ? '<span class="vscl-nav-game-check" aria-hidden="true">✓</span>' : '');
        menu.appendChild(option);
      }
      toggle.addEventListener('click', function (event) {
        event.preventDefault();
        var isOpen = dropdown.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (isOpen) {
          closeGameMenu();
          closeRankingPeriodMenus();
        }
      });
      dropdown.appendChild(toggle);
      dropdown.appendChild(menu);
      gameField.appendChild(dropdown);
      filters.appendChild(gameField);
    }

    var periodField = document.createElement('div');
    periodField.className = 'vscl-ranking-field';
    var periodLabel = document.createElement('div');
    periodLabel.className = 'vscl-ranking-filter-label';
    periodLabel.textContent = 'Период';
    periodField.appendChild(periodLabel);
    var periodGrid = document.createElement('div');
    periodGrid.className = 'vscl-ranking-period-grid';
    var periodDropdowns = [];
    var periodDefs = [
      { key: 'год', title: 'Год' },
      { key: 'месяц', title: 'Месяц' },
      { key: 'день', title: 'День' }
    ];
    for (var p = 0; p < periodDefs.length; p++) {
      var def = periodDefs[p];
      var links = readLinks(labels[def.key]);
      if (!links.length) continue;
      var field = document.createElement('div');
      field.className = 'vscl-ranking-period-field';
      var caption = document.createElement('span');
      caption.textContent = def.title;
      field.appendChild(caption);
      var currentOption = links[0];
      for (var k = 0; k < links.length; k++) {
        if (links[k].active) {
          currentOption = links[k];
          break;
        }
      }
      var periodDropdown = document.createElement('div');
      periodDropdown.className = 'vscl-ranking-period-dropdown';
      var periodToggle = document.createElement('button');
      periodToggle.type = 'button';
      periodToggle.className = 'vscl-ranking-period-toggle';
      periodToggle.setAttribute('aria-label', def.title + ': ' + currentOption.name);
      periodToggle.setAttribute('aria-haspopup', 'true');
      periodToggle.setAttribute('aria-expanded', 'false');
      periodToggle.innerHTML = '<span class="vscl-ranking-period-value">' +
        escapeHtml(currentOption.name) + '</span>' + gameChevronSvg();
      var periodMenu = document.createElement('div');
      periodMenu.className = 'vscl-ranking-period-menu';
      for (k = 0; k < links.length; k++) {
        var periodOption = document.createElement('a');
        periodOption.className = 'vscl-ranking-period-option' + (links[k].active ? ' is-active' : '');
        periodOption.setAttribute('href', links[k].href);
        periodOption.innerHTML = '<span>' + escapeHtml(links[k].name) + '</span>' +
          (links[k].active ? '<span class="vscl-ranking-period-check" aria-hidden="true">✓</span>' : '');
        periodMenu.appendChild(periodOption);
      }
      periodToggle.addEventListener('click', function (event) {
        event.preventDefault();
        var dropdown = event.currentTarget.parentNode;
        var wasOpen = dropdown.classList.contains('is-open');
        closeRankingPeriodMenus();
        if (wasOpen) return;
        dropdown.classList.add('is-open');
        event.currentTarget.setAttribute('aria-expanded', 'true');
        closeRankingGameMenu();
      });
      periodDropdown.appendChild(periodToggle);
      periodDropdown.appendChild(periodMenu);
      periodDropdowns.push({ dropdown: periodDropdown, toggle: periodToggle });
      field.appendChild(periodDropdown);
      periodGrid.appendChild(field);
    }
    if (periodGrid.children.length) {
      periodField.appendChild(periodGrid);
      filters.appendChild(periodField);
    }
    if (!filters.children.length) return;

    for (i = 0; i < groups.length; i++) groups[i].classList.add('vscl-ranking-original');
    sidebar.insertBefore(filters, groups[0]);

    var table = document.querySelector('.container.pt-3 > .row > .col-9 > table.table');
    var tableCard = null;
    if (table && table.parentNode && !table.parentNode.classList.contains('vscl-ranking-table-card')) {
      tableCard = document.createElement('div');
      tableCard.className = 'vscl-ranking-table-card';
      table.parentNode.insertBefore(tableCard, table);
      tableCard.appendChild(table);
    }
    rankingEnhancement = {
      sidebar: sidebar,
      filters: filters,
      groups: groups,
      dropdown: dropdown,
      toggle: toggle,
      periodDropdowns: periodDropdowns,
      table: table,
      tableCard: tableCard
    };
  }

  function removeRankingUI() {
    if (!rankingEnhancement) return;
    var record = rankingEnhancement;
    for (var i = 0; i < record.groups.length; i++) {
      record.groups[i].classList.remove('vscl-ranking-original');
    }
    if (record.filters && record.filters.parentNode) {
      record.filters.parentNode.removeChild(record.filters);
    }
    if (record.tableCard && record.tableCard.parentNode) {
      if (record.table) record.tableCard.parentNode.insertBefore(record.table, record.tableCard);
      record.tableCard.parentNode.removeChild(record.tableCard);
    }
    rankingEnhancement = null;
  }

  function buildTopPlayersUI() {
    if (topPlayersEnhancement) return;
    var container = document.querySelector('.container.pt-3');
    if (!container) return;
    var form = container.querySelector(':scope > form');
    if (!form) return;
    var selects = form.querySelectorAll('#side, #format, #type');
    if (!selects.length) return;
    form.classList.add('vscl-ranking-filters', 'vscl-top-players-filters');
    var fields = [];
    for (var i = 0; i < selects.length; i++) {
      var select = selects[i];
      var group = select.closest('.form-group');
      if (group) group.classList.add('vscl-ranking-field', 'vscl-ranking-period-field');
      select.classList.add('vscl-ranking-select');
      fields.push({ select: select, group: group });
    }
    topPlayersEnhancement = { form: form, fields: fields };
  }

  function removeTopPlayersUI() {
    if (!topPlayersEnhancement) return;
    var record = topPlayersEnhancement;
    record.form.classList.remove('vscl-ranking-filters', 'vscl-top-players-filters');
    for (var i = 0; i < record.fields.length; i++) {
      var field = record.fields[i];
      field.select.classList.remove('vscl-ranking-select');
      if (field.group) field.group.classList.remove('vscl-ranking-field', 'vscl-ranking-period-field');
    }
    topPlayersEnhancement = null;
  }

  function closeMatchJoinMenu() {
    if (!matchJoinEnhancement || !matchJoinEnhancement.dropdown) return;
    matchJoinEnhancement.dropdown.classList.remove('is-open');
    if (matchJoinEnhancement.toggle) matchJoinEnhancement.toggle.setAttribute('aria-expanded', 'false');
  }

  function findMatchJoinButton() {
    var nodes = document.querySelectorAll('button, a');
    for (var i = 0; i < nodes.length; i++) {
      var text = cleanText(nodes[i].textContent).toLowerCase();
      if (text.indexOf('присоединиться') !== -1) return nodes[i];
    }
    return null;
  }

  function findMatchConnectInput(button) {
    var inputs = document.querySelectorAll('input');
    var fallback = null;
    var group = button && button.closest ? button.closest('.input-group') : null;
    for (var i = 0; i < inputs.length; i++) {
      var value = (inputs[i].value || '').trim();
      if (!value) continue;
      if (!/^connect\s+/i.test(value) && !/\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b/.test(value)) continue;
      if (group && group.contains(inputs[i])) return inputs[i];
      if (!fallback) fallback = inputs[i];
    }
    return fallback;
  }

  function extractMatchIp(input, button) {
    var raw = input ? (input.value || '').trim() : '';
    var candidates = [raw];
    if (button) {
      candidates.push(button.getAttribute('href') || '');
      candidates.push(button.getAttribute('data-ip') || '');
      candidates.push(button.getAttribute('data-connect') || '');
      candidates.push(button.getAttribute('onclick') || '');
    }
    for (var i = 0; i < candidates.length; i++) {
      var text = candidates[i];
      if (!text) continue;
      var ip = /\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b/.exec(text);
      if (ip) return ip[0];
      var steam = /steam:\/\/connect\/([^\s"'/?#]+)/i.exec(text);
      if (steam) return decodeURIComponent(steam[1]);
    }
    return raw ? raw.replace(/^connect\s+/i, '').trim() : '';
  }

  function fallbackCopyText(text) {
    try {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.left = '-9999px';
      area.style.top = '0';
      document.body.appendChild(area);
      area.select();
      var copied = document.execCommand('copy');
      document.body.removeChild(area);
      return copied ? Promise.resolve() : Promise.reject(new Error('copy failed'));
    } catch (error) {
      return Promise.reject(error);
    }
  }

  function copyMatchText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopyText(text);
      });
    }
    return fallbackCopyText(text);
  }

  function showMatchCopyFeedback() {
    if (window.toastr && typeof window.toastr.success === 'function') {
      window.toastr.success('IP скопирован');
      return;
    }
    if (!matchJoinEnhancement || !matchJoinEnhancement.menuItem) return;
    var item = matchJoinEnhancement.menuItem;
    var label = item.getAttribute('data-vscl-label') || 'Скопировать IP';
    item.setAttribute('data-vscl-label', label);
    item.textContent = 'IP скопирован';
    window.setTimeout(function () {
      if (matchJoinEnhancement && matchJoinEnhancement.menuItem === item) item.textContent = label;
    }, 1400);
  }

  function buildMatchJoinUI() {
    if (matchJoinEnhancement) return;
    var button = findMatchJoinButton();
    if (!button) return;
    var input = findMatchConnectInput(button);
    var ip = extractMatchIp(input, button);
    if (!ip) return;

    var group = button.closest ? button.closest('.input-group') : null;
    var container = group && (!input || group.contains(input)) ? group : null;
    var parent = container ? container.parentNode : button.parentNode;
    if (!parent) return;

    var wrap = document.createElement('div');
    wrap.className = 'vscl-match-join-group';
    var main = document.createElement('button');
    main.type = 'button';
    main.className = 'vscl-match-join-main';
    main.textContent = 'ПОДКЛЮЧИТЬСЯ К СЕРВЕРУ';
    main.addEventListener('click', function () {
      button.click();
    });

    var dropdown = document.createElement('div');
    dropdown.className = 'vscl-match-join-dropdown';
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'vscl-match-join-toggle';
    toggle.setAttribute('aria-label', 'Дополнительные действия');
    toggle.setAttribute('aria-haspopup', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
      '<path d="M5 7.5 10 12.5 15 7.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var menu = document.createElement('div');
    menu.className = 'vscl-match-join-menu';
    menu.setAttribute('role', 'menu');
    var item = document.createElement('button');
    item.type = 'button';
    item.className = 'vscl-match-join-menu-item';
    item.setAttribute('role', 'menuitem');
    item.textContent = 'Скопировать IP';
    item.addEventListener('click', function (event) {
      event.preventDefault();
      copyMatchText('connect ' + ip).then(function () {
        closeMatchJoinMenu();
        showMatchCopyFeedback();
      }, function () {});
    });
    toggle.addEventListener('click', function (event) {
      event.preventDefault();
      var isOpen = dropdown.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      if (isOpen) {
        closeGameMenu();
        closeRankingGameMenu();
      }
    });
    menu.appendChild(item);
    dropdown.appendChild(toggle);
    dropdown.appendChild(menu);
    wrap.appendChild(main);
    wrap.appendChild(dropdown);
    parent.insertBefore(wrap, container || button);

    if (container) {
      container.classList.add('vscl-match-original-join-container');
    } else {
      button.classList.add('vscl-match-original-join');
      if (input) input.classList.add('vscl-match-original-join-input');
    }
    if (input && !wrap.parentNode.contains(input)) input.classList.add('vscl-match-original-join-input');

    matchJoinEnhancement = {
      group: wrap,
      dropdown: dropdown,
      toggle: toggle,
      menuItem: item,
      button: button,
      input: input,
      container: container
    };
  }

  function removeMatchJoinUI() {
    if (!matchJoinEnhancement) return;
    var record = matchJoinEnhancement;
    if (record.container) record.container.classList.remove('vscl-match-original-join-container');
    if (record.button) record.button.classList.remove('vscl-match-original-join');
    if (record.input) record.input.classList.remove('vscl-match-original-join-input');
    if (record.group && record.group.parentNode) record.group.parentNode.removeChild(record.group);
    matchJoinEnhancement = null;
  }

  function scanBraces(text, startIndex) {
    var depth = 0;
    var inString = false;
    var escaped = false;
    for (var i = startIndex; i < text.length; i++) {
      var ch = text.charAt(i);
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') {
        inString = true;
        continue;
      }
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) return i;
      }
    }
    return -1;
  }

  function readTournamentChartSpecs() {
    var specs = [];
    var scripts = document.querySelectorAll('script');
    var chartRe = /new Chart\(document\.querySelector\('#([^']+)'\),\s*\{/g;
    for (var s = 0; s < scripts.length; s++) {
      var text = scripts[s].textContent || '';
      if (text.indexOf('new Chart(') === -1) continue;
      chartRe.lastIndex = 0;
      var match;
      while ((match = chartRe.exec(text))) {
        var open = text.indexOf('{', match.index);
        if (open === -1) continue;
        var close = scanBraces(text, open);
        if (close === -1) continue;
        var config = text.slice(open, close + 1);
        var data = null;
        var dataRe = /"data"\s*:\s*\{/.exec(config);
        if (dataRe) {
          var dataStart = config.indexOf('{', dataRe.index);
          var dataEnd = scanBraces(config, dataStart);
          if (dataEnd !== -1) {
            try {
              data = JSON.parse(config.slice(dataStart, dataEnd + 1));
            } catch (error) {
              data = null;
            }
          }
        }
        if (!data || !data.labels || !data.datasets || !data.datasets.length) continue;
        var title = '';
        var titleRe = /"title"\s*:\s*\{[\s\S]*?"text"\s*:\s*"((?:\\.|[^"\\])*)"/.exec(config);
        if (titleRe) {
          try {
            title = JSON.parse('"' + titleRe[1] + '"');
          } catch (error) {
            title = titleRe[1];
          }
        }
        specs.push({ id: match[1], data: data, title: title });
      }
    }
    return specs;
  }

  function createTournamentChartConfig(spec) {
    var labels = spec.data.labels || [];
    var datasets = spec.data.datasets || [];
    var datasetLabels = '';
    for (var dl = 0; dl < datasets.length; dl++) {
      datasetLabels += ' ' + (datasets[dl].label || '');
    }
    var kind = datasets.length === 1 ? 'doughnut' :
      (/выигрыш|сторон/i.test(spec.title || '') || /спецназ|террорист/i.test(datasetLabels)) ? 'stacked' : 'grouped';
    var fallbackTitle = kind === 'doughnut' ? 'Статистика сыгранных карт' :
      kind === 'stacked' ? 'Статистика выигрышей по сторонам' : 'Статистика выбора и вычеркивания карт';
    var title = {
      display: true,
      text: spec.title || fallbackTitle,
      color: '#283147',
      font: { family: 'Unbounded', weight: '800', size: 14 },
      padding: { top: 2, bottom: 16 }
    };
    var legend = {
      display: true,
      position: 'bottom',
      labels: {
        color: '#3b465a',
        font: { family: 'Manrope', weight: '700', size: 11 },
        usePointStyle: true,
        pointStyle: 'circle',
        boxWidth: 10,
        boxHeight: 10,
        padding: 14
      }
    };
    var config;
    if (kind === 'doughnut') {
      var doughnutColors = ['#1c5fa8', '#3aa0e8', '#17a673', '#e3a62d', '#7a5cff', '#e05a5a', '#5a6b85'];
      config = {
        type: 'doughnut',
        data: {
          labels: labels,
          datasets: [{
            data: (datasets[0] && datasets[0].data ? datasets[0].data : []).map(Number),
            backgroundColor: labels.map(function (_, index) {
              return doughnutColors[index % doughnutColors.length];
            }),
            borderColor: '#fff',
            borderWidth: 2,
            hoverOffset: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          aspectRatio: 2.0,
          cutout: '58%',
          layout: { padding: { left: 8, right: 8 } },
          plugins: {
            title: title,
            legend: legend,
            datalabels: {
              color: '#fff',
              font: { family: 'Manrope', weight: '800', size: 11 },
              formatter: function (value) { return value; }
            }
          }
        }
      };
    } else if (kind === 'stacked') {
      legend.position = 'top';
      config = {
        type: 'bar',
        data: {
          labels: labels,
          datasets: datasets.map(function (dataset, index) {
            return {
              label: dataset.label || (index === 0 ? 'Спецназ' : 'Террористы'),
              data: (dataset.data || []).map(Number),
              backgroundColor: index === 0 ? '#1c5fa8' : '#3aa0e8',
              borderWidth: 0,
              borderRadius: 8,
              borderSkipped: false,
              maxBarThickness: 26
            };
          })
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: true,
          aspectRatio: 2.0,
          scales: {
            x: {
              stacked: true,
              beginAtZero: true,
              max: 100,
              ticks: {
                color: '#6b7385',
                font: { family: 'Manrope', size: 10, weight: '700' },
                callback: function (value) { return Math.round(value) + '%'; }
              },
              grid: { color: 'rgba(13, 19, 33, .06)' },
              border: { display: false }
            },
            y: {
              stacked: true,
              ticks: {
                color: '#3b465a',
                font: { family: 'Manrope', size: 11, weight: '700' }
              },
              grid: { display: false },
              border: { display: false }
            }
          },
          plugins: {
            title: title,
            legend: legend,
            datalabels: {
              color: '#fff',
              font: { family: 'Manrope', weight: '800', size: 10 },
              formatter: function (value) { return Math.round(value) + '%'; },
              display: function (context) { return Number(context.dataset.data[context.dataIndex]) >= 8; }
            }
          }
        }
      };
      config.plugins = [{
        id: 'vsclRoundStackedBars',
        afterUpdate: function (chart) {
          for (var ds = 0; ds < chart.data.datasets.length; ds++) {
            var meta = chart.getDatasetMeta(ds);
            if (!meta || !meta.data) continue;
            for (var i = 0; i < meta.data.length; i++) {
              var element = meta.data[i];
              element.enableBorderRadius = true;
              element.borderSkipped = {};
            }
          }
        }
      }];
    } else {
      legend.position = 'top';
      config = {
        type: 'bar',
        data: {
          labels: labels,
          datasets: datasets.map(function (dataset, index) {
            return {
              label: dataset.label || (index === 0 ? 'Выборы' : 'Вычёркивания'),
              data: (dataset.data || []).map(Number),
              backgroundColor: index === 0 ? '#1c5fa8' : '#b7c2d0',
              borderWidth: 0,
              borderRadius: 7,
              borderSkipped: false,
              maxBarThickness: 16
            };
          })
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: true,
          aspectRatio: 2.0,
          scales: {
            x: {
              beginAtZero: true,
              ticks: {
                color: '#6b7385',
                precision: 0,
                font: { family: 'Manrope', size: 10, weight: '700' }
              },
              grid: { color: 'rgba(13, 19, 33, .06)' },
              border: { display: false }
            },
            y: {
              ticks: {
                color: '#3b465a',
                font: { family: 'Manrope', size: 11, weight: '700' }
              },
              grid: { display: false },
              border: { display: false }
            }
          },
          plugins: {
            title: title,
            legend: legend,
            datalabels: {
              anchor: 'end',
              align: 'right',
              offset: 4,
              clip: false,
              color: '#3b465a',
              font: { family: 'Manrope', weight: '800', size: 10 },
              display: function (context) { return Number(context.dataset.data[context.dataIndex]) > 0; }
            }
          }
        }
      };
    }
    return config;
  }

  function styleTournamentCharts() {
    if (!window.Chart || typeof window.Chart !== 'function') return;
    if (window.ChartDataLabels && window.Chart.register && !window.__vsclChartLabelsRegistered) {
      window.Chart.register(window.ChartDataLabels);
      window.__vsclChartLabelsRegistered = true;
    }
    var specs = readTournamentChartSpecs();
    for (var i = 0; i < specs.length; i++) {
      var spec = specs[i];
      var original = document.getElementById(spec.id);
      if (!original || original.getAttribute('data-vscl-chart-rendered') === '1' || !original.parentNode) continue;
      var replacement = document.createElement('canvas');
      replacement.className = 'vscl-chart-canvas';
      replacement.setAttribute('data-vscl-chart-source', spec.id);
      original.parentNode.insertBefore(replacement, original.nextSibling);
      var chart;
      try {
        chart = new window.Chart(replacement, createTournamentChartConfig(spec));
      } catch (error) {
        if (replacement.parentNode) replacement.parentNode.removeChild(replacement);
        continue;
      }
      original.setAttribute('data-vscl-chart-rendered', '1');
      original.classList.add('vscl-chart-original');
      if (tournamentStatsEnhancement) {
        if (!tournamentStatsEnhancement.charts) tournamentStatsEnhancement.charts = [];
        tournamentStatsEnhancement.charts.push({ chart: chart, canvas: replacement, original: original });
      }
    }
  }

  function arrangeTournamentCharts() {
    if (!tournamentStatsEnhancement || tournamentStatsEnhancement.chartPair) return;
    var cards = [];
    var rows = document.querySelectorAll('.container.pt-3 > .row');
    for (var r = 0; r < rows.length; r++) {
      for (var c = 0; c < rows[r].children.length; c++) {
        var child = rows[r].children[c];
        if (!child.classList || !child.classList.contains('col-12')) continue;
        if (child.querySelector('canvas')) cards.push(child);
      }
    }
    if (cards.length < 2) return;
    for (var j = 0; j < cards.length; j++) cards[j].classList.add('vscl-tournament-chart-card');
    var firstRow = cards[0].parentNode;
    if (!firstRow || !firstRow.parentNode) return;
    var pair = document.createElement('div');
    pair.className = 'vscl-tournament-chart-pair';
    firstRow.parentNode.insertBefore(pair, firstRow);
    var records = [];
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var row = card.parentNode;
      if (!row) continue;
      records.push({ card: card, row: row });
      row.removeChild(card);
      card.classList.add(i < 2 ? 'vscl-tournament-chart-half' : 'vscl-tournament-chart-single');
      pair.appendChild(card);
      if (!row.children.length) row.style.display = 'none';
    }
    tournamentStatsEnhancement.chartPair = pair;
    tournamentStatsEnhancement.chartCardRecords = records;
    tournamentStatsEnhancement.chartCards = cards;
  }

  function buildTournamentStatsUI() {
    if (tournamentStatsEnhancement) return;
    var wrappers = [];
    var tables = document.querySelectorAll('.container.pt-3 table.table');
    for (var i = 0; i < tables.length; i++) {
      var table = tables[i];
      var parent = table.parentNode;
      if (!parent) continue;
      if (parent.classList && parent.classList.contains('vscl-tournament-table-card')) continue;
      var card = document.createElement('div');
      card.className = 'vscl-tournament-table-card';
      parent.insertBefore(card, table);
      card.appendChild(table);
      wrappers.push(card);
    }
    var heatmapFrames = [];
    var heatmaps = document.querySelectorAll('.container.pt-3 [id^="heatmap"]');
    for (var h = 0; h < heatmaps.length; h++) {
      var radar = heatmaps[h];
      var radarParent = radar.parentNode;
      if (!radarParent) continue;
      if (radarParent.classList && radarParent.classList.contains('vscl-heatmap-frame')) continue;
      var frame = document.createElement('div');
      frame.className = 'vscl-heatmap-frame';
      radarParent.insertBefore(frame, radar);
      frame.appendChild(radar);
      if (radarParent.classList) radarParent.classList.add('vscl-heatmap-parent');
      heatmapFrames.push({ frame: frame, radar: radar, parent: radarParent });
    }
    tournamentStatsEnhancement = { wrappers: wrappers, heatmapFrames: heatmapFrames };
    if (/\/stats\/heatmaps?(?:\/|$)/.test(location.pathname)) enhanceHeatmapPoints();
    arrangeTournamentCharts();
    styleTournamentCharts();
  }

  function removeTournamentStatsUI() {
    if (!tournamentStatsEnhancement) return;
    var wrappers = tournamentStatsEnhancement.wrappers || [];
    for (var i = 0; i < wrappers.length; i++) {
      var wrap = wrappers[i];
      if (!wrap || !wrap.parentNode) continue;
      var table = wrap.firstElementChild;
      if (table) wrap.parentNode.insertBefore(table, wrap);
      wrap.parentNode.removeChild(wrap);
    }
    var heatmapFrames = tournamentStatsEnhancement.heatmapFrames || [];
    for (var h = 0; h < heatmapFrames.length; h++) {
      var record = heatmapFrames[h];
      if (!record || !record.frame || !record.frame.parentNode) continue;
      if (record.radar) record.frame.parentNode.insertBefore(record.radar, record.frame);
      record.frame.parentNode.removeChild(record.frame);
      if (record.parent && record.parent.classList) record.parent.classList.remove('vscl-heatmap-parent');
    }
    var customCanvas = tournamentStatsEnhancement.heatmapCanvas;
    if (customCanvas) {
      var customContainer = customCanvas.parentNode;
      if (customContainer) {
        customContainer.removeChild(customCanvas);
        customContainer.classList.remove('vscl-heatmap-custom');
        var hiddenOriginals = customContainer.querySelectorAll('canvas.heatmap-canvas');
        for (var o = 0; o < hiddenOriginals.length; o++) hiddenOriginals[o].style.display = '';
      }
    }
    var charts = tournamentStatsEnhancement.charts || [];
    for (var ch = 0; ch < charts.length; ch++) {
      var chartRecord = charts[ch];
      if (!chartRecord) continue;
      if (chartRecord.chart && typeof chartRecord.chart.destroy === 'function') chartRecord.chart.destroy();
      if (chartRecord.canvas && chartRecord.canvas.parentNode) chartRecord.canvas.parentNode.removeChild(chartRecord.canvas);
      if (chartRecord.original) {
        chartRecord.original.classList.remove('vscl-chart-original');
        chartRecord.original.removeAttribute('data-vscl-chart-rendered');
      }
    }
    var chartRowRecords = tournamentStatsEnhancement.chartCardRecords || [];
    for (var cr = 0; cr < chartRowRecords.length; cr++) {
      var chartRowRecord = chartRowRecords[cr];
      if (!chartRowRecord || !chartRowRecord.card) continue;
      if (chartRowRecord.card.parentNode) chartRowRecord.card.parentNode.removeChild(chartRowRecord.card);
      if (chartRowRecord.row) {
        chartRowRecord.row.appendChild(chartRowRecord.card);
        chartRowRecord.row.style.display = '';
      }
      chartRowRecord.card.classList.remove('vscl-tournament-chart-half');
      chartRowRecord.card.classList.remove('vscl-tournament-chart-single');
    }
    var chartCards = tournamentStatsEnhancement.chartCards || [];
    for (var cc = 0; cc < chartCards.length; cc++) {
      if (chartCards[cc]) chartCards[cc].classList.remove('vscl-tournament-chart-card');
    }
    if (tournamentStatsEnhancement.chartPair && tournamentStatsEnhancement.chartPair.parentNode) {
      tournamentStatsEnhancement.chartPair.parentNode.removeChild(tournamentStatsEnhancement.chartPair);
    }
    tournamentStatsEnhancement = null;
  }

  function readHeatmapPoints() {
    var scripts = document.querySelectorAll('script');
    for (var s = 0; s < scripts.length; s++) {
      var text = scripts[s].textContent || '';
      if (text.indexOf('h337.create') === -1 && text.indexOf('.setData(') === -1) continue;
      var marker = text.indexOf('.setData(');
      if (marker === -1) continue;
      var openParen = text.indexOf('(', marker);
      if (openParen === -1) continue;
      var brace = text.indexOf('{', openParen);
      if (brace === -1) continue;
      var end = scanBraces(text, brace);
      if (end === -1) continue;
      try {
        var store = JSON.parse(text.slice(brace, end + 1));
        if (store && store.data && store.data.length) return store.data;
      } catch (error) {
        // try the next script
      }
    }
    return [];
  }

  function enhanceHeatmapPoints() {
    var container = document.querySelector('.container.pt-3 [id^="heatmap"]');
    if (!container) return;
    if (container.querySelector('canvas.vscl-heatmap-dots')) return;
    var points = readHeatmapPoints();
    if (!points.length) return;
    var size = 1024;
    var image = container.querySelector('img');
    if (image) {
      var imageWidth = parseInt(image.getAttribute('width'), 10);
      if (imageWidth) size = imageWidth;
    }
    var canvas = document.createElement('canvas');
    canvas.className = 'vscl-heatmap-dots';
    canvas.width = size;
    canvas.height = size;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2;';
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < points.length; i++) {
      var point = points[i] || {};
      var x = Number(point.x);
      var y = Number(point.y);
      if (!isFinite(x) || !isFinite(y)) continue;
      var value = Number(point.value) || 1;
      var boost = Math.min(1.35, 0.9 + value * 0.08);
      var glowRadius = 21 * boost;
      var glow = ctx.createRadialGradient(x, y, 0, x, y, glowRadius);
      glow.addColorStop(0, 'rgba(106, 182, 245, .34)');
      glow.addColorStop(.42, 'rgba(28, 95, 168, .2)');
      glow.addColorStop(1, 'rgba(28, 95, 168, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
      ctx.fill();
      var coreRadius = 6 * boost;
      var core = ctx.createRadialGradient(x, y, 0, x, y, coreRadius);
      core.addColorStop(0, 'rgba(235, 249, 255, .95)');
      core.addColorStop(.45, 'rgba(112, 189, 250, .78)');
      core.addColorStop(1, 'rgba(58, 160, 232, 0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(x, y, coreRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, .9)';
      ctx.beginPath();
      ctx.arc(x, y, 1.5 * boost, 0, Math.PI * 2);
      ctx.fill();
    }
    var originals = container.querySelectorAll('canvas.heatmap-canvas');
    for (var o = 0; o < originals.length; o++) originals[o].style.display = 'none';
    container.classList.add('vscl-heatmap-custom');
    container.appendChild(canvas);
    if (tournamentStatsEnhancement) tournamentStatsEnhancement.heatmapCanvas = canvas;
  }

  var ADMIN_RETURN_SLOT_KEY = 'vsclAdminReturnSlot';

  function stableClassName(element) {
    var className = typeof element.className === 'string' ? element.className : '';
    return className.replace(/\bvscl-[^\s]+/g, '').replace(/\s+/g, ' ').trim();
  }

  function stableElementSignature(element) {
    if (!element) return null;
    return {
      tag: element.tagName,
      id: element.id || '',
      className: stableClassName(element)
    };
  }

  function elementSignatureMatches(element, signature) {
    if (!element || !signature) return false;
    if (element.tagName !== signature.tag) return false;
    if ((element.id || '') !== signature.id) return false;
    return stableClassName(element) === signature.className;
  }

  function findAdminReturnButton() {
    var navbar = document.querySelector('.navbar');
    if (!navbar) return null;
    var nodes = navbar.querySelectorAll('a, button');
    for (var i = 0; i < nodes.length; i++) {
      if (cleanText(nodes[i].textContent).toLowerCase().indexOf('вернуться на админа') !== -1) return nodes[i];
    }
    return null;
  }

  function readAdminReturnSlot() {
    try {
      var raw = window.localStorage.getItem(ADMIN_RETURN_SLOT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function saveAdminReturnSlot(record) {
    try {
      window.localStorage.setItem(ADMIN_RETURN_SLOT_KEY, JSON.stringify(record));
    } catch (error) {
      // ignore storage errors
    }
  }

  function findAdminReturnParent(record) {
    var root = document.querySelector('.navbar') || document;
    var candidates = root.querySelectorAll(record.parentTag || '*');
    var fallback = null;
    for (var i = 0; i < candidates.length; i++) {
      var candidate = candidates[i];
      if (record.parentClassName &&
        stableClassName(candidate) !== record.parentClassName) continue;
      var next = null;
      var prev = null;
      for (var j = 0; j < candidate.children.length; j++) {
        var child = candidate.children[j];
        if (!next && elementSignatureMatches(child, record.next)) next = child;
        if (!prev && elementSignatureMatches(child, record.prev)) prev = child;
      }
      if (next || prev) return { parent: candidate, next: next, prev: prev };
      if (!fallback) fallback = { parent: candidate, next: null, prev: null };
    }
    return fallback;
  }

  function stabilizeAdminReturnSlot() {
    var previousSlots = document.querySelectorAll('.vscl-admin-return-slot');
    for (var p = 0; p < previousSlots.length; p++) {
      if (previousSlots[p].parentNode) previousSlots[p].parentNode.removeChild(previousSlots[p]);
    }
    var button = findAdminReturnButton();
    if (button) {
      var item = (button.closest && button.closest('li')) || button;
      var parent = item.parentNode;
      if (!parent) return;
      var rect = item.getBoundingClientRect();
      var width = rect.width || item.offsetWidth || 0;
      var height = rect.height || item.offsetHeight || 0;
      if (!width) return;
      saveAdminReturnSlot({
        tag: item.tagName,
        className: stableClassName(item),
        width: width,
        height: height,
        parentTag: parent.tagName,
        parentClassName: stableClassName(parent),
        next: stableElementSignature(item.nextElementSibling),
        prev: stableElementSignature(item.previousElementSibling)
      });
      return;
    }
    var record = readAdminReturnSlot();
    if (!record || !record.width) return;
    var target = findAdminReturnParent(record);
    if (!target || !target.parent) return;
    var placeholder = document.createElement((record.tag || 'span').toLowerCase());
    placeholder.className = ((record.className || '') + ' vscl-admin-return-slot').trim();
    placeholder.setAttribute('aria-hidden', 'true');
    placeholder.tabIndex = -1;
    placeholder.style.visibility = 'hidden';
    placeholder.style.pointerEvents = 'none';
    placeholder.style.width = record.width + 'px';
    placeholder.style.height = '0px';
    placeholder.style.minHeight = '0px';
    placeholder.style.paddingTop = '0';
    placeholder.style.paddingBottom = '0';
    placeholder.style.marginTop = '0';
    placeholder.style.marginBottom = '0';
    placeholder.style.lineHeight = '0';
    placeholder.style.flexShrink = '0';
    if (target.next) target.parent.insertBefore(placeholder, target.next);
    else if (target.prev && target.prev.nextSibling) target.parent.insertBefore(placeholder, target.prev.nextSibling);
    else target.parent.appendChild(placeholder);
  }

  function filterGamePlaceholderIcon() {
    return '<span class="vscl-game-icon-wrap vscl-filter-game-generic" style="background:#5f697b" aria-hidden="true">' +
      '<svg viewBox="0 0 24 24" fill="none">' +
      '<path d="M7 8.5h10a3.5 3.5 0 0 1 3.5 3.5v1.2a3.2 3.2 0 0 1-5.5 2.2L13.6 14h-3.2l-1.4 1.4A3.2 3.2 0 0 1 3.5 13.2V12A3.5 3.5 0 0 1 7 8.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<path d="M8.2 11v2M7.2 12h2M15.4 11.4h.01M17.2 13.2h.01" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
      '</svg></span>';
  }

  function filterGameIconHtml(value, label) {
    return value ? gameIconHtml({ id: value, name: label }) : filterGamePlaceholderIcon();
  }

  function buildFilterDropdowns() {
    if (filterEnhancement) return;
    var filters = document.getElementById('filters') || document.getElementById('filter');
    if (!filters) return;
    var form = filters.querySelector('form');
    var isForm = !!form;
    if (!form) form = filters;
    var selects = form.querySelectorAll('select');
    if (!selects.length) return;
    filters.classList.add('vscl-filters-enhanced');
    var records = [];
    for (var i = 0; i < selects.length; i++) {
      var select = selects[i];
      if (select.getAttribute('data-vscl-filter-built')) continue;
      if (!select.options || !select.options.length) continue;
      var isGame = select.getAttribute('name') === 'game' || select.id === 'game';
      var options = [];
      for (var j = 0; j < select.options.length; j++) {
        options.push({
          value: select.options[j].value,
          label: cleanText(select.options[j].textContent)
        });
      }
      var wrapper = select.closest ? select.closest('.ts-wrapper') : null;
      var field = (select.closest && select.closest('.form-group')) || (wrapper && wrapper.parentNode) || select.parentNode;
      if (!field) continue;
      if (wrapper) wrapper.classList.add('vscl-filter-original');
      select.classList.remove('standalone');
      select.classList.add('vscl-filter-native');
      select.setAttribute('data-vscl-filter-built', '1');

      var dropdown = document.createElement('div');
      dropdown.className = 'vscl-filter-dropdown';
      var toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'vscl-filter-toggle';
      toggle.setAttribute('aria-haspopup', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      var menu = document.createElement('div');
      menu.className = 'vscl-filter-menu';
      dropdown.appendChild(toggle);
      dropdown.appendChild(menu);
      field.appendChild(dropdown);

      var record = {
        select: select,
        isGame: isGame,
        options: options,
        dropdown: dropdown,
        toggle: toggle,
        menu: menu
      };
      (function (item) {
        function update() {
          var selected = item.select.options[item.select.selectedIndex] || item.select.options[0];
          var value = selected ? selected.value : '';
          var label = cleanText(selected ? selected.textContent : '');
          var icon = item.isGame ? filterGameIconHtml(value, label) : '';
          item.toggle.innerHTML = icon +
            '<span class="vscl-filter-value">' + escapeHtml(label) + '</span>' +
            gameChevronSvg();
          var html = '';
          for (var k = 0; k < item.options.length; k++) {
            var entry = item.options[k];
            var active = entry.value === value;
            var entryIcon = item.isGame ? filterGameIconHtml(entry.value, entry.label) : '';
            html += '<button type="button" class="vscl-filter-option' + (active ? ' is-active' : '') +
              '" data-value="' + escapeHtml(entry.value) + '">' +
              entryIcon +
              '<span class="vscl-filter-option-label">' + escapeHtml(entry.label) + '</span>' +
              (active ? '<span class="vscl-filter-check" aria-hidden="true">✓</span>' : '') +
              '</button>';
          }
          item.menu.innerHTML = html;
          item.toggle.setAttribute('aria-label', label || '');
        }
        item.update = update;
        item.toggle.addEventListener('click', function (event) {
          event.preventDefault();
          var current = event.currentTarget.parentNode;
          var wasOpen = current.classList.contains('is-open');
          closeFilterDropdowns();
          if (wasOpen) return;
          current.classList.add('is-open');
          event.currentTarget.setAttribute('aria-expanded', 'true');
          closeGameMenu();
          closeRankingGameMenu();
          closeRankingPeriodMenus();
          closeMatchJoinMenu();
        });
        item.menu.addEventListener('click', function (event) {
          var option = event.target && event.target.closest ? event.target.closest('.vscl-filter-option') : null;
          if (!option || !item.menu.contains(option)) return;
          var value = option.getAttribute('data-value');
          if (value == null) value = '';
          var changed = item.select.value !== value;
          item.select.value = value;
          if (changed) {
            try {
              item.select.dispatchEvent(new Event('change', { bubbles: true }));
            } catch (error) {
              // ignore
            }
          }
          update();
          closeFilterDropdowns();
        });
        update();
      })(record);
      records.push(record);
    }
    if (!records.length) return;
    filterEnhancement = {
      filters: filters,
      form: form,
      records: records
    };
    if (isForm) {
      form.addEventListener('reset', function () {
        window.setTimeout(function () {
          for (var r = 0; r < records.length; r++) {
            if (records[r].update) records[r].update();
          }
        }, 0);
      });
    }
  }

  function enhanceStageGroups() {
    if (stageEnhancement) return;
    var tables = document.querySelectorAll('.standings');
    var records = [];
    for (var i = 0; i < tables.length; i++) {
      var table = tables[i];
      var group = table.closest ? table.closest('.col-6') : null;
      if (!group || group.classList.contains('vscl-stage-group-enhanced')) continue;
      var firstTh = table.querySelector('thead th:first-child');
      var title = cleanText(firstTh ? firstTh.textContent : '') || 'Группа';
      var header = document.createElement('div');
      header.className = 'vscl-stage-group-head';
      var name = document.createElement('span');
      name.className = 'vscl-stage-group-name';
      name.textContent = title;
      header.appendChild(name);
      var originalFirstTh = firstTh ? firstTh.innerHTML : '';
      table.parentNode.insertBefore(header, table);
      if (firstTh) firstTh.textContent = 'Команда';
      group.classList.add('vscl-stage-group-enhanced');
      records.push({
        group: group,
        header: header,
        firstTh: firstTh,
        originalFirstTh: originalFirstTh
      });
    }
    if (records.length) stageEnhancement = { records: records };
  }

  function restoreStageGroups() {
    if (!stageEnhancement) return;
    var records = stageEnhancement.records || [];
    for (var i = 0; i < records.length; i++) {
      var record = records[i];
      if (record.header && record.header.parentNode) record.header.parentNode.removeChild(record.header);
      if (record.firstTh) record.firstTh.innerHTML = record.originalFirstTh;
      if (record.group) record.group.classList.remove('vscl-stage-group-enhanced');
    }
    stageEnhancement = null;
  }

  function eventDisciplineColor(src) {
    var match = /\/disciplines\/([^/]+)\//.exec(src || '');
    var colors = {
      cs2: '#2f6fed',
      dota2: '#c23b3b',
      fifa: '#138a5b',
      mlbb: '#3b5bd9',
      stdf: '#17a673',
      lol: '#b8860b',
      tekken: '#8e44ad',
      tanki: '#4a5568',
      mk: '#b33a2b',
      starcraft: '#2f6fed',
      tetris: '#e05a5a',
      chess: '#2c8fa8',
      droneracing: '#5a6b85',
      search: '#5a6b85'
    };
    return colors[match ? match[1] : ''] || '#1c5fa8';
  }

  function enhanceEventDisciplineIcons() {
    if (eventsEnhancement) return;
    var images = document.querySelectorAll('html.vscl-events-page .col-4 > .list-group > .list-group-item img[src*="/img/disciplines/"], html.vscl-home-page .col-4 > .list-group > .list-group-item img[src*="/img/disciplines/"]');
    var records = [];
    for (var i = 0; i < images.length; i++) {
      var image = images[i];
      if (!image.parentNode || (image.parentNode.classList && image.parentNode.classList.contains('vscl-event-disc-icon'))) continue;
      var wrap = document.createElement('span');
      wrap.className = 'vscl-event-disc-icon';
      wrap.style.background = eventDisciplineColor(image.getAttribute('src'));
      image.parentNode.insertBefore(wrap, image);
      wrap.appendChild(image);
      records.push({ wrap: wrap, image: image });
    }
    if (records.length) eventsEnhancement = { records: records };
  }

  function restoreEventDisciplineIcons() {
    if (!eventsEnhancement) return;
    var records = eventsEnhancement.records || [];
    for (var i = 0; i < records.length; i++) {
      var record = records[i];
      if (!record || !record.wrap || !record.wrap.parentNode) continue;
      if (record.image) record.wrap.parentNode.insertBefore(record.image, record.wrap);
      record.wrap.parentNode.removeChild(record.wrap);
    }
    eventsEnhancement = null;
  }

  var matchChatObserver = null;
  var matchChatTimer = null;
  function isChatBubbleClass(el) {
    var cls = String(el && el.className || el && el.getAttribute && el.getAttribute('class') || '').toLowerCase();
    if (!cls) return false;
    if (/messages?[-_]?(list|wrap|wrapper|container|box|body)|chat[-_]?messages|messages?[-_]?container/.test(cls)) return false;
    if (/(?:meta|date|time|author|avatar|header|footer|status|input|send|button)/.test(cls)) return false;
    return /(?:chat|message|msg|bubble)/.test(cls);
  }
  function enhanceMatchChat() {
    if (!active || !document.body) return;
    var scan = document.querySelectorAll('h1,h2,h3,h4,h5,h6,.card-header,.card-title,strong,span,div,p');
    var heading = null;
    for (var i = 0; i < scan.length; i++) {
      var node = scan[i];
      if (cleanText(node.textContent) !== 'Чат матча' || node.querySelector('textarea,input,button')) continue;
      if (!heading || heading.contains(node)) heading = node;
    }
    if (!heading) return;
    var chat = heading.closest('.card, .panel, .modal-content');
    if (!chat) chat = heading.closest('[id*="chat"], [class*="chat"]');
    if (!chat) {
      chat = heading.parentElement;
      while (chat && chat !== document.body && !chat.querySelector('textarea,input[type="text"],[contenteditable="true"]')) chat = chat.parentElement;
    }
    if (!chat || chat === document.body) return;
    chat.classList.add('vscl-match-chat');
    if (heading.classList) heading.classList.add('vscl-match-chat-title');
    var inputs = chat.querySelectorAll('textarea,input[type="text"],[contenteditable="true"]');
    for (var ii = 0; ii < inputs.length; ii++) inputs[ii].classList.add('vscl-chat-input');
    var buttons = chat.querySelectorAll('button,input[type="submit"],a.btn');
    for (var bi = 0; bi < buttons.length; bi++) {
      var buttonText = cleanText((buttons[bi].textContent || '') + ' ' + (buttons[bi].value || ''));
      if (/отправ|send/i.test(buttonText) || buttons[bi].getAttribute('type') === 'submit') buttons[bi].classList.add('vscl-chat-send');
    }
    var bubbles = chat.querySelectorAll('div,p,li,span');
    for (var bii = 0; bii < bubbles.length; bii++) {
      var bubble = bubbles[bii];
      if (!isChatBubbleClass(bubble)) continue;
      if (!cleanText(bubble.textContent) || bubble.querySelector('textarea,input,button')) continue;
      var nested = false;
      var kids = bubble.querySelectorAll('*');
      for (var ki = 0; ki < kids.length; ki++) {
        if (kids[ki] !== bubble && isChatBubbleClass(kids[ki]) && cleanText(kids[ki].textContent)) { nested = true; break; }
      }
      if (!nested) bubble.classList.add('vscl-chat-bubble');
    }
    var colored = chat.querySelectorAll('*');
    for (var ci = 0; ci < colored.length; ci++) {
      var item = colored[ci];
      if (item.closest('.vscl-match-chat-title') || item.querySelector('textarea,input,button')) continue;
      if (!cleanText(item.textContent) || cleanText(item.textContent).length > 1200) continue;
      var bg = '';
      try {
        var itemStyle = getComputedStyle(item);
        bg = (itemStyle.backgroundColor || '') + ' ' + (itemStyle.backgroundImage || '');
      } catch (error) {}
      var gm = /rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(bg);
      if (gm && Number(gm[2]) > Number(gm[1]) + 25 && Number(gm[2]) > Number(gm[3]) + 8) item.classList.add('vscl-chat-bubble');
    }
    var metas = chat.querySelectorAll('small,[class*="date"],[class*="time"],[class*="meta"]');
    for (var mi = 0; mi < metas.length; mi++) {
      if (metas[mi].closest('.vscl-chat-bubble, button, textarea')) continue;
      metas[mi].classList.add('vscl-chat-meta');
    }
    if (!chat.hasAttribute('data-vscl-chat-rescan')) {
      chat.setAttribute('data-vscl-chat-rescan', '1');
      setTimeout(enhanceMatchChat, 700);
      setTimeout(enhanceMatchChat, 1800);
    }
  }
  function scheduleMatchChatEnhancement() {
    if (matchChatTimer) clearTimeout(matchChatTimer);
    matchChatTimer = setTimeout(enhanceMatchChat, 120);
  }
  function observeMatchChat() {
    enhanceMatchChat();
    if (matchChatObserver || !window.MutationObserver || !document.body) return;
    matchChatObserver = new MutationObserver(scheduleMatchChatEnhancement);
    matchChatObserver.observe(document.body, { childList: true, subtree: true });
  }

  function apply() {
    active = isActive();
    var playerOn = active && isPlayerPage();
    var teamOn = active && isTeamPage();
    var settingsOn = active && isSettingsPage();
    var rankingOn = active && isRankingPage();
    var topPlayersOn = active && isTopPlayersPage();
    var matchOn = active && isMatchPage();
    var tournamentStatsOn = active && isTournamentStatsPage();
    var stageOn = active && isStagePage();
    var filtersOn = active && isFiltersPage();
    var eventsOn = active && isEventsPage();
    var homeOn = active && isHomePage();
    document.documentElement.classList.toggle(PAGE_CLASS, playerOn);
    document.documentElement.classList.toggle(TEAM_PAGE_CLASS, teamOn);
    document.documentElement.classList.toggle(SETTINGS_PAGE_CLASS, settingsOn);
    document.documentElement.classList.toggle(RANKING_PAGE_CLASS, rankingOn);
    document.documentElement.classList.toggle(TOP_PLAYERS_PAGE_CLASS, topPlayersOn);
    document.documentElement.classList.toggle(MATCH_PAGE_CLASS, matchOn);
    document.documentElement.classList.toggle(TOURNAMENT_STATS_PAGE_CLASS, tournamentStatsOn);
    document.documentElement.classList.toggle(STAGE_PAGE_CLASS, stageOn);
    document.documentElement.classList.toggle(FILTERS_PAGE_CLASS, filtersOn);
    document.documentElement.classList.toggle(EVENTS_PAGE_CLASS, eventsOn);
    document.documentElement.classList.toggle(HOME_PAGE_CLASS, homeOn);
    if (active) {
      mountNavStyle();
      if (document.readyState !== 'loading') {
        stabilizeAdminReturnSlot();
        enhanceNavbar();
        observeMatchChat();
      }
    } else {
      removeNavStyle();
      restoreNavbar();
    }
    if (playerOn || teamOn || settingsOn || rankingOn || topPlayersOn || matchOn || tournamentStatsOn || stageOn || filtersOn || eventsOn || homeOn) {
      mountStyle();
      if (filtersOn && document.readyState !== 'loading') buildFilterDropdowns();
      if (playerOn && document.readyState !== 'loading') {
        makeDisciplineHeadersStatic();
        buildDisciplineSelector();
        buildPredictionCard();
        document.documentElement.classList.add('vscl-prediction-enhanced');
      }
      if (rankingOn && document.readyState !== 'loading') buildRankingUI();
      if (topPlayersOn && document.readyState !== 'loading') buildTopPlayersUI();
      if (matchOn && document.readyState !== 'loading') buildMatchJoinUI();
      if (tournamentStatsOn && document.readyState !== 'loading') buildTournamentStatsUI();
      if (stageOn && document.readyState !== 'loading') enhanceStageGroups();
      if ((eventsOn || homeOn) && document.readyState !== 'loading') enhanceEventDisciplineIcons();
    } else {
      removeStyle();
      removeDisciplineSelector();
      removePredictionCard();
      restoreDisciplineHeaders();
      removeRankingUI();
      removeTopPlayersUI();
      removeMatchJoinUI();
      removeTournamentStatsUI();
    }
    if (!rankingOn) removeRankingUI();
    if (!topPlayersOn) removeTopPlayersUI();
    if (!matchOn) removeMatchJoinUI();
    if (!tournamentStatsOn) removeTournamentStatsUI();
    if (!stageOn) restoreStageGroups();
    if (!eventsOn && !homeOn) restoreEventDisciplineIcons();
  }

  function applySettings(next) {
    settings = normalizeSettings(next);
    apply();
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
  listenMessages();
  listenStorage();
  bindGlobalGameListeners();
  apply();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply, { once: true });
  }
  window.addEventListener('load', function () {
    if (!isActive()) return;
    stabilizeAdminReturnSlot();
    if (isFiltersPage()) buildFilterDropdowns();
  }, { once: true });
})();
