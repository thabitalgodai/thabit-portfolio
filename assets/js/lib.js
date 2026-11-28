/* Pure helper functions used by the tools (no DOM access, unit-testable in Node). */

export function jsonErrorInfo(text, e) {
  const msg = String(e && e.message || e);
  let pos = null, m;
  if ((m = msg.match(/position (\d+)/))) pos = +m[1];
  let line = null, col = null;
  if ((m = msg.match(/line (\d+) column (\d+)/))) { line = +m[1]; col = +m[2]; }
  else if (pos != null) { const before = text.slice(0, pos).split('\n'); line = before.length; col = before[before.length - 1].length + 1; }
  return { message: msg, line, col };
}
export function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]));
  return v;
}
export function jsonDepth(v) { return v && typeof v === 'object' ? 1 + Math.max(0, ...Object.values(v).map(jsonDepth)) : 0; }
export function jsonCount(v) { return v && typeof v === 'object' ? Object.values(v).reduce((a, x) => a + 1 + jsonCount(x), 0) : 0; }

/* ---------- CSS ---------- */
export function cssMinify(src) {
  let out = '', i = 0, q = null;
  const s = src.replace(/\/\*[\s\S]*?\*\//g, '');
  for (; i < s.length; i++) {
    const c = s[i];
    if (q) { out += c; if (c === '\\') { out += s[++i] || ''; } else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; out += c; continue; }
    if (/\s/.test(c)) { if (out && !/[{};:,>+~(]$/.test(out) && !/^[{};:,>+~)]/.test(s.slice(i).trimStart())) out += ' '; continue; }
    out += c;
  }
  return out.replace(/;}/g, '}').trim();
}
export function cssFormat(src, indent = '  ') {
  const s = src.replace(/\/\*[\s\S]*?\*\//g, (m) => '\u0001' + m.replace(/\n/g, '\u0002') + '\u0003');
  let out = '', depth = 0, buf = '', q = null, paren = 0;
  const pad = () => indent.repeat(depth);
  const flushBuf = (end) => { const t = buf.trim(); buf = ''; return t; };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { buf += c; if (c === '\\') buf += s[++i] || ''; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; buf += c; continue; }
    if (c === '(') paren++; if (c === ')') paren = Math.max(0, paren - 1);
    if (c === '{') { const sel = flushBuf().replace(/\s*,\s*/g, ',\n' + pad()).replace(/\s+/g, ' ').replace(/,\n\s*/g, ',\n' + pad()); out += pad() + sel + ' {\n'; depth++; continue; }
    if (c === '}') { const t = flushBuf(); if (t) out += pad() + normDecl(t) + ';\n'; depth = Math.max(0, depth - 1); out += pad() + '}\n'; continue; }
    if (c === ';' && !paren) { const t = flushBuf(); if (t) out += pad() + normDecl(t) + ';\n'; continue; }
    buf += c;
  }
  const rest = flushBuf(); if (rest) out += pad() + rest + '\n';
  return out.replace(/\u0001([^\u0003]*)\u0003/g, (_, m) => m.replace(/\u0002/g, '\n')).replace(/\n{3,}/g, '\n\n').trim() + '\n';
  function normDecl(t) { if (t.startsWith('\u0001')) return t; const k = t.indexOf(':'); if (k < 0 || /^@/.test(t)) return t.replace(/\s+/g, ' '); return t.slice(0, k).trim() + ': ' + t.slice(k + 1).trim().replace(/\s+/g, ' '); }
}

/* ---------- HTML ---------- */
const VOID = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const INLINE = new Set('a abbr b bdi bdo cite code data dfn em i kbd mark q s samp small span strong sub sup time u var'.split(' '));
export function htmlFormat(src, indent = '  ') {
  const tokens = src.match(/<!--[\s\S]*?-->|<!doctype[^>]*>|<\/?[a-zA-Z][^>]*>|[^<]+|</gi) || [];
  let out = [], depth = 0, raw = null, rawBuf = '';
  const push = (t) => out.push(indent.repeat(Math.max(0, depth)) + t);
  for (let k = 0; k < tokens.length; k++) {
    const t = tokens[k];
    if (raw) {
      if (new RegExp('^</' + raw + '\\s*>', 'i').test(t)) {
        const body = rawBuf.replace(/^\n+|\s+$/g, ''); depth--;
        if (body) body.split('\n').forEach((l) => push(indent + l.trim()));
        push(t.trim()); raw = null; rawBuf = ''; continue; }
      rawBuf += t; continue; }
    if (/^<!--/.test(t) || /^<!doctype/i.test(t)) { push(t.trim()); continue; }
    const close = t.match(/^<\/([a-zA-Z][\w:-]*)/);
    if (close) { depth--; push(t.trim()); continue; }
    const open = t.match(/^<([a-zA-Z][\w:-]*)/);
    if (open) {
      const name = open[1].toLowerCase();
      const openTxt = t.replace(/\s+/g, ' ').trim();
      if (VOID.has(name) || /\/>$/.test(t)) { push(openTxt); continue; }
      const nx = tokens[k + 1], cl = tokens[k + 2];
      if (!['script', 'style', 'pre', 'textarea'].includes(name) && nx && cl && !/^</.test(nx) && new RegExp('^</' + name + '\\s*>', 'i').test(cl) && nx.trim().length < 80) { push(openTxt + nx.replace(/\s+/g, ' ').trim() + cl.trim()); k += 2; continue; }
      push(openTxt);
      depth++;
      if (name === 'script' || name === 'style' || name === 'pre' || name === 'textarea') { raw = name; rawBuf = ''; }
      continue;
    }
    const text = t.replace(/\s+/g, ' ').trim(); if (text) push(text);
  }
  return out.join('\n') + '\n';
}

/* ---------- JS (basic) ---------- */
export function jsFormat(src, indent = '  ') {
  let out = '', depth = 0, i = 0, parens = 0, lineStart = true, prev = '';
  const nl = () => { out = out.replace(/[ \t]+$/, '') + '\n'; lineStart = true; };
  const emit = (s) => { if (lineStart) { out += indent.repeat(depth); lineStart = false; } out += s; };
  const regexOk = () => !prev || /[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) || /(return|typeof|case|in|of|delete|void|throw|new)$/.test(prev);
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (/\s/.test(c)) { if (!lineStart && !/\s$/.test(out)) out += ' '; i++; continue; }
    if (c === '/' && n === '/') { let j = src.indexOf('\n', i); if (j < 0) j = src.length; emit(src.slice(i, j).trimEnd()); nl(); i = j; continue; }
    if (c === '/' && n === '*') { let j = src.indexOf('*/', i + 2); j = j < 0 ? src.length : j + 2; emit(src.slice(i, j)); i = j; continue; }
    if (c === '"' || c === "'" || c === '`') { let j = i + 1; while (j < src.length && src[j] !== c) { if (src[j] === '\\') j++; j++; } emit(src.slice(i, j + 1)); prev = c; i = j + 1; continue; }
    if (c === '/' && regexOk()) { let j = i + 1, cls = false; while (j < src.length && (src[j] !== '/' || cls) && src[j] !== '\n') { if (src[j] === '\\') j++; else if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; j++; } j++; while (/[a-z]/i.test(src[j] || '')) j++; emit(src.slice(i, j)); prev = '/x'; i = j; continue; }
    if (c === '(') { parens++; if (/(?:^|[^\w$.])(if|for|while|switch|catch)$/.test(out.replace(/\s+$/, '')) && !/\s$/.test(out)) out += ' '; emit(c); prev = c; i++; continue; }
    if (c === ')') { parens = Math.max(0, parens - 1); emit(c); prev = c; i++; continue; }
    if (c === '{') { out = out.replace(/[ \t]+$/, ''); emit((out.endsWith('\n') || !out || lineStart ? '' : ' ') + '{'); depth++; nl(); prev = c; i++; continue; }
    if (c === '}') { depth = Math.max(0, depth - 1); if (!lineStart) nl(); emit('}'); prev = c; i++; let j = i; while (src[j] === ' ') j++; if (/^\s*(else|catch|finally|while)\b/.test(src.slice(i, i + 12)) ) { out += ' '; lineStart = false; } else if (src[j] !== ',' && src[j] !== ';' && src[j] !== ')') nl(); continue; }
    if (c === ';' && !parens) { emit(';'); nl(); prev = ';'; i++; continue; }
    if (c === ',' ) { emit(', '.trimEnd()); out += ' '; prev = ','; i++; continue; }
    emit(c); prev = c; i++;
  }
  return out.replace(/ +\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

/* ---------- encoding ---------- */
export function b64enc(str, urlSafe = false) {
  const bytes = new TextEncoder().encode(str); let bin = ''; bytes.forEach((b) => (bin += String.fromCharCode(b)));
  let r = btoa(bin); if (urlSafe) r = r.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return r;
}
export function b64dec(str) {
  let s = str.trim().replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (/[^A-Za-z0-9+/=]/.test(s)) throw new Error('invalid-chars');
  while (s.length % 4) s += '=';
  const bin = atob(s); const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

/* ---------- text ---------- */
export function words(text) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) return [...new Intl.Segmenter(undefined, { granularity: 'word' }).segment(text)].filter((s) => s.isWordLike).map((s) => s.segment);
  return text.split(/[^\p{L}\p{N}'’]+/u).filter(Boolean);
}
export function splitWords(s) {
  return s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}
export const cases = {
  upper: (s) => s.toUpperCase(), lower: (s) => s.toLowerCase(),
  title: (s) => s.toLowerCase().replace(/(^|[\s\-_/])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()),
  sentence: (s) => s.toLowerCase().replace(/(^\s*|[.!?؟]\s+)(\p{L})/gu, (m, a, b) => a + b.toUpperCase()),
  camel: (s) => { const w = splitWords(s).map((x) => x.toLowerCase()); return w.map((x, i) => (i ? x[0].toUpperCase() + x.slice(1) : x)).join(''); },
  pascal: (s) => splitWords(s).map((x) => x[0].toUpperCase() + x.slice(1).toLowerCase()).join(''),
  snake: (s) => splitWords(s).map((x) => x.toLowerCase()).join('_'),
  kebab: (s) => splitWords(s).map((x) => x.toLowerCase()).join('-'),
  constant: (s) => splitWords(s).map((x) => x.toUpperCase()).join('_'),
};
export function slugify(s) { return s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, ''); }
export function escapeHtml(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
export function unescapeHtml(s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'); }

export function lineDiff(a, b) {
  const A = a.split('\n'), B = b.split('\n'); const n = A.length, m = B.length;
  if (n * m > 4_000_000) throw new Error('too-large');
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < m) { if (A[i] === B[j]) { out.push(['same', A[i]]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) out.push(['del', A[i++]]); else out.push(['add', B[j++]]); }
  while (i < n) out.push(['del', A[i++]]); while (j < m) out.push(['add', B[j++]]);
  return out;
}

/* ---------- colors ---------- */
export function parseColor(input) {
  const s = input.trim().toLowerCase(); let m;
  if ((m = s.match(/^#?([0-9a-f]{3})$/))) { const x = m[1]; return { r: parseInt(x[0] + x[0], 16), g: parseInt(x[1] + x[1], 16), b: parseInt(x[2] + x[2], 16) }; }
  if ((m = s.match(/^#?([0-9a-f]{6})$/))) { const x = m[1]; return { r: parseInt(x.slice(0, 2), 16), g: parseInt(x.slice(2, 4), 16), b: parseInt(x.slice(4, 6), 16) }; }
  if ((m = s.match(/^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:[\s,/]+[\d.]+%?)?\s*\)$/)) || (m = s.match(/^(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})$/))) {
    const [r, g, b] = [+m[1], +m[2], +m[3]]; if (r > 255 || g > 255 || b > 255) return null; return { r, g, b }; }
  if ((m = s.match(/^hsla?\(\s*(-?[\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:[\s,/]+[\d.]+%?)?\s*\)$/))) {
    const hh = +m[1], ss = +m[2], ll = +m[3]; if (ss > 100 || ll > 100) return null; return hslToRgb(hh, ss, ll); }
  return null;
}
export function rgbToHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let hh = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; }
  return { h: Math.round(hh), s: Math.round(s * 100), l: Math.round(l * 100) };
}
export function hslToRgb(hh, s, l) {
  hh = ((hh % 360) + 360) % 360; s /= 100; l /= 100; const k = (n) => (n + hh / 30) % 12; const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: Math.round(255 * f(0)), g: Math.round(255 * f(8)), b: Math.round(255 * f(4)) };
}
export const toHex = ({ r, g, b }) => '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
export function luminance({ r, g, b }) { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }
export function contrast(a, b) { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
export function toCmyk({ r, g, b }) { const k = 1 - Math.max(r, g, b) / 255; if (k === 1) return { c: 0, m: 0, y: 0, k: 100 }; const f = (v) => Math.round(((1 - v / 255 - k) / (1 - k)) * 100); return { c: f(r), m: f(g), y: f(b), k: Math.round(k * 100) }; }

/* ---------- passwords ---------- */
export function randomInt(max) {
  const lim = Math.floor(0x100000000 / max) * max; const a = new Uint32Array(1);
  do { crypto.getRandomValues(a); } while (a[0] >= lim); return a[0] % max;
}
export function genPassword(len, sets) {
  const pool = sets.join(''); if (!pool) return '';
  const chars = sets.map((s) => s[randomInt(s.length)]);
  while (chars.length < len) chars.push(pool[randomInt(pool.length)]);
  for (let i = chars.length - 1; i > 0; i--) { const j = randomInt(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
  return chars.slice(0, len).join('');
}
const COMMON = ['password', '123456', '12345678', 'qwerty', 'abc123', 'letmein', 'admin', 'welcome', 'iloveyou', 'monkey', 'dragon', 'football', 'login', 'passw0rd', '111111', '000000', 'zxcvbn', 'asdfgh', 'password1', '1q2w3e', 'qazwsx'];
export function strength(pw) {
  const checks = { length12: pw.length >= 12, lower: /[a-z]/.test(pw), upper: /[A-Z]/.test(pw), digit: /\d/.test(pw), symbol: /[^A-Za-z0-9]/.test(pw), notCommon: !COMMON.some((c) => pw.toLowerCase().includes(c)), noRepeat: !/(.)\1{2,}/.test(pw), noSeq: !/(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf|zxcv)/i.test(pw) };
  let pool = 0; if (checks.lower) pool += 26; if (checks.upper) pool += 26; if (checks.digit) pool += 10; if (checks.symbol) pool += 33; if (/[^\x00-\x7f]/.test(pw)) pool += 60;
  let bits = pw.length && pool ? pw.length * Math.log2(pool) : 0;
  if (!checks.notCommon) bits = Math.min(bits, 20); if (!checks.noRepeat) bits *= 0.8; if (!checks.noSeq) bits *= 0.8;
  const level = !pw ? 0 : bits < 36 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4;
  return { bits: Math.round(bits), level, checks };
}
export function fmtTs(ms) { const d = new Date(ms); return isNaN(d) ? null : d; }
