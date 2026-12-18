// VSCL-Enhancer: redesigned player profile (uses the global redesign toggle)
(function () {
  'use strict';

  var SETTINGS_KEY = 'vsclEnhancerSettings';
  var STYLE_ID = 'vscl-player-redesign-style';
  var PAGE_CLASS = 'vscl-player-page';
  var TEAM_PAGE_CLASS = 'vscl-team-page';
  var SETTINGS_PAGE_CLASS = 'vscl-settings-page';
  var MESSAGE_SET = 'vscl:set-settings';

  var css = [
    'html.vscl-player-page body {',
    '  background: radial-gradient(120% 55% at 50% 0%, #eaf2fc 0%, #f3f4f7 48%, #f3f4f7 100%) !important;',
    '}',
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
    'html.vscl-team-page body {',
    '  background: radial-gradient(120% 55% at 50% 0%, #eaf2fc 0%, #f3f4f7 48%, #f3f4f7 100%) !important;',
    '}',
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
    'html.vscl-settings-page body {',
    '  background: radial-gradient(120% 55% at 50% 0%, #eaf2fc 0%, #f3f4f7 48%, #f3f4f7 100%) !important;',
    '}',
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
    '}'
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
    '  border: 2px solid rgba(15, 52, 96, .16) !important;',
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
    '.game-context.vscl-game-context-enhanced .vscl-nav-game-check { flex: 0 0 auto; margin-left: auto; color: #155a96; font-size: 12px; font-weight: 800; }'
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

  function isActive() {
    return settings.enabled && settings.features.redesign;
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
      '9': 'lol',
      '10': 'tekken',
      '11': 'tanki',
      '12': 'mk',
      '13': 'starcraft',
      '14': 'tetris',
      '15': 'chess',
      '17': 'search'
    };
    if (byId[id]) return byId[id];
    var lower = cleanText(name).toLowerCase();
    if (lower.indexOf('counter strike') !== -1) return 'cs2';
    if (lower.indexOf('dota') !== -1) return 'dota2';
    if (lower.indexOf('fc') !== -1) return 'fifa';
    if (lower.indexOf('mobile legends') !== -1) return 'mlbb';
    if (lower.indexOf('league of legends') !== -1) return 'lol';
    if (lower.indexOf('tekken') !== -1) return 'tekken';
    if (lower.indexOf('мир танков') !== -1) return 'tanki';
    if (lower.indexOf('mortal kombat') !== -1) return 'mk';
    if (lower.indexOf('starcraft') !== -1) return 'starcraft';
    if (lower.indexOf('tetvis') !== -1) return 'tetris';
    if (lower.indexOf('chess') !== -1) return 'chess';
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
      '9': '#b8860b',
      '10': '#8e44ad',
      '11': '#4a5568',
      '12': '#b33a2b',
      '13': '#2f6fed',
      '14': '#e05a5a',
      '15': '#2c8fa8',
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
      lol: '#b8860b',
      tekken: '#8e44ad',
      tanki: '#4a5568',
      mk: '#b33a2b',
      starcraft: '#2f6fed',
      tetris: '#e05a5a',
      chess: '#2c8fa8',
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
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeGameMenu();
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

  function apply() {
    active = isActive();
    var playerOn = active && isPlayerPage();
    var teamOn = active && isTeamPage();
    var settingsOn = active && isSettingsPage();
    document.documentElement.classList.toggle(PAGE_CLASS, playerOn);
    document.documentElement.classList.toggle(TEAM_PAGE_CLASS, teamOn);
    document.documentElement.classList.toggle(SETTINGS_PAGE_CLASS, settingsOn);
    if (active) {
      mountNavStyle();
      if (document.readyState !== 'loading') enhanceNavbar();
    } else {
      removeNavStyle();
      restoreNavbar();
    }
    if (playerOn || teamOn || settingsOn) {
      mountStyle();
      if (playerOn && document.readyState !== 'loading') {
        makeDisciplineHeadersStatic();
        buildDisciplineSelector();
        buildPredictionCard();
        document.documentElement.classList.add('vscl-prediction-enhanced');
      }
    } else {
      removeStyle();
      removeDisciplineSelector();
      removePredictionCard();
      restoreDisciplineHeaders();
    }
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
})();
