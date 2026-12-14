import { h, icon, bi, ROOT, U, biDate } from './core.js';

export const rv = (el) => { el.classList.add('rv'); return el; };
export const secHead = (eyebrow, title, sub, action) => h('div', { class: 'sec-head' }, h('div', null, h('span', { class: 'eyebrow' }, eyebrow), h('h2', { class: 'sec-title' }, bi(title)), sub ? h('p', { class: 'sec-sub' }, bi(sub)) : null), action || null);
export const allLink = (path, label = U.viewAll) => h('a', { class: 'btn btn-ghost btn-sm', href: ROOT + path }, bi(label), icon('i-arrow-right', 'flip-rtl'));
export const pageHero = (title, sub, crumbs) => h('section', { class: 'page-hero' }, h('div', { class: 'wrap' }, crumbs ? h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, crumbs) : null, h('h1', null, bi(title)), sub ? h('p', null, bi(sub)) : null));
export const crumb = (path, label) => [h('a', { href: ROOT }, bi({ ar: 'الرئيسية', en: 'Home' })), '/', path ? [h('a', { href: ROOT + path }, bi(label))] : null];
export const wrap = (...k) => h('div', { class: 'wrap' }, ...k);
export const section = (cls, ...k) => h('section', { class: 'section ' + cls }, wrap(...k));

export function articleCard(a, A) {
  return h('a', { class: 'card hover', href: ROOT + 'blog/article/?id=' + encodeURIComponent(a.id) },
    h('div', { class: 'card-top' }, h('span', { class: 'chip' }, bi(A.categories[a.category] || a.category)), a.sample ? h('span', { class: 'sample-tag' }, bi({ ar: 'نموذج', en: 'Sample' })) : null),
    h('h3', null, bi(a.title)), h('p', null, bi(a.excerpt)),
    h('div', { class: 'meta' }, h('span', null, icon('i-calendar'), biDate(a.published))),
    h('div', { class: 'card-foot' }, h('span', null, bi(U.readMore)), icon('i-arrow-right', 'flip-rtl')));
}
export function skillCard(s) {
  return h('div', { class: 'card skill-card' }, h('span', { class: 'tile soft' }, icon(s.icon)), h('h3', { class: 'ltr' }, s.name), h('p', null, bi(s.desc)));
}
export function contactCards(site, withEmail = true) {
  const mail = { icon: 'i-mail', label: { ar: 'البريد الإلكتروني', en: 'Email' }, url: 'mailto:' + site.contact.email, text: site.contact.email, id: 'email' };
  const items = [...(withEmail ? [mail] : []), ...site.links.map((l) => ({ ...l, text: l.url.replace(/^https?:\/\/(www\.)?/, '') }))];
  return h('div', { class: 'grid c3' }, items.map((l) => rv(h('a', { class: 'contact-card', 'data-p': l.id, href: l.url, ...(l.id === 'email' ? {} : { target: '_blank', rel: 'noopener noreferrer' }) }, h('span', { class: 'tile' }, icon(l.icon)), h('span', null, h('b', null, bi(l.label)), h('small', null, l.text))))));
}
export function ctaBand(site) {
  return h('div', { class: 'cta-band rv' }, h('h2', null, bi({ ar: 'لنتحدث عن فكرتك أو مشروعك', en: "Let's talk about your idea or project" })), h('p', null, bi({ ar: 'راسلني عبر البريد أو أي من وسائل التواصل، وسأردّ عليك.', en: 'Email me or use any of the channels, and I will get back to you.' })),
    h('div', { class: 'cta-row' }, h('a', { class: 'btn btn-primary', href: 'mailto:' + site.contact.email }, icon('i-mail'), bi({ ar: 'أرسل بريداً', en: 'Send an email' })), h('a', { class: 'btn btn-ghost', href: ROOT + 'contact/' }, bi({ ar: 'كل وسائل التواصل', en: 'All contact options' }), icon('i-arrow-right', 'flip-rtl'))));
}
