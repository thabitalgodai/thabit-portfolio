/* Core helpers: safe DOM builder, i18n, theme, data loading. No innerHTML anywhere. */
export const ROOT = document.body.dataset.root || './';
const SPRITE = ROOT + 'assets/icons/sprite.svg';
const SVGNS = 'http://www.w3.org/2000/svg';

/* ---- safe URL check ---- */
export function safeUrl(u) {
  try {
    const x = new URL(u, location.href);
    return ['http:', 'https:', 'mailto:'].includes(x.protocol) ? x.href : '#';
  } catch (e) { return '#'; }
}

/* ---- DOM builder ---- */
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'href') el.setAttribute('href', safeUrl(v) === '#' ? '#' : v);
    else if (k === 'bi') bindAttr(el, v.attr, v.value);
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, kids);
  return el;
}
function append(el, kids) {
  for (const k of kids.flat(Infinity)) {
    if (k == null || k === false) continue;
    el.append(k.nodeType ? k : document.createTextNode(String(k)));
  }
}
export function icon(id, cls = '') {
  const s = document.createElementNS(SVGNS, 'svg');
  s.setAttribute('class', 'icon ' + cls); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
  const u = document.createElementNS(SVGNS, 'use');
  u.setAttribute('href', `${SPRITE}#${id}`);
  s.append(u); return s;
}
export const clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); return el; };

/* ---- language ---- */
let lang = document.documentElement.lang === 'en' ? 'en' : 'ar';
const langCbs = new Set();
const attrBinds = [];
export const getLang = () => lang;
export function setLang(l) {
  lang = l;
  const d = document.documentElement; d.lang = l; d.dir = l === 'ar' ? 'rtl' : 'ltr';
  try { localStorage.setItem('ta-lang', l); } catch (e) {}
  for (const b of attrBinds) if (b.el.isConnected) b.el.setAttribute(b.attr, b.val[lang] ?? b.val.en);
  langCbs.forEach((f) => { try { f(l); } catch (e) { console.error(e); } });
}
export const onLang = (f) => { langCbs.add(f); return () => langCbs.delete(f); };
export function bindAttr(el, attr, val) { el.setAttribute(attr, val[lang] ?? val.en); attrBinds.push({ el, attr, val }); }
/* bilingual text: two spans, CSS shows the active one (instant switch, no re-render) */
export function bi(v) {
  if (typeof v === 'string') return document.createTextNode(v);
  const f = document.createDocumentFragment();
  f.append(h('span', { class: 'l-ar', lang: 'ar', text: v.ar ?? '' }), h('span', { class: 'l-en', lang: 'en', text: v.en ?? '' }));
  return f;
}
export const tx = (v) => (typeof v === 'string' ? v : v[lang] ?? v.en ?? '');

/* ---- theme ---- */
const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
export const getThemePref = () => document.documentElement.getAttribute('data-theme-pref') || 'light';
export function setTheme(pref) {
  const d = document.documentElement;
  d.setAttribute('data-theme-pref', pref);
  d.setAttribute('data-theme', pref === 'auto' ? (mq && mq.matches ? 'dark' : 'light') : pref);
  try { localStorage.setItem('ta-theme', pref); } catch (e) {}
}
if (mq) mq.addEventListener?.('change', () => { if (getThemePref() === 'auto') setTheme('auto'); });

/* ---- data ---- */
const cache = new Map();
export function loadJSON(path) {
  /* data/*.json is served from Firebase Realtime Database (db.js) with the bundled file as fallback. */
  if (!cache.has(path)) cache.set(path, import('./db.js').then((d) => d.loadContent(path)));
  return cache.get(path);
}
export function loadText(path) { return fetch(ROOT + path).then((r) => { if (!r.ok) throw new Error(path + ' ' + r.status); return r.text(); }); }

/* ---- toast & clipboard ---- */
let toastEl, toastT;
export function toast(msg, ms = 1800) {
  if (!toastEl) { toastEl = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(toastEl); }
  clear(toastEl).append(bi(msg)); toastEl.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), ms);
}
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) {
    const ta = h('textarea', { 'aria-hidden': 'true', tabindex: '-1' }); ta.value = text; ta.className = 'sr-only';
    document.body.append(ta); ta.select();
    try { document.execCommand('copy'); } catch (_) { ta.remove(); toast(U.copyFail); return false; }
    ta.remove();
  }
  toast(U.copied); return true;
}

/* ---- shared UI strings ---- */
export const U = {
  copy: { ar: 'نسخ', en: 'Copy' }, copied: { ar: 'تم النسخ', en: 'Copied' }, copyFail: { ar: 'تعذّر النسخ', en: 'Copy failed' },
  clear: { ar: 'مسح', en: 'Clear' }, loading: { ar: 'جارٍ التحميل…', en: 'Loading…' },
  loadError: { ar: 'تعذّر تحميل المحتوى. حدّث الصفحة وحاول مرة أخرى.', en: 'Could not load the content. Reload the page and try again.' },
  viewAll: { ar: 'عرض الكل', en: 'View all' }, details: { ar: 'التفاصيل', en: 'Details' }, readMore: { ar: 'اقرأ المقال', en: 'Read article' },
  back: { ar: 'رجوع', en: 'Back' }, open: { ar: 'فتح', en: 'Open' }, noResults: { ar: 'لا توجد نتائج مطابقة', en: 'No matching results' },
  noResultsHint: { ar: 'جرّب كلمة بحث مختلفة أو أزل الفلاتر.', en: 'Try a different search term or clear the filters.' },
};
export function loadingBox() { return h('div', { class: 'loading', role: 'status' }, h('div', { class: 'spin' }), h('span', null, bi(U.loading))); }
export function errorBox() { return h('div', { class: 'err-box', role: 'alert' }, bi(U.loadError)); }
export function emptyBox(titleV, hintV, ic = 'i-inbox') {
  return h('div', { class: 'empty' }, icon(ic), h('h3', null, bi(titleV)), hintV ? h('p', null, bi(hintV)) : null);
}
export function externalLink(href, ...kids) { return h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, ...kids); }
export function fmtDate(iso, l = lang) {
  try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z')); }
  catch (e) { return iso; }
}
export function biDate(iso) { return bi({ ar: fmtDate(iso, 'ar'), en: fmtDate(iso, 'en') }); }
