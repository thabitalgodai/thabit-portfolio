import { h, icon, bi, ROOT, U, clear, errorBox, emptyBox, bindAttr } from './core.js';
import { pageHero, crumb, section, rv } from './page-parts.js';
import { TOOLS, CATS } from './tools.js';

export function toolCard(t) {
  return h('a', { class: 'card hover', href: ROOT + 'tools/tool/?id=' + t.id }, h('div', { class: 'card-top' }, h('span', { class: 'tile soft' }, icon(t.icon)), h('span', { class: 'chip' }, bi(CATS[t.cat]))), h('h3', null, bi(t.title)), h('p', null, bi(t.desc)), h('div', { class: 'card-foot' }, h('span', null, bi(U.open)), icon('i-arrow-right', 'flip-rtl')));
}
/* ================= TOOLS ================= */
export async function tools(main) {
  main.append(pageHero({ ar: 'أدوات المطوّر', en: 'Developer tools' }, { ar: `${TOOLS.length} أداة حقيقية تعمل داخل المتصفح. لا تُرسل مدخلاتك لأي خادم ولا تُخزَّن.`, en: `${TOOLS.length} real tools that run in your browser. Your input is never sent to a server or stored.` }, crumb('tools/', { ar: 'الأدوات', en: 'Tools' })));
  const st = { q: '', cat: 'all' }; const q = h('input', { class: 'field', type: 'search', autocomplete: 'off' }); bindAttr(q, 'placeholder', { ar: 'ابحث عن أداة…', en: 'Find a tool…' }); bindAttr(q, 'aria-label', { ar: 'بحث', en: 'Search' }); const grid = h('div', { class: 'grid c3' }); const count = h('span', { class: 'result-count', 'aria-live': 'polite' });
  const opts = [['all', { ar: 'الكل', en: 'All' }], ...Object.entries(CATS)]; const box = h('div', { class: 'seg', role: 'group' }); const btns = opts.map(([v, lab]) => h('button', { type: 'button', 'aria-pressed': String(v === 'all'), onclick: () => { st.cat = v; btns.forEach((b, i) => b.setAttribute('aria-pressed', String(opts[i][0] === v))); render(); } }, bi(lab))); box.append(...btns);
  q.addEventListener('input', () => { st.q = q.value.trim().toLowerCase(); render(); });
  function render() { const l = TOOLS.filter((t) => (st.cat === 'all' || t.cat === st.cat) && (!st.q || [t.title.ar, t.title.en, t.desc.ar, t.desc.en, t.id].join(' ').toLowerCase().includes(st.q))); clear(grid); if (!l.length) grid.append(emptyBox(U.noResults, U.noResultsHint, 'i-search')); else l.forEach((t) => grid.append(toolCard(t))); clear(count).append(bi({ ar: `${l.length} أداة`, en: `${l.length} tool(s)` })); }
  main.append(section('', h('div', { class: 'toolbar' }, h('div', { class: 'search' }, icon('i-search'), q), count), h('div', { class: 'toolbar' }, box), grid)); render();
}
export async function tool(main) {
  const id = new URLSearchParams(location.search).get('id'); const t = TOOLS.find((x) => x.id === id);
  if (!t) { main.append(section('', emptyBox({ ar: 'الأداة غير موجودة', en: 'Tool not found' }, null, 'i-search'), h('a', { class: 'btn btn-primary', href: ROOT + 'tools/' }, bi({ ar: 'كل الأدوات', en: 'All tools' })))); return; }
  document.title = t.title.en + ' | THABIT ALZAMARI'; const others = TOOLS.filter((x) => x.id !== t.id && x.cat === t.cat).slice(0, 3);
  let ui; try { ui = t.build(); } catch (e) { console.error(e); ui = errorBox(); }
  main.append(pageHero(t.title, t.desc, crumb('tools/', { ar: 'الأدوات', en: 'Tools' }).concat(['/', h('span', null, bi(t.title))])), section('', h('div', { class: 'panel' }, ui), h('p', null, h('a', { class: 'btn btn-ghost', href: ROOT + 'tools/' }, icon('i-arrow-left', 'flip-rtl'), bi({ ar: 'كل الأدوات', en: 'All tools' }))), others.length ? h('div', null, h('h2', { class: 'sec-title' }, bi({ ar: 'أدوات أخرى', en: 'More tools' })), h('br'), h('div', { class: 'grid c3' }, others.map(toolCard))) : null));
}
