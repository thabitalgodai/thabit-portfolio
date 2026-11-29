import { h, icon, bi, ROOT, getLang, setLang, getThemePref, setTheme, onLang, loadJSON, externalLink, bindAttr } from './core.js';

export const NAV = [
  { id: 'home', path: '', label: { ar: 'الرئيسية', en: 'Home' }, icon: 'i-rocket' },
  { id: 'about', path: 'about/', label: { ar: 'من أنا', en: 'About' }, icon: 'i-user' },
  { id: 'projects', path: 'projects/', label: { ar: 'المشاريع', en: 'Projects' }, icon: 'i-layers' },
  { id: 'skills', path: 'skills/', label: { ar: 'المهارات', en: 'Skills' }, icon: 'i-cpu' },
  { id: 'blog', path: 'blog/', label: { ar: 'المدونة', en: 'Blog' }, icon: 'i-book-open' },
  { id: 'tools', path: 'tools/', label: { ar: 'الأدوات', en: 'Tools' }, icon: 'i-wrench' },
  { id: 'resume', path: 'resume/', label: { ar: 'السيرة الذاتية', en: 'Resume' }, icon: 'i-file-text' },
  { id: 'contact', path: 'contact/', label: { ar: 'التواصل', en: 'Contact' }, icon: 'i-mail' },
];
export const MORE = [
  { id: 'snippets', path: 'snippets/', label: { ar: 'مقتطفات برمجية', en: 'Code Snippets' }, icon: 'i-braces' },
  { id: 'resources', path: 'resources/', label: { ar: 'الموارد', en: 'Resources' }, icon: 'i-bookmark' },
  { id: 'changelog', path: 'changelog/', label: { ar: 'سجل التحديثات', en: 'Changelog' }, icon: 'i-history' },
  { id: 'faq', path: 'faq/', label: { ar: 'الأسئلة الشائعة', en: 'FAQ' }, icon: 'i-circle-help' },
];
const parentOf = { project: 'projects', article: 'blog', tool: 'tools' };

export function logoMark() {
  const NS = 'http://www.w3.org/2000/svg'; const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('class', 'brand-mark'); s.setAttribute('aria-hidden', 'true');
  const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const defs = mk('defs', {}); const g = mk('linearGradient', { id: 'lg' + Math.random().toString(36).slice(2, 7), x1: '0', y1: '0', x2: '1', y2: '1' });
  g.append(mk('stop', { offset: '0', 'stop-color': '#2f6bff' }), mk('stop', { offset: '.6', 'stop-color': '#6f4bff' }), mk('stop', { offset: '1', 'stop-color': '#a53bed' })); defs.append(g);
  s.append(defs, mk('rect', { width: '48', height: '48', rx: '13', fill: `url(#${g.id})` }));
  s.append(mk('path', { d: 'M11 14h16M19 14v21', stroke: '#fff', 'stroke-width': '4.2', 'stroke-linecap': 'round', fill: 'none' }));
  s.append(mk('path', { d: 'M26 35l6.2-21 6.2 21M28.2 28.5h8', stroke: '#fff', 'stroke-width': '4.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none', opacity: '.95' }));
  return s;
}

export async function buildLayout(pageId) {
  const site = await loadJSON('data/site.json');
  const active = parentOf[pageId] || pageId;
  const link = (n, cls) => h('a', { href: ROOT + n.path, class: cls, 'aria-current': n.id === active ? 'page' : null }, cls ? icon(n.icon) : null, bi(n.label));

  /* ---- header ---- */
  const moreBtn = h('button', { type: 'button', 'aria-expanded': 'false', 'aria-haspopup': 'true' }, bi({ ar: 'المزيد', en: 'More' }), icon('i-chevron-down'));
  const pop = h('ul', { class: 'menu-pop' }, MORE.map((n) => h('li', null, link(n))));
  moreBtn.addEventListener('click', (e) => { e.stopPropagation(); const o = pop.classList.toggle('open'); moreBtn.setAttribute('aria-expanded', o); });
  document.addEventListener('click', () => { pop.classList.remove('open'); moreBtn.setAttribute('aria-expanded', 'false'); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { pop.classList.remove('open'); closeDrawer(); } });
  const moreActive = MORE.some((n) => n.id === active); if (moreActive) moreBtn.setAttribute('aria-current', 'page');

  const langBtn = h('button', { class: 'pill-btn', type: 'button', 'aria-label': 'Language', onclick: () => setLang(getLang() === 'ar' ? 'en' : 'ar') }, icon('i-languages'),
    h('span', { class: 'l-ar', text: 'EN' }), h('span', { class: 'l-en', lang: 'ar', text: 'عربي' }));
  bindAttr(langBtn, 'aria-label', { ar: 'تغيير اللغة إلى الإنجليزية', en: 'Switch language to Arabic' });
  bindAttr(langBtn, 'title', { ar: 'English', en: 'العربية' });

  const THEMES = ['light', 'dark', 'auto'];
  const themeIcon = h('span', { class: 'ti' });
  const paintTheme = () => { const p = getThemePref(); themeIcon.replaceChildren(icon(p === 'dark' ? 'i-moon' : p === 'auto' ? 'i-laptop' : 'i-sun')); const lab = { light: { ar: 'المظهر: فاتح', en: 'Theme: light' }, dark: { ar: 'المظهر: داكن', en: 'Theme: dark' }, auto: { ar: 'المظهر: حسب الجهاز', en: 'Theme: system' } }[p]; themeBtn.setAttribute('aria-label', lab[getLang()]); themeBtn.setAttribute('title', lab[getLang()]); };
  const themeBtn = h('button', { class: 'icon-btn', type: 'button', onclick: () => { setTheme(THEMES[(THEMES.indexOf(getThemePref()) + 1) % 3]); paintTheme(); } }, themeIcon);
  paintTheme(); onLang(paintTheme);

  const drawer = h('div', { class: 'drawer', role: 'dialog', 'aria-modal': 'true' });
  const menuBtn = h('button', { class: 'icon-btn menu-btn', type: 'button', 'aria-expanded': 'false', onclick: () => openDrawer() }, icon('i-menu'));
  bindAttr(menuBtn, 'aria-label', { ar: 'فتح القائمة', en: 'Open menu' });
  function openDrawer() { drawer.classList.add('open'); menuBtn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; drawer.querySelector('a,button')?.focus(); }
  function closeDrawer() { drawer.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
  const closeBtn = h('button', { class: 'icon-btn', type: 'button', onclick: closeDrawer }, icon('i-x')); bindAttr(closeBtn, 'aria-label', { ar: 'إغلاق القائمة', en: 'Close menu' });
  drawer.append(h('div', { class: 'drawer-bg', onclick: closeDrawer }), h('nav', { class: 'drawer-panel', 'aria-label': 'Mobile' },
    h('div', { class: 'drawer-top' }, h('span', { class: 'brand-name' }, site.brand), closeBtn),
    h('div', { class: 'user-slot', hidden: true }),
    [...NAV, ...MORE].map((n) => link(n, 'd-link'))));

  const header = h('header', { class: 'site-header' }, h('div', { class: 'wrap nav' },
    h('a', { class: 'brand', href: ROOT }, logoMark(), h('span', { class: 'brand-name' }, site.brand)),
    h('ul', { class: 'nav-links' }, NAV.map((n) => h('li', null, link(n))), h('li', { class: 'nav-more' }, moreBtn, pop)),
    h('div', { class: 'nav-tools' }, h('div', { class: 'user-avatar-slot', hidden: true }), langBtn, themeBtn, menuBtn)));

  /* ---- footer ---- */
  const email = site.contact.email;
  const socials = h('ul', { class: 'social social-row' }, site.links.map((l) => h('li', { 'data-p': l.id }, externalLink(l.url, icon(l.icon), h('span', { class: 'soc-label' }, bi(l.label))))));
  socials.append(h('li', { 'data-p': 'email' }, h('a', { href: 'mailto:' + email }, icon('i-mail'), h('span', { class: 'soc-label' }, bi({ ar: 'البريد', en: 'Email' })))));
  const footer = h('footer', { class: 'site-footer' }, h('div', { class: 'wrap' },
    h('div', { class: 'foot-grid' },
      h('div', null, h('a', { class: 'brand', href: ROOT }, logoMark(), h('span', { class: 'brand-name' }, site.brand)),
        h('p', { class: 'foot-about' }, bi(site.tagline)), socials),
      h('div', null, h('h2', null, bi({ ar: 'الموقع', en: 'Site' })), h('ul', null, NAV.map((n) => h('li', null, link(n))))),
      h('div', null, h('h2', null, bi({ ar: 'المزيد', en: 'More' })), h('ul', null, MORE.map((n) => h('li', null, link(n))),
        h('li', null, h('a', { href: 'mailto:' + email, class: 'ltr' }, email))))),
    h('div', { class: 'foot-bottom' }, h('span', null, '© 2026 ', site.brand), h('span', null, bi({ ar: 'موقع ثابت بلا تتبع. أدواته تعمل داخل متصفحك.', en: 'Static site, no tracking. Tools run in your browser.' })))));

  const toTop = h('button', { class: 'icon-btn to-top', type: 'button', onclick: () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }, icon('i-arrow-up'));
  bindAttr(toTop, 'aria-label', { ar: 'العودة للأعلى', en: 'Back to top' });
  addEventListener('scroll', () => toTop.classList.toggle('show', scrollY > 700), { passive: true });

  /* install-as-app button (shown only when the browser allows installation) */
  const mkInstall = (cls) => { const b = h('button', { class: cls, type: 'button', hidden: true, onclick: async () => { const ev = window.__pwaPrompt; if (!ev) return; ev.prompt(); try { await ev.userChoice; } catch (e) {} window.__pwaPrompt = null; syncInstall(); } }, icon('i-download'), bi({ ar: 'تثبيت كتطبيق', en: 'Install as app' })); return b; };
  const installBtns = [mkInstall('btn btn-ghost install-btn'), mkInstall('d-link install-btn')];
  const syncInstall = () => installBtns.forEach((b) => { b.hidden = !window.__pwaPrompt; });
  addEventListener('pwa-ready', syncInstall); syncInstall();
  drawer.querySelector('.drawer-panel').append(installBtns[1]);
  footer.querySelector('.foot-bottom').append(installBtns[0]);

  const skip = h('a', { class: 'skip', href: '#main' }, bi({ ar: 'تخطي إلى المحتوى', en: 'Skip to content' }));
  document.body.prepend(skip, header, drawer);
  document.body.append(footer, toTop);
  return site;
}

export function reveal(root = document) {
  const els = root.querySelectorAll('.rv:not(.in)');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  els.forEach((e) => io.observe(e));
}
