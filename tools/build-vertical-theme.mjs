#!/usr/bin/env node
// Generates the VERTICAL theme CSS from the original VSCL redesign.
// Only geometry (5-8px radii) changes; colours and fonts stay the classic redesign palette.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PREFIX = 'html[data-vscl-theme="vertical"]:not(#vscl-vertical-off)';

function extractBaseCss() {
  const source = fs.readFileSync(path.join(root, 'inject.js'), 'utf8');
  const match = /var css = ("(?:\\.|[^"\\])*");/.exec(source);
  if (!match) throw new Error('Could not find inject.js css string');
  return JSON.parse(match[1]);
}

function extractPlayerCss() {
  const source = fs.readFileSync(path.join(root, 'player-redesign.js'), 'utf8');
  const start = source.indexOf('var css = [');
  if (start < 0) throw new Error('Could not find player-redesign.js css array');
  let i = source.indexOf('[', start), depth = 0, quote = '', escaped = false;
  for (; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '[') depth++;
    else if (ch === ']') {
      depth--;
      if (depth === 0) { i++; break; }
    }
  }
  return Function(`return ${source.slice(source.indexOf('[', start), i)}`)()
    .filter((line) => typeof line === 'string')
    .join('\n');
}

function clampRadii(value) {
  if (value.includes('%') || value.includes('999') || value.includes('var(')) return value;
  return value.replace(/(\d+(?:\.\d+)?)px/g, (m, n) => {
    const v = +n;
    if (!v) return '0';
    return `${Math.max(5, Math.min(8, v))}px`;
  });
}

function transformDeclarations(css) {
  return css.replace(/([-_a-zA-Z][-\w]*)\s*:\s*([^;{}]+)(?=;|})/g, (whole, prop, value) => {
    if (!prop.toLowerCase().includes('radius')) return whole;
    return `${prop}:${clampRadii(value)}`;
  });
}

function splitSelectors(text) {
  const out = []; let start = 0, depth = 0, quote = '', escaped = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (escaped) escaped = false; else if (c === '\\') escaped = true; else if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === ',' && depth === 0) { out.push(text.slice(start, i).trim()); start = i + 1; }
  }
  out.push(text.slice(start).trim());
  return out.filter(Boolean);
}

function prefixSelector(selector) {
  const s = selector.trim();
  if (/^:root\b/.test(s)) return s.replace(/^:root/, `${PREFIX}:root`);
  if (/^html\b/i.test(s)) return s.replace(/^html\b/i, PREFIX);
  return `${PREFIX} ${s}`;
}

function findBrace(css, from) {
  const start = css.indexOf('{', from);
  if (start < 0) return -1;
  let depth = 0, quote = '', escaped = false;
  for (let i = start; i < css.length; i++) {
    const c = css[i];
    if (quote) {
      if (escaped) escaped = false; else if (c === '\\') escaped = true; else if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return i;
  }
  return css.length - 1;
}

function prefixRules(css) {
  let out = '', i = 0;
  while (i < css.length) {
    while (i < css.length && /\s/.test(css[i])) i++;
    if (i >= css.length) break;
    if (css[i] === '@') {
      const open = css.indexOf('{', i);
      const semi = css.indexOf(';', i);
      if (semi >= 0 && (open < 0 || semi < open)) { out += css.slice(i, semi + 1) + '\n'; i = semi + 1; continue; }
      const prelude = css.slice(i, open).trim();
      const end = findBrace(css, i);
      const inner = css.slice(open + 1, end);
      if (/^@font-face\b/i.test(prelude) || /^@charset\b/i.test(prelude)) { i = end + 1; continue; }
      if (/^@(media|supports|container|layer|scope|document)\b/i.test(prelude)) out += `${prelude} {\n${prefixRules(inner)}\n}\n`;
      else out += `${prelude} {${inner}}\n`;
      i = end + 1;
    } else {
      const open = css.indexOf('{', i);
      if (open < 0) break;
      const selector = css.slice(i, open).trim();
      const end = findBrace(css, open);
      const body = css.slice(open + 1, end);
      out += `${splitSelectors(selector).map(prefixSelector).join(',\n')} {${body}}\n`;
      i = end + 1;
    }
  }
  return out;
}

const sourceCss = extractBaseCss() + '\n' + extractPlayerCss();
const cleaned = sourceCss
  .replace(/@charset\s+[^;]+;/g, '')
  .replace(/@font-face\s*\{[^{}]*\}/g, '')
  .replace(/\/\*[\s\S]*?\*\//g, '');
let themed = prefixRules(transformDeclarations(cleaned));
themed = themed
  .replace(/#1c5fa8/gi, '#007bff')
  .replace(/rgba\(28,\s*95,\s*168,/g, 'rgba(0, 123, 255,');

// Keep the original classic palette and typography. Only the geometry is overridden
// globally by the generated rule copy; no colour custom-properties are replaced here.
const output = themed + '\n' + `
${PREFIX}:root {
  --vs-bg: #f3f4f7;
  --vs-surface: #ffffff;
  --vs-ink: #283147;
  --vs-muted: #6b7385;
  --vs-accent: #0f3460;
  --vs-accent-2: #007bff;
  --vs-blue: #3aa0e8;
  --vs-live: #ef3e2f;
  --vs-open: #12a150;
  --vs-line: rgba(13, 19, 33, .08);
  --vs-line-strong: rgba(13, 19, 33, .13);
  --vs-glass: rgba(255, 255, 255, .82);
  --vs-gradient: linear-gradient(120deg, #0f3460 0%, #1c5fa8 55%, #3aa0e8 100%);
  --vs-gradient-soft: linear-gradient(120deg, rgba(15,52,96,.08), rgba(58,160,232,.12));
  --vs-shadow-1: 0 1px 2px rgba(13,19,33,.05), 0 4px 12px rgba(13,19,33,.04);
  --vs-shadow-2: 0 2px 4px rgba(13,19,33,.06), 0 12px 32px rgba(15,52,96,.14);
  --vs-radius: 8px;
  --vs-radius-lg: 8px;
  --vs-display: "Unbounded", system-ui, sans-serif;
  --vs-body: "Manrope", Inter, system-ui, sans-serif;
  color-scheme: light;
  background: var(--vs-bg) !important;
}
${PREFIX}:not(.vscl-vertical-ready) body { visibility: hidden !important; }
${PREFIX} .card.maps .card-title,
${PREFIX} .card.maps .card-text { color: rgba(255, 255, 255, .8) !important; }
${PREFIX} .card-text { color: rgba(255, 255, 255, 0.8) !important; }
${PREFIX} .btn.btn-info,
${PREFIX} .btn.btn-info.dropdown-toggle {
  color: #ffffff !important;
  background: var(--vs-accent-2) !important;
  border-color: var(--vs-accent-2) !important;
  border-radius: 6px !important;
  font-weight: 700 !important;
  white-space: nowrap;
  box-shadow: none !important;
}
${PREFIX} .btn.btn-info:hover,
${PREFIX} .btn.btn-info:focus,
${PREFIX} .btn.btn-info.dropdown-toggle:hover,
${PREFIX} .btn.btn-info.dropdown-toggle:focus {
  color: #ffffff !important;
  background: #104878 !important;
  border-color: #104878 !important;
  box-shadow: none !important;
}
${PREFIX} .btn.btn-info:not(.dropdown-toggle)::after { display: none !important; content: none !important; }
`;

fs.writeFileSync(path.join(root, 'vertical-theme.css'), output, 'utf8');
console.log(`Wrote vertical theme CSS (${output.length} bytes; classic colours and fonts restored)`);
