import { h, icon, bi, ROOT, externalLink, bindAttr } from './core.js';

function socialRow(site) {
  const ul = h('ul', { class: 'social' }, site.links.map((l) => { const a = externalLink(l.url, icon(l.icon)); bindAttr(a, 'aria-label', l.label); bindAttr(a, 'title', l.label); return h('li', { 'data-p': l.id }, a); }));
  const m = h('a', { href: 'mailto:' + site.contact.email }, icon('i-mail')); bindAttr(m, 'aria-label', { ar: 'البريد الإلكتروني', en: 'Email' }); ul.append(h('li', { 'data-p': 'email' }, m)); return ul;
}
const tk = (c, t) => h('span', { class: c }, t);

/* Same hero for the initial HTML and the live site. */
export function homeHero(site, { social = true } = {}) {
  const term = h('div', { class: 'term' }, h('div', { class: 'term-bar' }, h('i'), h('i'), h('i'), h('span', null, 'Thabit.kt')),
    h('pre', null, h('code', null,
      tk('tk-k', 'object '), tk('tk-t', 'Thabit'), tk('tk-p', ' {\n'),
      '  ', tk('tk-k', 'val '), 'role ', tk('tk-p', '= '), tk('tk-s', '"Android Developer"'), '\n',
      '  ', tk('tk-k', 'val '), 'location ', tk('tk-p', '= '), tk('tk-s', '"Yemen"'), '\n',
      '  ', tk('tk-k', 'val '), 'skills ', tk('tk-p', '= '), tk('tk-f', 'listOf'), tk('tk-p', '(\n'),
      '    ', ...['Java', 'Python', 'JavaScript', 'HTML', 'CSS', 'XML'].flatMap((s, i, a) => [tk('tk-s', `"${s}"`), i < a.length - 1 ? tk('tk-p', ',') : '', (i % 3 === 2 && i < a.length - 1) ? '\n    ' : (i < a.length - 1 ? ' ' : '')]), '\n',
      '  ', tk('tk-p', ')\n'), '  ', tk('tk-c', '// building, learning, shipping'), '\n', tk('tk-p', '}'), '\n', h('span', { class: 'caret' }))));
  return h('section', { class: 'hero' }, h('div', { class: 'hero-grid' }), h('div', { class: 'wrap hero-in' },
    h('div', null,
      h('span', { class: 'badge' }, h('span', { class: 'dot' }), bi({ ar: 'مطوّر برمجيات من اليمن', en: 'Software developer from Yemen' })),
      h('h1', null, h('span', { class: 'l-ar grad-text', lang: 'ar' }, site.name.ar), h('span', { class: 'l-en grad-text', lang: 'en' }, site.name.en)),
      h('div', { class: 'role' }, h('span', { class: 'sep' }), h('span', { class: 'ltr' }, 'Android Developer'), h('span', { class: 'l-ar', lang: 'ar' }, ' — مطوّر تطبيقات Android')),
      h('p', { class: 'lead' }, bi(site.tagline)),
      h('div', { class: 'cta-row' }, h('a', { class: 'btn btn-primary', href: ROOT + 'projects/' }, icon('i-layers'), bi({ ar: 'شاهد المشاريع', en: 'View projects' })), h('a', { class: 'btn btn-ghost', href: ROOT + 'contact/' }, icon('i-mail'), bi({ ar: 'تواصل معي', en: 'Get in touch' }))),
      social ? socialRow(site) : h('ul', { class: 'social first-social-space', 'aria-hidden': 'true' })),
    h('div', { class: 'hero-art' }, term, h('span', { class: 'float-chip c1' }, icon('b-android'), 'Android'), h('span', { class: 'float-chip c2' }, icon('i-code-xml'), 'Java · XML'))));

}
