/* App store pages (Google Play style): list at /projects/, details at /projects/project/?id=ID.
   All text is rendered with textContent (no innerHTML). Data comes from Realtime Database via db.js. */
import { h, icon, bi, tx, ROOT, U, clear, loadJSON, loadingBox, emptyBox, externalLink, biDate, onLang, getLang, copyText, bindAttr, toast, safeUrl } from './core.js';
import { pageHero } from './pages.js';
import * as DB from './db.js';

const STAGES = {
  completed: { ar: 'مكتمل', en: 'Completed', icon: 'i-circle-check' },
  'in-progress': { ar: 'قيد التطوير', en: 'In development', icon: 'i-refresh-cw' },
  experimental: { ar: 'تجريبي', en: 'Experimental', icon: 'i-sparkles' },
};
const T = {
  home: { ar: 'الرئيسية', en: 'Home' }, apps: { ar: 'المشاريع', en: 'Projects' },
  all: { ar: 'الكل', en: 'All' }, anyStage: { ar: 'كل الحالات', en: 'Any status' },
};
const httpsUrl = (u) => { try { const x = new URL(u, location.href); return x.protocol === 'https:' ? x.href : ''; } catch (e) { return ''; } };
const el = (n, c) => { const e = document.createElement(n); if (c) e.className = c; return e; };

/* ---------- ratings ---------- */
const reviewCache = new Map();
export function reviewsOf(id) {
  if (!reviewCache.has(id)) reviewCache.set(id, DB.loadReviews(id).catch((e) => { reviewCache.delete(id); throw e; }));
  return reviewCache.get(id);
}
export function summarize(list) {
  const dist = [0, 0, 0, 0, 0, 0]; let sum = 0;
  for (const r of list) { const v = Math.round(Number(r.rating)); if (v >= 1 && v <= 5) { dist[v]++; sum += v; } }
  const count = dist.slice(1).reduce((a, b) => a + b, 0);
  return { count, avg: count ? sum / count : 0, dist };
}
const fmtAvg = (n) => n.toFixed(1);
function stars(avg, cls = '') {
  const w = el('span', 'stars ' + cls); w.setAttribute('role', 'img'); w.setAttribute('aria-label', fmtAvg(avg) + ' / 5');
  for (let i = 1; i <= 5; i++) { const s = icon('i-star', 'star' + (avg >= i - 0.25 ? ' on' : avg >= i - 0.75 ? ' half' : '')); w.append(s); }
  return w;
}

/* ---------- list ---------- */
function iconBox(a, cls = '') {
  const url = httpsUrl(a.iconUrl || '');
  const b = el('span', 'app-icon ' + cls);
  if (url) { const i = el('img'); i.src = url; i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.referrerPolicy = 'no-referrer'; i.addEventListener('error', () => { i.remove(); b.append(icon(a.iconKey || 'i-package')); }); b.append(i); }
  else b.append(icon(a.iconKey || 'i-package'));
  return b;
}
export function appRow(a, cats) {
  const rating = el('span', 'app-rating'); rating.append(icon('i-star', 'star on'), h('span', { class: 'muted' }, '—'));
  const meta = h('div', { class: 'app-meta' }, h('span', { class: 'chip' }, bi((cats && cats[a.categoryId]) || a.categoryId || '')), a.stage && STAGES[a.stage] ? h('span', { class: 'status ' + a.stage }, icon(STAGES[a.stage].icon), bi(STAGES[a.stage])) : null, a.version ? h('span', { class: 'chip mono' }, 'v' + a.version) : null);
  const row = h('a', { class: 'app-row', href: ROOT + 'projects/project/?id=' + encodeURIComponent(a.id) }, iconBox(a),
    h('div', { class: 'app-main' }, h('h3', null, bi(a.name)), h('p', { class: 'app-short' }, bi(a.short || { ar: '', en: '' })), meta, rating),
    icon('i-arrow-right', 'chev flip-rtl'));
  row._rating = rating; return row;
}
async function fillRating(row, a) {
  try {
    const s = summarize(await reviewsOf(a.id)); const box = row._rating; clear(box);
    if (!s.count) { box.append(h('span', { class: 'muted' }, bi({ ar: 'لا تقييمات بعد', en: 'No ratings yet' }))); return 0; }
    box.append(icon('i-star', 'star on'), h('b', null, fmtAvg(s.avg)), h('span', { class: 'muted' }, ` (${s.count})`)); return s.avg;
  } catch (e) { console.warn('rating load failed', a.id, e && e.message); clear(row._rating).append(h('span', { class: 'muted' }, '—')); return 0; }
}

export async function projects(main) {
  main.append(pageHero({ ar: 'المشاريع', en: 'Projects' }, { ar: 'متجر تطبيقاتي. ابحث وصفِّ وافرز، وافتح أي تطبيق لترى تفاصيله وتقييماته.', en: 'My app store. Search, filter and sort, then open any app for its details and reviews.' }, [h('a', { href: ROOT }, bi(T.home)), '/', h('a', { href: ROOT + 'projects/' }, bi(T.apps))]));
  const holder = h('div', null, loadingBox()); main.append(h('section', { class: 'section' }, h('div', { class: 'wrap' }, holder)));
  let D; try { D = await loadJSON('data/apps.json'); } catch (e) { clear(holder).append(h('div', { class: 'err-box', role: 'alert' }, bi(U.loadError))); return; }
  const apps = D.apps || []; const cats = D.categories || {};
  const st = { q: '', cat: 'all', stage: 'all', sort: 'order', shown: 10 };
  const q = h('input', { class: 'field', type: 'search', autocomplete: 'off' }); bindAttr(q, 'placeholder', { ar: 'ابحث عن تطبيق…', en: 'Search apps…' }); bindAttr(q, 'aria-label', { ar: 'بحث', en: 'Search' });
  const seg = (key, opts, cls = 'seg') => { const box = h('div', { class: cls, role: 'group' }); const btns = opts.map(([v, lab]) => h('button', { type: 'button', 'aria-pressed': String(st[key] === v), onclick: () => { st[key] = v; st.shown = 10; btns.forEach((b, i) => b.setAttribute('aria-pressed', String(opts[i][0] === v))); render(); } }, bi(lab))); box.append(...btns); return box; };
  const sortOpts = [['order', { ar: 'الترتيب الافتراضي', en: 'Default order' }], ['new', { ar: 'الأحدث', en: 'Newest' }], ['rating', { ar: 'الأعلى تقييماً', en: 'Top rated' }], ['name', { ar: 'الاسم', en: 'Name' }]];
  const sort = h('select', { class: 'field' }, ...sortOpts.map(([v, t]) => h('option', { value: v }, tx(t)))); onLang(() => { [...sort.options].forEach((o, i) => { o.textContent = tx(sortOpts[i][1]); }); }); bindAttr(sort, 'aria-label', { ar: 'ترتيب', en: 'Sort' });
  const count = h('span', { class: 'result-count', 'aria-live': 'polite' }); const list = h('div', { class: 'app-list' }); const more = h('div', { class: 'more-row' });
  const ratings = new Map();
  q.addEventListener('input', () => { st.q = q.value.trim().toLowerCase(); st.shown = 10; render(); });
  sort.addEventListener('change', () => { st.sort = sort.value; st.shown = 10; render(); });
  const catSeg = seg('cat', [['all', T.all], ...Object.entries(cats)], 'chips-row'); const stageSeg = seg('stage', [['all', T.anyStage], ...Object.entries(STAGES)], 'chips-row');
  function filtered() {
    let l = apps.filter((a) => (st.cat === 'all' || a.categoryId === st.cat) && (st.stage === 'all' || a.stage === st.stage) && (!st.q || [tx(a.name), a.name?.ar, a.name?.en, a.short?.ar, a.short?.en, ...(a.tech || [])].join(' ').toLowerCase().includes(st.q)));
    const by = { order: (a, b) => (a.order || 0) - (b.order || 0), name: (a, b) => (a.name?.en || '').localeCompare(b.name?.en || ''), new: (a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')), rating: (a, b) => (ratings.get(b.id) || 0) - (ratings.get(a.id) || 0) }[st.sort];
    return l.sort(by);
  }
  function render() {
    const l = filtered(); clear(list); clear(more);
    if (!apps.length) list.append(emptyBox({ ar: 'لا توجد تطبيقات بعد', en: 'No apps yet' }, { ar: 'ستظهر التطبيقات هنا عند نشرها.', en: 'Apps will appear here once published.' }, 'i-package'));
    else if (!l.length) list.append(emptyBox(U.noResults, U.noResultsHint, 'i-search'));
    else l.slice(0, st.shown).forEach((a) => { const r = appRow(a, cats); list.append(r); fillRating(r, a).then((v) => { if (v && !ratings.has(a.id)) { ratings.set(a.id, v); } }); });
    if (l.length > st.shown) more.append(h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => { st.shown += 10; render(); } }, bi({ ar: 'عرض المزيد', en: 'Show more' })));
    clear(count).append(bi({ ar: `${l.length} من ${apps.length}`, en: `${l.length} of ${apps.length}` }));
  }
  /* ratings load lazily after the first paint; re-sort once when sorting by rating */
  sort.addEventListener('change', async () => { if (st.sort === 'rating') { await Promise.all(apps.map(async (a) => { try { ratings.set(a.id, summarize(await reviewsOf(a.id)).avg); } catch (e) {} })); render(); } });
  clear(holder).append(h('div', { class: 'toolbar' }, h('div', { class: 'search' }, icon('i-search'), q), sort, count), catSeg, stageSeg, list, more);
  render();
}

/* ---------- details ---------- */
let sheetEl;
function bottomSheet(contentFn) {
  closeSheet();
  const bg = el('div', 'sheet-bg'); const box = el('div', 'sheet'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.append(el('span', 'sheet-grab'), contentFn(closeSheet)); bg.append(box); document.body.append(bg);
  bg.addEventListener('click', (e) => { if (e.target === bg) closeSheet(); });
  requestAnimationFrame(() => bg.classList.add('open')); sheetEl = bg; document.body.classList.add('lock');
  box.querySelector('button, a')?.focus(); return bg;
}
function closeSheet() { if (!sheetEl) return; const s = sheetEl; sheetEl = null; document.body.classList.remove('lock'); s.classList.remove('open'); setTimeout(() => s.remove(), 220); }
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

function lightbox(urls, start) {
  let i = start; const bg = el('div', 'lb'); const img = el('img'); img.alt = '';
  const show = () => { img.src = urls[i]; prev.hidden = next.hidden = urls.length < 2; };
  const close = () => { bg.remove(); document.body.classList.remove('lock'); removeEventListener('keydown', key); };
  const key = (e) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); };
  const go = (d) => { i = (i + d + urls.length) % urls.length; show(); };
  const mk = (cls, ic, label, fn) => { const b = h('button', { class: 'lb-btn ' + cls, type: 'button', onclick: fn }, icon(ic)); bindAttr(b, 'aria-label', label); return b; };
  const prev = mk('lb-prev', 'i-arrow-left', { ar: 'السابق', en: 'Previous' }, () => go(-1)); const next = mk('lb-next', 'i-arrow-right', { ar: 'التالي', en: 'Next' }, () => go(1));
  bg.append(img, mk('lb-close', 'i-x', { ar: 'إغلاق', en: 'Close' }, close), prev, next); bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
  document.body.append(bg); document.body.classList.add('lock'); addEventListener('keydown', key); show();
}

function aboutBlk(a) {
  const body = para(a.description); body.classList.add('clamp');
  const btn = h('button', { class: 'sec-arrow', type: 'button', 'aria-expanded': 'false', onclick: () => { const o = body.classList.toggle('clamp'); btn.setAttribute('aria-expanded', String(!o)); btn.classList.toggle('open', !o); } }, h('span', null, bi({ ar: 'لمحة عن هذا التطبيق', en: 'About this app' })), icon('i-arrow-right', 'flip-rtl'));
  return h('section', { class: 'blk' }, btn, body);
}
const para = (v) => h('div', { class: 'prose-lite' }, ...['ar', 'en'].map((l) => h('div', { class: 'l-' + l, lang: l }, String((v && v[l]) || '').split(/\n{2,}/).filter(Boolean).map((t) => h('p', null, t)))));
const infoRow = (k, v) => v ? h('li', null, h('span', { class: 'k' }, bi(k)), h('span', { class: 'v' }, v)) : null;

export async function project(main) {
  const holder = h('div', null, loadingBox()); main.append(holder);
  const id = document.body.dataset.appId || new URLSearchParams(location.search).get('id');
  let D; try { D = await loadJSON('data/apps.json'); } catch (e) { clear(holder).append(h('div', { class: 'wrap section' }, h('div', { class: 'err-box', role: 'alert' }, bi(U.loadError)))); return; }
  const a = (D.apps || []).find((x) => x.id === id); const cats = D.categories || {};
  clear(holder);
  if (!a) { holder.append(h('section', { class: 'section' }, h('div', { class: 'wrap' }, emptyBox({ ar: 'التطبيق غير موجود', en: 'App not found' }, { ar: 'ربما حُذف أو أُخفي.', en: 'It may have been removed or hidden.' }, 'i-search'), h('p', null, h('a', { class: 'btn btn-primary', href: ROOT + 'projects/' }, bi({ ar: 'كل المشاريع', en: 'All projects' })))))); return; }
  const pageUrl = document.body.dataset.appId ? location.origin + location.pathname : location.origin + location.pathname + '?id=' + encodeURIComponent(a.id);
  if (!document.body.dataset.appId) { const cl = document.querySelector('link[rel=canonical]'); if (cl) cl.href = new URL(ROOT + 'projects/' + a.id + '/', location.href).href; }
  const setTitle = () => { document.title = tx(a.name) + ' | THABIT ALZAMARI'; }; setTitle(); onLang(setTitle);

  /* top app bar: back + dropdown menu (share) */
  const goBack = () => { const same = document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1; if (same) history.back(); else location.href = ROOT + 'projects/'; };
  const backBtn = h('button', { class: 'icon-btn', type: 'button', onclick: goBack }, icon('i-arrow-left', 'flip-rtl')); bindAttr(backBtn, 'aria-label', U.back);
  const dotsBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false' }, icon('i-more-vertical')); bindAttr(dotsBtn, 'aria-label', { ar: 'القائمة', en: 'Menu' });
  async function share() {
    menu.classList.remove('open'); dotsBtn.setAttribute('aria-expanded', 'false');
    if (navigator.share) { try { await navigator.share({ title: tx(a.name), text: tx(a.short || ''), url: pageUrl }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    copyText(pageUrl);
  }
  const shareItem = h('button', { class: 'menu-item', type: 'button', role: 'menuitem', onclick: share }, icon('i-share-2'), bi({ ar: 'مشاركة', en: 'Share' }));
  const menu = h('div', { class: 'bar-menu', role: 'menu' }, shareItem);
  dotsBtn.addEventListener('click', (e) => { e.stopPropagation(); const o = menu.classList.toggle('open'); dotsBtn.setAttribute('aria-expanded', String(o)); });
  document.addEventListener('click', () => { menu.classList.remove('open'); dotsBtn.setAttribute('aria-expanded', 'false'); });
  const bar = h('div', { class: 'app-bar' }, h('div', { class: 'wrap app-bar-in' }, backBtn, h('span', { class: 'app-bar-title' }, bi(a.name)), h('div', { class: 'bar-menu-wrap' }, dotsBtn, menu)));

  /* header */
  const apk = httpsUrl(a.apkUrl || '');
  const statRating = h('div', { class: 'stat' }, h('b', null, icon('i-star', 'star on'), '—'), h('small', null, bi({ ar: 'تقييمات', en: 'reviews' })));
  const statReviews = h('div', { class: 'stat' });
  const stats = h('div', { class: 'stats' }, statRating,
    a.sizeMB ? h('div', { class: 'stat' }, h('b', null, icon('i-download')), h('small', { class: 'ltr' }, a.sizeMB + ' MB')) : null,
    a.minAndroid ? h('div', { class: 'stat' }, h('b', { class: 'ltr' }, a.minAndroid + '+'), h('small', null, 'Android')) : null,
    a.version ? h('div', { class: 'stat' }, h('b', { class: 'ltr' }, a.version), h('small', null, bi({ ar: 'الإصدار', en: 'Version' }))) : null,
    a.stage && STAGES[a.stage] ? h('div', { class: 'stat' }, h('b', null, icon(STAGES[a.stage].icon)), h('small', null, bi(STAGES[a.stage]))) : null);
  const install = apk
    ? h('a', { class: 'btn btn-primary install', href: apk, rel: 'noopener noreferrer', target: '_blank' }, icon('i-download'), bi({ ar: 'تحميل APK', en: 'Download APK' }))
    : h('button', { class: 'btn btn-primary install', type: 'button', disabled: true }, icon('i-download'), bi({ ar: 'التحميل غير متاح بعد', en: 'Download not available yet' }));
  const head = h('header', { class: 'app-head' }, iconBox(a, 'lg'), h('div', { class: 'app-head-main' }, h('h1', null, bi(a.name)),
    h('div', { class: 'dev' }, bi(a.developer || { ar: 'ثابت الذعمري', en: 'Thabit Alzamari' })),
    h('div', { class: 'sub-line' }, bi((cats && cats[a.categoryId]) || a.categoryId || ''), a.stage && STAGES[a.stage] ? [' \u00b7 ', bi(STAGES[a.stage])] : null)));

  /* screenshots */
  const shotUrls = (a.screenshots || []).map((s) => httpsUrl(typeof s === 'string' ? s : s.url)).filter(Boolean);
  const shotsPanel = shotUrls.length ? h('section', { class: 'blk' }, h('h2', null, bi({ ar: 'لقطات الشاشة', en: 'Screenshots' })),
    h('div', { class: 'gallery' }, shotUrls.map((u, i) => { const im = el('img'); im.src = u; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.referrerPolicy = 'no-referrer'; const b = h('button', { class: 'gal-item', type: 'button', onclick: () => lightbox(shotUrls, i) }, im); bindAttr(b, 'aria-label', { ar: 'فتح الصورة بحجم أكبر', en: 'Open larger image' }); return b; }))) : null;

  const feats = a.features && ((a.features.ar || []).length || (a.features.en || []).length) ? h('section', { class: 'blk' }, h('h2', null, bi({ ar: 'المميزات', en: 'Features' })),
    ...['ar', 'en'].map((l) => h('ul', { class: 'checklist l-' + l, lang: l }, (a.features[l] || []).map((f) => h('li', null, icon('i-circle-check'), h('span', null, f)))))) : null;
  const wn = a.whatsNew && (a.whatsNew.ar || a.whatsNew.en) ? h('section', { class: 'blk' }, h('h2', null, bi({ ar: 'ما الجديد', en: "What's new" })), a.version ? h('p', { class: 'muted ltr' }, 'v' + a.version) : null, para(a.whatsNew)) : null;
  const rels = (a.releases || []).filter(Boolean);
  const hist = rels.length ? h('section', { class: 'blk' }, h('h2', null, bi({ ar: 'سجل الإصدارات', en: 'Version history' })), h('ul', { class: 'rel-list' }, rels.map((r) => h('li', null,
    h('div', { class: 'rel-top' }, r.version ? h('b', { class: 'ltr' }, 'v' + r.version) : null, r.date ? h('span', { class: 'muted' }, /^\d{4}-\d{2}-\d{2}$/.test(r.date) ? biDate(r.date) : r.date) : null, httpsUrl(r.apkUrl || '') ? externalLink(httpsUrl(r.apkUrl), icon('i-download'), 'APK') : null),
    r.notes ? h('p', null, bi(r.notes)) : null)))) : null;
  const dateOrNull = (d) => (d ? (/^\d{4}-\d{2}-\d{2}$/.test(d) ? biDate(d) : d) : null);
  const info = h('section', { class: 'blk' }, h('h2', null, bi({ ar: 'معلومات التطبيق', en: 'App info' })), h('ul', { class: 'facts' },
    infoRow({ ar: 'المطوّر', en: 'Developer' }, bi(a.developer || { ar: 'ثابت الذعمري', en: 'Thabit Alzamari' })), infoRow({ ar: 'التصنيف', en: 'Category' }, bi((cats && cats[a.categoryId]) || a.categoryId || '')),
    infoRow({ ar: 'الإصدار', en: 'Version' }, a.version ? h('span', { class: 'ltr' }, a.version) : null), infoRow({ ar: 'الحجم', en: 'Size' }, a.sizeMB ? h('span', { class: 'ltr' }, a.sizeMB + ' MB') : null),
    infoRow({ ar: 'متطلبات Android', en: 'Android requirement' }, a.minAndroid ? h('span', { class: 'ltr' }, 'Android ' + a.minAndroid + '+') : null),
    infoRow({ ar: 'تاريخ الرفع', en: 'Uploaded' }, dateOrNull(a.createdAt)), infoRow({ ar: 'آخر تحديث', en: 'Last updated' }, dateOrNull(a.updatedAt)),
    infoRow({ ar: 'التقنيات', en: 'Tech' }, (a.tech || []).length ? h('span', { class: 'chips' }, a.tech.map((t) => h('span', { class: 'chip tech' }, t))) : null)));
  const links = (a.links || []).filter((l) => l && httpsUrl(l.url)).length ? h('section', { class: 'blk' }, h('h2', null, bi({ ar: 'روابط', en: 'Links' })), h('ul', { class: 'link-list' }, a.links.filter((l) => httpsUrl(l.url)).map((l) => h('li', null, externalLink(httpsUrl(l.url), icon(l.icon || 'i-link-2'), h('span', null, bi(l.label || { ar: l.url, en: l.url })), icon('i-external-link', 'ext')))))) : null;

  const reviewsBlk = h('section', { class: 'blk', id: 'reviews' }); 
  holder.append(bar, h('div', { class: 'wrap app-page' }, head, stats, install, shotsPanel,
    aboutBlk(a), feats, wn, reviewsBlk, hist, info, links));
  reviews(reviewsBlk, a, statRating, statReviews);
}

/* ---------- reviews ---------- */
const errMsg = (e) => (e && /permission_denied|PERMISSION/i.test(String(e.code || e.message)) ? { ar: 'لا تملك صلاحية تنفيذ هذا الإجراء.', en: 'You do not have permission to do that.' } : { ar: 'تعذّر الاتصال. حاول مرة أخرى.', en: 'Connection problem. Please try again.' });
const fmtTs = (ms) => { try { return new Intl.DateTimeFormat(getLang() === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(ms)); } catch (e) { return ''; } };

function reviews(box, a, statRating, statReviews) {
  let list = null, replies = {}, user = null, shown = 8, loadFailed = false;
  const summary = el('div', 'rev-summary'); const body = el('div', 'rev-list'); const composerBox = el('div', 'composer-box'); const moreRow = el('div', 'more-row');
  box.append(h('h2', null, bi({ ar: 'التقييمات والتعليقات', en: 'Ratings & reviews' })), summary, composerBox, body, moreRow);
  clear(summary).append(loadingBox());

  const mine = () => (user && list ? list.find((r) => r.uid === user.uid) : null);
  function paintSummary() {
    clear(summary);
    if (loadFailed) { summary.append(h('div', { class: 'status-line warn' }, icon('i-triangle-alert'), bi({ ar: 'تعذّر تحميل التقييمات الآن. باقي الصفحة يعمل بشكل طبيعي.', en: 'Could not load reviews right now. The rest of the page works normally.' })), h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: load }, bi({ ar: 'إعادة المحاولة', en: 'Retry' }))); return; }
    const s = summarize(list || []);
    clear(statRating).append(h('b', null, icon('i-star', 'star on'), s.count ? fmtAvg(s.avg) : '—'), h('small', null, bi({ ar: `${s.count} تقييم`, en: `${s.count} review${s.count === 1 ? '' : 's'}` })));
    const big = h('div', { class: 'big-rate' }, h('div', { class: 'num' }, s.count ? fmtAvg(s.avg) : '—'), stars(s.avg), h('small', null, bi({ ar: `${s.count} تقييم`, en: `${s.count} rating${s.count === 1 ? '' : 's'}` })));
    const bars = h('div', { class: 'bars' }, [5, 4, 3, 2, 1].map((n) => { const pct = s.count ? Math.round((s.dist[n] / s.count) * 100) : 0; const fill = el('i'); fill.style.width = pct + '%'; return h('div', { class: 'bar-row' }, h('span', { class: 'bar-n' }, String(n)), h('span', { class: 'bar-track' }, fill), h('span', { class: 'bar-c' }, String(s.dist[n]))); }));
    summary.append(big, bars);
  }
  function paintComposer() {
    clear(composerBox); const m = mine();
    const btn = h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => (user ? openComposer() : signInSheet()) }, icon('i-star'), bi(m ? { ar: 'تعديل تقييمي', en: 'Edit my review' } : { ar: 'أضف تقييماً', en: 'Write a review' }));
    composerBox.append(btn);
    if (user) composerBox.append(h('span', { class: 'who' }, h('span', { class: 'muted' }, bi({ ar: 'مسجّل باسم ', en: 'Signed in as ' })), h('b', null, user.displayName || user.email || ''), h('button', { class: 'link-btn', type: 'button', onclick: async () => { await DB.signOutUser(); } }, bi({ ar: 'تسجيل الخروج', en: 'Sign out' }))));
  }
  function signInSheet() {
    bottomSheet((close) => {
      const status = h('div', { class: 'status-line warn', hidden: true, role: 'alert' });
      const go = h('button', { class: 'btn btn-primary g-btn', type: 'button', onclick: async () => {
        go.disabled = true; status.hidden = true;
        try { sessionStorage.setItem('ta-pending-review', a.id); const u = await DB.signInGoogle(); if (u) { sessionStorage.removeItem('ta-pending-review'); close(); } }
        catch (e) { go.disabled = false; clear(status).append(bi(e && e.code === 'auth/popup-closed-by-user' ? { ar: 'أُغلقت نافذة تسجيل الدخول.', en: 'The sign-in window was closed.' } : { ar: 'تعذّر تسجيل الدخول. تأكد من تفعيل Google في Firebase وإضافة النطاق.', en: 'Sign-in failed. Make sure Google sign-in is enabled in Firebase and the domain is authorized.' })); status.hidden = false; }
      } }, icon('i-user'), bi({ ar: 'المتابعة باستخدام Google', en: 'Continue with Google' }));
      return h('div', { class: 'sheet-body' }, h('h3', null, bi({ ar: 'سجّل الدخول للمشاركة', en: 'Sign in to take part' })), h('p', null, bi({ ar: 'يلزم تسجيل الدخول بحساب Google لإضافة تقييم أو تعليق. نعرض اسمك وصورتك العامة فقط مع تقييمك.', en: 'You need to sign in with Google to rate or comment. Only your public name and photo are shown with your review.' })), go, status, h('button', { class: 'link-btn', type: 'button', onclick: close }, bi({ ar: 'ليس الآن', en: 'Not now' })));
    });
  }
  function openComposer() {
    const m = mine(); let rating = m ? m.rating : 0;
    bottomSheet((close) => {
      const starBtns = [1, 2, 3, 4, 5].map((n) => { const b = h('button', { class: 'star-btn', type: 'button', 'aria-label': String(n), onclick: () => { rating = n; paint(); } }, icon('i-star', 'star')); return b; });
      const paint = () => starBtns.forEach((b, i) => { b.classList.toggle('on', i < rating); b.setAttribute('aria-pressed', String(i + 1 === rating)); });
      const ta = h('textarea', { class: 'field plain', maxlength: '1000', rows: '4' }); bindAttr(ta, 'placeholder', { ar: 'اكتب تعليقك (اختياري)', en: 'Write your comment (optional)' }); ta.value = m ? m.text || '' : '';
      const status = h('div', { class: 'status-line err', hidden: true, role: 'alert' });
      const save = h('button', { class: 'btn btn-primary', type: 'button', onclick: async () => {
        if (!rating) { clear(status).append(bi({ ar: 'اختر عدد النجوم أولاً.', en: 'Pick a star rating first.' })); status.hidden = false; return; }
        save.disabled = true; status.hidden = true;
        try { const r = await DB.saveReview(a.id, user.uid, { rating, text: ta.value.trim().slice(0, 1000), name: user.displayName || 'User', photo: httpsUrl(user.photoURL || '') }, m); list = [r, ...(list || []).filter((x) => x.uid !== user.uid)]; reviewCache.set(a.id, Promise.resolve(list)); close(); renderAll(); toast({ ar: 'تم حفظ تقييمك', en: 'Review saved' }); }
        catch (e) { save.disabled = false; clear(status).append(bi(errMsg(e))); status.hidden = false; }
      } }, bi({ ar: 'حفظ', en: 'Save' }));
      const del = m ? h('button', { class: 'btn btn-ghost danger', type: 'button', onclick: async () => {
        if (!confirm(getLang() === 'ar' ? 'حذف تقييمك؟' : 'Delete your review?')) return;
        try { await DB.deleteReview(a.id, user.uid); list = list.filter((x) => x.uid !== user.uid); reviewCache.set(a.id, Promise.resolve(list)); close(); renderAll(); toast({ ar: 'تم حذف تقييمك', en: 'Review deleted' }); } catch (e) { clear(status).append(bi(errMsg(e))); status.hidden = false; }
      } }, icon('i-trash-2'), bi({ ar: 'حذف', en: 'Delete' })) : null;
      paint();
      return h('div', { class: 'sheet-body' }, h('h3', null, bi(m ? { ar: 'تعديل تقييمك', en: 'Edit your review' } : { ar: 'قيّم هذا التطبيق', en: 'Rate this app' })), h('div', { class: 'star-input', role: 'group' }, starBtns), ta, status, h('div', { class: 'row' }, save, del, h('button', { class: 'link-btn', type: 'button', onclick: close }, bi({ ar: 'إلغاء', en: 'Cancel' }))));
    });
  }
  function paintList() {
    clear(body); clear(moreRow);
    if (!list) return;
    if (!list.length) { body.append(h('p', { class: 'muted' }, bi({ ar: 'لا توجد تعليقات بعد. كن أول من يقيّم.', en: 'No reviews yet. Be the first to rate.' }))); return; }
    const sorted = list.slice().sort((x, y) => (user && x.uid === user.uid ? -1 : user && y.uid === user.uid ? 1 : 0));
    sorted.slice(0, shown).forEach((r) => {
      const av = el('span', 'avatar'); const ph = httpsUrl(r.photo || ''); if (ph) { const im = el('img'); im.src = ph; im.alt = ''; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer'; im.addEventListener('error', () => { im.remove(); av.textContent = (r.name || '?').trim().charAt(0).toUpperCase(); }); av.append(im); } else av.textContent = (r.name || '?').trim().charAt(0).toUpperCase();
      const rep = replies[r.uid]; 
      body.append(h('article', { class: 'review' }, av, h('div', { class: 'rev-main' }, h('div', { class: 'rev-top' }, h('b', null, r.name || ''), user && r.uid === user.uid ? h('span', { class: 'chip' }, bi({ ar: 'تقييمك', en: 'You' })) : null), h('div', { class: 'rev-sub' }, stars(Number(r.rating) || 0, 'sm'), h('span', { class: 'muted' }, fmtTs(r.createdAt))), r.text ? h('p', { class: 'rev-text' }, r.text) : null,
        rep && rep.text && rep.status !== 'hidden' ? h('div', { class: 'admin-reply' }, h('b', null, bi({ ar: 'رد المطوّر', en: 'Developer reply' })), h('p', null, bi(typeof rep.text === 'string' ? rep.text : rep.text)), rep.createdAt ? h('small', { class: 'muted' }, fmtTs(rep.createdAt)) : null) : null)));
    });
    if (list.length > shown) moreRow.append(h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => { shown += 8; paintList(); } }, bi({ ar: 'عرض المزيد', en: 'Show more' })));
  }
  const renderAll = () => { paintSummary(); paintComposer(); paintList(); };
  async function load() {
    clear(summary).append(loadingBox()); loadFailed = false;
    try { list = await reviewsOf(a.id); replies = await DB.loadReplies(a.id).catch(() => ({})); } catch (e) { loadFailed = true; list = null; }
    renderAll();
  }
  DB.watchAuth(async (u) => { const had = !!user; user = u; renderAll(); if (u && !had && sessionStorage.getItem('ta-pending-review') === a.id) { sessionStorage.removeItem('ta-pending-review'); closeSheet(); openComposer(); } }).catch(() => {});
  DB.finishRedirect();
  onLang(renderAll);
  load();
}
