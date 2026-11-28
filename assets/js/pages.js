import { h, icon, bi, tx, ROOT, U, clear, loadJSON, loadText, loadingBox, errorBox, emptyBox, externalLink, biDate, onLang, getLang, copyText, bindAttr, fmtDate } from './core.js';
import { renderMarkdown, codeBlock, highlight } from './md.js';
import { TOOLS, CATS } from './tools.js';

const rv = (el) => { el.classList.add('rv'); return el; };
const secHead = (eyebrow, title, sub, action) => h('div', { class: 'sec-head' }, h('div', null, h('span', { class: 'eyebrow' }, eyebrow), h('h2', { class: 'sec-title' }, bi(title)), sub ? h('p', { class: 'sec-sub' }, bi(sub)) : null), action || null);
const allLink = (path, label = U.viewAll) => h('a', { class: 'btn btn-ghost btn-sm', href: ROOT + path }, bi(label), icon('i-arrow-right', 'flip-rtl'));
export const pageHero = (title, sub, crumbs) => h('section', { class: 'page-hero' }, h('div', { class: 'wrap' }, crumbs ? h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, crumbs) : null, h('h1', null, bi(title)), sub ? h('p', null, bi(sub)) : null));
const crumb = (path, label) => [h('a', { href: ROOT }, bi({ ar: 'الرئيسية', en: 'Home' })), '/', path ? [h('a', { href: ROOT + path }, bi(label))] : null];
const wrap = (...k) => h('div', { class: 'wrap' }, ...k);
const section = (cls, ...k) => h('section', { class: 'section ' + cls }, wrap(...k));

/* ---- project card ---- */
function statusChip(P, key) { const s = P.statuses[key]; return h('span', { class: 'status ' + key }, icon(s.icon), bi(s)); }
function projectCard(p, P) {
  return h('a', { class: 'card hover', href: ROOT + 'projects/project/?id=' + encodeURIComponent(p.id) },
    h('div', { class: 'card-top' }, h('span', { class: 'tile' }, icon(p.icon)), statusChip(P, p.status)),
    h('h3', null, bi(p.name)), h('p', null, bi(p.short)),
    h('div', { class: 'chips' }, p.tech.map((t) => h('span', { class: 'chip tech' }, t))),
    h('div', { class: 'card-foot' }, h('span', null, bi(U.details)), icon('i-arrow-right', 'flip-rtl')));
}
function articleCard(a, A) {
  return h('a', { class: 'card hover', href: ROOT + 'blog/article/?id=' + encodeURIComponent(a.id) },
    h('div', { class: 'card-top' }, h('span', { class: 'chip' }, bi(A.categories[a.category] || a.category)), a.sample ? h('span', { class: 'sample-tag' }, bi({ ar: 'نموذج', en: 'Sample' })) : null),
    h('h3', null, bi(a.title)), h('p', null, bi(a.excerpt)),
    h('div', { class: 'meta' }, h('span', null, icon('i-calendar'), biDate(a.published))),
    h('div', { class: 'card-foot' }, h('span', null, bi(U.readMore)), icon('i-arrow-right', 'flip-rtl')));
}
function toolCard(t) {
  return h('a', { class: 'card hover', href: ROOT + 'tools/tool/?id=' + t.id }, h('div', { class: 'card-top' }, h('span', { class: 'tile soft' }, icon(t.icon)), h('span', { class: 'chip' }, bi(CATS[t.cat]))), h('h3', null, bi(t.title)), h('p', null, bi(t.desc)), h('div', { class: 'card-foot' }, h('span', null, bi(U.open)), icon('i-arrow-right', 'flip-rtl')));
}
function skillCard(s) {
  return h('div', { class: 'card skill-card' }, h('span', { class: 'tile soft' }, icon(s.icon)), h('h3', { class: 'ltr' }, s.name), h('p', null, bi(s.desc)));
}
function contactCards(site, withEmail = true) {
  const mail = { icon: 'i-mail', label: { ar: 'البريد الإلكتروني', en: 'Email' }, url: 'mailto:' + site.contact.email, text: site.contact.email, id: 'email' };
  const items = [...(withEmail ? [mail] : []), ...site.links.map((l) => ({ ...l, text: l.url.replace(/^https?:\/\/(www\.)?/, '') }))];
  return h('div', { class: 'grid c3' }, items.map((l) => rv(h('a', { class: 'contact-card', href: l.url, ...(l.id === 'email' ? {} : { target: '_blank', rel: 'noopener noreferrer' }) }, h('span', { class: 'tile' }, icon(l.icon)), h('span', null, h('b', null, bi(l.label)), h('small', null, l.text))))));
}
function ctaBand(site) {
  return h('div', { class: 'cta-band rv' }, h('h2', null, bi({ ar: 'لنتحدث عن فكرتك أو مشروعك', en: "Let's talk about your idea or project" })), h('p', null, bi({ ar: 'راسلني عبر البريد أو أي من وسائل التواصل، وسأردّ عليك.', en: 'Email me or use any of the channels, and I will get back to you.' })),
    h('div', { class: 'cta-row' }, h('a', { class: 'btn btn-primary', href: 'mailto:' + site.contact.email }, icon('i-mail'), bi({ ar: 'أرسل بريداً', en: 'Send an email' })), h('a', { class: 'btn btn-ghost', href: ROOT + 'contact/' }, bi({ ar: 'كل وسائل التواصل', en: 'All contact options' }), icon('i-arrow-right', 'flip-rtl'))));
}
function socialRow(site) {
  const ul = h('ul', { class: 'social' }, site.links.map((l) => { const a = externalLink(l.url, icon(l.icon)); bindAttr(a, 'aria-label', l.label); bindAttr(a, 'title', l.label); return h('li', null, a); }));
  const m = h('a', { href: 'mailto:' + site.contact.email }, icon('i-mail')); bindAttr(m, 'aria-label', { ar: 'البريد الإلكتروني', en: 'Email' }); ul.append(h('li', null, m)); return ul;
}
const tk = (c, t) => h('span', { class: c }, t);

/* ================= HOME ================= */
export async function home(main, site) {
  const [P, A, S] = await Promise.all([loadJSON('data/projects.json'), loadJSON('data/articles.json'), loadJSON('data/skills.json')]);
  const term = h('div', { class: 'term' }, h('div', { class: 'term-bar' }, h('i'), h('i'), h('i'), h('span', null, 'Thabit.kt')),
    h('pre', null, h('code', null,
      tk('tk-k', 'object '), tk('tk-t', 'Thabit'), tk('tk-p', ' {\n'),
      '  ', tk('tk-k', 'val '), 'role ', tk('tk-p', '= '), tk('tk-s', '"Android Developer"'), '\n',
      '  ', tk('tk-k', 'val '), 'location ', tk('tk-p', '= '), tk('tk-s', '"Yemen"'), '\n',
      '  ', tk('tk-k', 'val '), 'skills ', tk('tk-p', '= '), tk('tk-f', 'listOf'), tk('tk-p', '(\n'),
      '    ', ...['Java', 'Python', 'JavaScript', 'HTML', 'CSS', 'XML'].flatMap((s, i, a) => [tk('tk-s', `"${s}"`), i < a.length - 1 ? tk('tk-p', ',') : '', (i % 3 === 2 && i < a.length - 1) ? '\n    ' : (i < a.length - 1 ? ' ' : '')]), '\n',
      '  ', tk('tk-p', ')\n'), '  ', tk('tk-c', '// building, learning, shipping'), '\n', tk('tk-p', '}'), '\n', h('span', { class: 'caret' }))));
  const hero = h('section', { class: 'hero' }, h('div', { class: 'hero-grid' }), h('div', { class: 'wrap hero-in' },
    h('div', null,
      h('span', { class: 'badge' }, h('span', { class: 'dot' }), bi({ ar: 'مطوّر برمجيات من اليمن', en: 'Software developer from Yemen' })),
      h('h1', null, h('span', { class: 'l-ar grad-text', lang: 'ar' }, site.name.ar), h('span', { class: 'l-en grad-text', lang: 'en' }, site.name.en)),
      h('div', { class: 'role' }, h('span', { class: 'sep' }), h('span', { class: 'ltr' }, 'Android Developer'), h('span', { class: 'l-ar', lang: 'ar' }, ' — مطوّر تطبيقات Android')),
      h('p', { class: 'lead' }, bi(site.tagline)),
      h('div', { class: 'cta-row' }, h('a', { class: 'btn btn-primary', href: ROOT + 'projects/' }, icon('i-layers'), bi({ ar: 'شاهد المشاريع', en: 'View projects' })), h('a', { class: 'btn btn-ghost', href: ROOT + 'contact/' }, icon('i-mail'), bi({ ar: 'تواصل معي', en: 'Get in touch' }))),
      socialRow(site)),
    h('div', { class: 'hero-art' }, term, h('span', { class: 'float-chip c1' }, icon('b-android'), 'Android'), h('span', { class: 'float-chip c2' }, icon('i-code-xml'), 'Java · XML'))));

  const featured = P.projects.filter((p) => p.featured).sort((a, b) => a.order - b.order).slice(0, 3);
  const about = section('', h('div', { class: 'split' },
    rv(h('div', { class: 'prose' }, h('span', { class: 'eyebrow' }, '01 / about'), h('h2', { class: 'sec-title' }, bi({ ar: 'من أنا', en: 'About me' })),
      h('p', null, bi({ ar: 'أنا ثابت الذعمري، مطوّر برمجيات من اليمن أهتم بتطوير تطبيقات Android والبرمجة والأدوات التقنية. درست تقنية المعلومات في جامعة تعز وتخرجت عام 2023.', en: 'I am Thabit Alzamari, a software developer from Yemen interested in Android apps, programming and technical tools. I studied Information Technology at Taiz University and graduated in 2023.' })),
      h('p', null, bi({ ar: 'أبني مشاريعي بلغات Java وPython وJavaScript، وأصمم الواجهات بـ XML وHTML وCSS.', en: 'I build my projects with Java, Python and JavaScript, and design interfaces with XML, HTML and CSS.' })),
      h('a', { class: 'btn btn-ghost', href: ROOT + 'about/' }, bi({ ar: 'المزيد عني', en: 'More about me' }), icon('i-arrow-right', 'flip-rtl')))),
    rv(h('div', { class: 'panel' }, h('ul', { class: 'facts' },
      [[{ ar: 'المجال', en: 'Field' }, { ar: 'البرمجة وتطوير التطبيقات', en: 'Programming & app development' }, 'i-code-xml'], [{ ar: 'الموقع', en: 'Location' }, site.location, 'i-map-pin'], [{ ar: 'التعليم', en: 'Education' }, { ar: 'جامعة تعز، تقنية المعلومات (2023)', en: 'Taiz University, IT (2023)' }, 'i-graduation-cap'], [{ ar: 'اللغات', en: 'Languages' }, { ar: 'العربية، الإنجليزية (متوسط)', en: 'Arabic, English (intermediate)' }, 'i-languages']]
        .map(([k, v, ic]) => h('li', null, icon(ic), h('span', { class: 'k' }, bi(k)), h('span', { class: 'v' }, bi(v)))))))));
  const projects = section('alt', secHead('02 / projects', { ar: 'أبرز المشاريع', en: 'Featured projects' }, { ar: 'مشاريع أعمل عليها، وكل بطاقة تفتح صفحة تفاصيل.', en: 'Projects I work on. Each card opens a details page.' }, allLink('projects/')), h('div', { class: 'grid c3' }, featured.map((p) => rv(projectCard(p, P)))));
  const skills = section('', secHead('03 / skills', { ar: 'المهارات التقنية', en: 'Technical skills' }, null, allLink('skills/')), h('div', { class: 'grid c3' }, S.skills.slice(0, 6).map((s) => rv(skillCard(s)))));
  const arts = A.articles.slice().sort((a, b) => b.published.localeCompare(a.published)).slice(0, 3);
  const articles = section('alt', secHead('04 / blog', { ar: 'أحدث المقالات', en: 'Latest articles' }, null, allLink('blog/')), arts.length ? h('div', { class: 'grid c3' }, arts.map((a) => rv(articleCard(a, A)))) : emptyBox({ ar: 'لا توجد مقالات بعد', en: 'No articles yet' }, { ar: 'ستظهر المقالات هنا عند نشرها.', en: 'Articles will appear here once published.' }, 'i-book-open'));
  const tools = section('', secHead('05 / tools', { ar: 'أدوات المطوّر', en: 'Developer tools' }, { ar: `${TOOLS.length} أداة تعمل داخل متصفحك دون إرسال بياناتك لأي خادم.`, en: `${TOOLS.length} tools that run in your browser without sending your data to any server.` }, allLink('tools/')), h('div', { class: 'grid c3' }, ['json-formatter', 'password-generator', 'hash', 'qr', 'color', 'playground'].map((id) => rv(toolCard(TOOLS.find((t) => t.id === id))))));
  const cta = section('', ctaBand(site));
  main.append(hero, about, projects, skills, articles, tools, cta);
}

/* ================= ABOUT ================= */
export async function about(main, site) {
  const R = await loadJSON('data/resume.json');
  main.append(pageHero({ ar: 'من أنا', en: 'About me' }, { ar: 'مطوّر Android من اليمن.', en: 'An Android developer from Yemen.' }, crumb('about/', { ar: 'من أنا', en: 'About' })),
    section('', h('div', { class: 'split' },
      h('div', { class: 'prose' },
        h('p', null, bi({ ar: `أنا ${R.fullName.ar}، مطوّر برمجيات من اليمن. مجالي هو البرمجة وتطوير التطبيقات، وأركّز على تطبيقات Android والأدوات التقنية.`, en: `I am ${R.fullName.en}, a software developer from Yemen. My field is programming and application development, with a focus on Android apps and technical tools.` })),
        h('p', null, bi({ ar: 'تخرجت من جامعة تعز في تقنية المعلومات عام 2023. أستخدم Java وPython وJavaScript، وأصمم الواجهات بـ XML وHTML وCSS.', en: 'I graduated from Taiz University in Information Technology in 2023. I use Java, Python and JavaScript, and design interfaces with XML, HTML and CSS.' })),
        h('p', null, bi({ ar: 'أعمل على تطبيق حساباتي، وهو تطبيق محاسبي لـ Android تحت التطوير، إضافة إلى مشاريع أخرى في الأدوات والويب. أتعلم باستمرار وأطوّر مشاريعي خطوة بخطوة.', en: 'I am working on Hasabati, an accounting app for Android that is under development, along with other tool and web projects. I keep learning and improving my projects step by step.' })),
        h('div', { class: 'cta-row' }, h('a', { class: 'btn btn-primary', href: ROOT + 'resume/' }, icon('i-file-text'), bi({ ar: 'السيرة الذاتية', en: 'Resume' })), h('a', { class: 'btn btn-ghost', href: ROOT + 'contact/' }, icon('i-mail'), bi({ ar: 'تواصل', en: 'Contact' })))),
      h('div', { class: 'panel' }, h('h2', null, bi({ ar: 'معلومات سريعة', en: 'Quick facts' })), h('ul', { class: 'facts' },
        [[{ ar: 'الاسم', en: 'Name' }, R.fullName, 'i-user'], [{ ar: 'المجال', en: 'Field' }, R.field, 'i-code-xml'], [{ ar: 'الموقع', en: 'Location' }, R.location, 'i-map-pin'], [{ ar: 'الجامعة', en: 'University' }, { ar: 'جامعة تعز (2023)', en: 'Taiz University (2023)' }, 'i-graduation-cap']].map(([k, v, ic]) => h('li', null, icon(ic), h('span', { class: 'k' }, bi(k)), h('span', { class: 'v' }, bi(v)))))))),
    section('alt', secHead('interests', { ar: 'اهتماماتي', en: 'What I care about' }, null), h('div', { class: 'grid c3' },
      [['b-android', { ar: 'تطبيقات Android', en: 'Android apps' }, { ar: 'بناء تطبيقات عملية بواجهات واضحة.', en: 'Building practical apps with clear interfaces.' }], ['i-wrench', { ar: 'الأدوات التقنية', en: 'Technical tools' }, { ar: 'أدوات صغيرة تسهّل عمل المطوّر.', en: 'Small tools that make a developer\'s work easier.' }], ['i-globe', { ar: 'تطوير الويب', en: 'Web development' }, { ar: 'صفحات سريعة وبسيطة بـ HTML وCSS وJavaScript.', en: 'Fast, simple pages with HTML, CSS and JavaScript.' }]].map(([ic, t, d]) => rv(h('div', { class: 'card' }, h('span', { class: 'tile soft' }, icon(ic)), h('h3', null, bi(t)), h('p', null, bi(d))))))),
    section('', ctaBand(site)));
}

/* ================= PROJECTS ================= */
export async function projects(main) {
  main.append(pageHero({ ar: 'المشاريع', en: 'Projects' }, { ar: 'مشاريعي البرمجية. ابحث وصفِّ وافرز حسب ما تريد.', en: 'My software projects. Search, filter and sort as you like.' }, crumb('projects/', { ar: 'المشاريع', en: 'Projects' })));
  const holder = h('div', null, loadingBox()); main.append(section('', holder));
  const P = await loadJSON('data/projects.json'); const state = { q: '', type: 'all', status: 'all', sort: 'order' };
  const q = h('input', { class: 'field', type: 'search', autocomplete: 'off' }); bindAttr(q, 'placeholder', { ar: 'ابحث في المشاريع…', en: 'Search projects…' }); bindAttr(q, 'aria-label', { ar: 'بحث', en: 'Search' });
  const seg = (key, opts) => { const box = h('div', { class: 'seg', role: 'group' }); const btns = opts.map(([v, lab]) => h('button', { type: 'button', 'aria-pressed': String(state[key] === v), onclick: () => { state[key] = v; btns.forEach((b, i) => b.setAttribute('aria-pressed', String(opts[i][0] === v))); render(); } }, bi(lab))); box.append(...btns); return box; };
  const sortOpts = [['order', { ar: 'الترتيب الافتراضي', en: 'Default order' }], ['name', { ar: 'الاسم', en: 'Name' }], ['status', { ar: 'الحالة', en: 'Status' }]];
  const sort = h('select', { class: 'field' }, ...sortOpts.map(([v, t]) => h('option', { value: v }, tx(t))));
  onLang(() => { [...sort.options].forEach((o, i) => { o.textContent = tx(sortOpts[i][1]); }); });
  bindAttr(sort, 'aria-label', { ar: 'ترتيب', en: 'Sort' });
  const count = h('span', { class: 'result-count', 'aria-live': 'polite' }); const grid = h('div', { class: 'grid c3' });
  q.addEventListener('input', () => { state.q = q.value.trim().toLowerCase(); render(); }); sort.addEventListener('change', () => { state.sort = sort.value; render(); });
  const typeSeg = seg('type', [['all', { ar: 'الكل', en: 'All' }], ...Object.entries(P.types)]); const statSeg = seg('status', [['all', { ar: 'كل الحالات', en: 'Any status' }], ...Object.entries(P.statuses)]);
  function render() {
    let list = P.projects.filter((p) => (state.type === 'all' || p.type === state.type) && (state.status === 'all' || p.status === state.status) && (!state.q || [p.name.ar, p.name.en, p.altName, p.short.ar, p.short.en, ...p.tech].join(' ').toLowerCase().includes(state.q)));
    const key = { order: (a, b) => a.order - b.order, name: (a, b) => a.altName.localeCompare(b.altName), status: (a, b) => a.status.localeCompare(b.status) }[state.sort]; list = list.sort(key);
    clear(grid); if (!list.length) grid.append(emptyBox(U.noResults, U.noResultsHint, 'i-search')); else list.forEach((p) => grid.append(projectCard(p, P)));
    clear(count).append(bi({ ar: `${list.length} من ${P.projects.length}`, en: `${list.length} of ${P.projects.length}` }));
  }
  clear(holder).append(h('div', { class: 'toolbar' }, h('div', { class: 'search' }, icon('i-search'), q), sort, count), h('div', { class: 'toolbar' }, typeSeg, statSeg), grid, h('p', { class: 'sec-sub' }, bi({ ar: 'ملاحظة: بعض المشاريع بلا روابط حالياً، وتُضاف الروابط والصور عند توفرها.', en: 'Note: some projects have no links yet. Links and images are added when available.' })));
  render();
}
export async function project(main) {
  const holder = h('div', null, loadingBox()); main.append(holder);
  const id = new URLSearchParams(location.search).get('id'); const P = await loadJSON('data/projects.json'); const p = P.projects.find((x) => x.id === id);
  clear(holder);
  if (!p) { holder.append(section('', emptyBox({ ar: 'المشروع غير موجود', en: 'Project not found' }, null, 'i-search'), h('p', { style: null }, h('a', { class: 'btn btn-primary', href: ROOT + 'projects/' }, bi({ ar: 'كل المشاريع', en: 'All projects' }))))); return; }
  document.title = p.altName + ' | THABIT ALZAMARI';
  const feats = (l) => p.features[l].length ? h('ul', { class: 'checklist' }, p.features[l].map((f) => h('li', null, icon('i-circle-check'), h('span', null, f)))) : null;
  const featPanel = p.features.ar.length ? h('div', { class: 'panel' }, h('h2', null, bi({ ar: 'المميزات', en: 'Features' })), h('div', { class: 'l-ar', lang: 'ar' }, feats('ar')), h('div', { class: 'l-en', lang: 'en' }, feats('en'))) : h('div', { class: 'panel' }, h('h2', null, bi({ ar: 'المميزات', en: 'Features' })), h('p', null, bi({ ar: 'لم تُعتمد قائمة مميزات لهذا المشروع بعد. ستُضاف عند تأكيدها.', en: 'No confirmed feature list for this project yet. It will be added once confirmed.' })));
  const shots = h('div', { class: 'panel' }, h('h2', null, bi({ ar: 'لقطات الشاشة', en: 'Screenshots' })), p.screenshots.length ? h('div', { class: 'shots' }, p.screenshots.map((s) => h('div', { class: 'shot' }, h('img', { src: ROOT + s.src, alt: tx(s.alt), loading: 'lazy' })))) : h('div', null, h('div', { class: 'shots' }, [1, 2, 3].map(() => h('div', { class: 'shot' }, icon('i-smartphone'), h('span', null, bi({ ar: 'مساحة للقطة شاشة حقيقية', en: 'Placeholder for a real screenshot' }))))), h('p', { class: 'sec-sub' }, bi({ ar: 'ستُضاف لقطات التطبيق الحقيقية لاحقاً عبر الحقل screenshots في data/projects.json.', en: 'Real app screenshots will be added later through the screenshots field in data/projects.json.' }))));
  const side = h('div', null,
    h('div', { class: 'panel' }, h('h2', null, bi({ ar: 'نظرة سريعة', en: 'At a glance' })), h('ul', { class: 'facts' }, h('li', null, h('span', { class: 'k' }, bi({ ar: 'الحالة', en: 'Status' })), statusChip(P, p.status)), h('li', null, h('span', { class: 'k' }, bi({ ar: 'النوع', en: 'Type' })), h('span', { class: 'v' }, bi(P.types[p.type]))), h('li', null, h('span', { class: 'k' }, bi({ ar: 'التقنيات', en: 'Tech' })), h('span', { class: 'chips' }, p.tech.map((t) => h('span', { class: 'chip tech' }, t)))))),
    h('div', { class: 'panel' }, h('h2', null, bi({ ar: 'الروابط', en: 'Links' })), p.links.length ? h('ul', { class: 'link-list' }, p.links.map((l) => h('li', null, externalLink(l.url, icon(l.icon || 'i-link-2'), h('span', null, bi(l.label)), icon('i-external-link', 'ext'))))) : h('p', { class: 'sec-sub' }, bi({ ar: 'لا توجد روابط عامة لهذا المشروع حالياً.', en: 'There are no public links for this project yet.' }))),
    h('div', { class: 'panel' }, h('h2', null, bi({ ar: 'سجل التحديثات', en: 'Update log' })), p.updates.length ? h('ul', { class: 'checklist' }, p.updates.map((u) => h('li', null, icon('i-history'), h('span', null, `${u.date} · `, bi(u.text))))) : h('p', { class: 'sec-sub' }, bi({ ar: 'لا توجد تحديثات مسجّلة بعد.', en: 'No logged updates yet.' }))));
  holder.append(pageHero(p.name, p.short, crumb('projects/', { ar: 'المشاريع', en: 'Projects' }).concat(['/', h('span', null, bi(p.name))])),
    section('', h('div', { class: 'detail-grid' }, h('div', null,
      h('div', { class: 'panel' }, h('h2', null, bi({ ar: 'نبذة عن المشروع', en: 'Overview' })), h('p', null, bi(p.description))),
      h('div', { class: 'panel' }, h('h2', null, bi({ ar: 'المشكلة التي يعالجها', en: 'Problem it addresses' })), h('p', null, bi(p.problem)), h('h2', null, bi({ ar: 'الهدف', en: 'Goal' })), h('p', null, bi(p.goal))),
      featPanel, shots), side), h('p', null, h('a', { class: 'btn btn-ghost', href: ROOT + 'projects/' }, icon('i-arrow-left', 'flip-rtl'), bi(U.back)))));
}

/* ================= SKILLS ================= */
export async function skills(main) {
  const S = await loadJSON('data/skills.json');
  main.append(pageHero({ ar: 'المهارات التقنية', en: 'Technical skills' }, { ar: 'اللغات والتقنيات التي أعمل بها، مصنفة بحسب المجال.', en: 'The languages and technologies I work with, grouped by area.' }, crumb('skills/', { ar: 'المهارات', en: 'Skills' })),
    section('', ...S.categories.map((c) => { const items = S.skills.filter((s) => s.category === c.id); return items.length ? h('div', { class: 'cat-block' }, h('div', { class: 'sec-head' }, h('div', null, h('span', { class: 'eyebrow' }, c.id), h('h2', { class: 'sec-title' }, bi(c.title)))), h('div', { class: 'grid c3' }, items.map((s) => rv(skillCard(s)))), h('br')) : null; }),
      h('p', { class: 'sec-sub' }, bi({ ar: 'لا أعرض نسباً مئوية للمهارات لأنها لا تعبّر عن الخبرة الحقيقية.', en: 'I do not show percentage bars because they do not describe real experience.' }))));
}

/* ================= BLOG ================= */
export async function blog(main) {
  main.append(pageHero({ ar: 'المدونة التقنية', en: 'Technical blog' }, { ar: 'مقالات تقنية مكتوبة بـ Markdown.', en: 'Technical articles written in Markdown.' }, crumb('blog/', { ar: 'المدونة', en: 'Blog' })));
  const holder = h('div', null, loadingBox()); main.append(section('', holder)); const A = await loadJSON('data/articles.json'); const st = { q: '', cat: 'all', tag: 'all' };
  const q = h('input', { class: 'field', type: 'search', autocomplete: 'off' }); bindAttr(q, 'placeholder', { ar: 'ابحث في المقالات…', en: 'Search articles…' }); bindAttr(q, 'aria-label', { ar: 'بحث', en: 'Search' });
  const tags = [...new Set(A.articles.flatMap((a) => a.tags))]; const grid = h('div', { class: 'grid c2' }); const count = h('span', { class: 'result-count', 'aria-live': 'polite' });
  const seg = (key, opts) => { const box = h('div', { class: 'seg', role: 'group' }); const btns = opts.map(([v, lab]) => h('button', { type: 'button', 'aria-pressed': String(st[key] === v), onclick: () => { st[key] = v; btns.forEach((b, i) => b.setAttribute('aria-pressed', String(opts[i][0] === v))); render(); } }, typeof lab === 'string' ? '#' + lab : bi(lab))); box.append(...btns); return box; };
  q.addEventListener('input', () => { st.q = q.value.trim().toLowerCase(); render(); });
  function render() { const l = A.articles.filter((a) => (st.cat === 'all' || a.category === st.cat) && (st.tag === 'all' || a.tags.includes(st.tag)) && (!st.q || [a.title.ar, a.title.en, a.excerpt.ar, a.excerpt.en, ...a.tags].join(' ').toLowerCase().includes(st.q))).sort((a, b) => b.published.localeCompare(a.published));
    clear(grid); if (!A.articles.length) grid.append(emptyBox({ ar: 'لا توجد مقالات بعد', en: 'No articles yet' }, { ar: 'ستظهر المقالات هنا عند نشرها.', en: 'Articles will appear here once published.' }, 'i-book-open')); else if (!l.length) grid.append(emptyBox(U.noResults, U.noResultsHint, 'i-search')); else l.forEach((a) => grid.append(articleCard(a, A))); clear(count).append(bi({ ar: `${l.length} مقال`, en: `${l.length} article(s)` })); }
  clear(holder).append(h('div', { class: 'toolbar' }, h('div', { class: 'search' }, icon('i-search'), q), count), h('div', { class: 'toolbar' }, seg('cat', [['all', { ar: 'كل التصنيفات', en: 'All categories' }], ...Object.entries(A.categories)]), seg('tag', [['all', { ar: 'كل الوسوم', en: 'All tags' }], ...tags.map((t) => [t, t])])), grid, h('p', { class: 'sec-sub' }, bi({ ar: 'المقالات المعلّمة بـ "نموذج" توضيحية فقط ولا تمثل مقالات منشورة.', en: 'Articles marked "Sample" are illustrative only and are not published articles.' })));
  render();
}
export async function article(main) {
  const holder = h('div', null, loadingBox()); main.append(holder); const id = new URLSearchParams(location.search).get('id'); const A = await loadJSON('data/articles.json'); const a = A.articles.find((x) => x.id === id);
  if (!a) { clear(holder).append(section('', emptyBox({ ar: 'المقال غير موجود', en: 'Article not found' }, null, 'i-search'), h('a', { class: 'btn btn-primary', href: ROOT + 'blog/' }, bi({ ar: 'كل المقالات', en: 'All articles' })))); return; }
  const bodyHolder = h('div'); const tocHolder = h('div'); const rel = A.articles.filter((x) => x.id !== a.id && (x.category === a.category || x.tags.some((t) => a.tags.includes(t)))).slice(0, 2); const readEl = h('span');
  async function paint() { const lg = getLang(); document.title = tx(a.title) + ' | THABIT ALZAMARI'; clear(bodyHolder).append(loadingBox());
    try { const md = await loadText(a.file[lg]); const r = renderMarkdown(md); clear(bodyHolder).append(r.node); clear(tocHolder);
      if (r.headings.length > 1) tocHolder.append(h('nav', { class: 'toc', 'aria-label': 'Table of contents' }, h('h2', null, bi({ ar: 'المحتويات', en: 'Contents' })), h('ol', null, r.headings.map((x) => h('li', null, h('a', { href: '#' + x.id }, x.text))))));
      const mins = Math.max(1, Math.round(r.words / 200)); clear(readEl).append(icon('i-clock'), lg === 'ar' ? `${mins} دقيقة قراءة` : `${mins} min read`); } catch (e) { clear(bodyHolder).append(errorBox()); } }
  const url = location.href;
  const share = h('div', { class: 'share' }, h('b', null, bi({ ar: 'مشاركة:', en: 'Share:' })), externalLink('https://twitter.com/intent/tweet?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(tx(a.title)), 'X'), externalLink('https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(tx(a.title)), 'Telegram'), externalLink('https://wa.me/?text=' + encodeURIComponent(tx(a.title) + ' ' + url), 'WhatsApp'), externalLink('https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url), 'LinkedIn'), h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => copyText(url) }, icon('i-link-2'), bi({ ar: 'نسخ الرابط', en: 'Copy link' })));
  share.querySelectorAll('a').forEach((x) => x.classList.add('btn', 'btn-ghost', 'btn-sm'));
  clear(holder).append(h('section', { class: 'page-hero' }, wrap(h('nav', { class: 'crumbs' }, crumb('blog/', { ar: 'المدونة', en: 'Blog' })), a.sample ? h('p', null, h('span', { class: 'sample-tag' }, bi({ ar: 'مقال نموذجي توضيحي', en: 'Illustrative sample article' }))) : null, h('h1', null, bi(a.title)),
    h('div', { class: 'meta' }, h('span', null, icon('i-calendar'), bi({ ar: 'نُشر: ', en: 'Published: ' }), biDate(a.published)), h('span', null, icon('i-refresh-cw'), bi({ ar: 'حُدّث: ', en: 'Updated: ' }), biDate(a.updated)), readEl, h('span', null, icon('i-tag'), bi(A.categories[a.category] || a.category))),
    h('div', { class: 'chips' }, a.tags.map((t) => h('span', { class: 'chip' }, '#' + t))))),
    wrap(h('div', { class: 'article-wrap' }, h('article', null, bodyHolder, share, rel.length ? h('div', null, h('h2', { class: 'sec-title' }, bi({ ar: 'مقالات ذات صلة', en: 'Related articles' })), h('br'), h('div', { class: 'grid c2' }, rel.map((x) => articleCard(x, A)))) : null), tocHolder)));
  await paint(); onLang(paint);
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

/* ================= RESUME ================= */
export async function resume(main, site) {
  const R = await loadJSON('data/resume.json');
  const sec = (title, ...k) => h('div', null, h('h3', null, bi(title)), ...k);
  const left = h('div', null, sec({ ar: 'التعليم', en: 'Education' }, ...R.education.map((e) => h('div', { class: 'cv-item' }, h('b', null, bi(e.title)), e.detail.ar ? h('span', null, bi(e.detail)) : null, e.period.ar ? h('span', null, ' · ', bi(e.period)) : null))));
  const right = h('div', null,
    sec({ ar: 'المهارات', en: 'Skills' }, h('div', { class: 'chips' }, R.skills.map((s) => h('span', { class: 'chip tech' }, s)))), h('br'),
    sec({ ar: 'اللغات', en: 'Languages' }, ...R.languages.map((l) => h('div', { class: 'cv-item' }, h('b', null, bi(l.name)), l.level.ar ? h('span', null, bi(l.level)) : null))), h('br'),
    sec({ ar: 'التواصل', en: 'Contact' }, h('div', { class: 'cv-item' }, h('span', { class: 'ltr' }, site.contact.email)), ...site.links.slice(0, 4).map((l) => h('div', { class: 'cv-item' }, h('span', { class: 'ltr' }, l.url.replace(/^https?:\/\/(www\.)?/, ''))))));
  const cv = h('article', { class: 'cv rv' }, h('div', { class: 'cv-head' }, h('h2', null, bi(R.fullName)), h('p', null, bi(R.field)), h('p', null, h('span', { class: 'ltr' }, 'Android Developer'), ' · ', bi(R.location))), h('div', { class: 'cv-body' }, left, right));
  main.append(pageHero({ ar: 'السيرة الذاتية', en: 'Resume' }, { ar: 'المعلومات المتوفرة فقط، بلا خبرات أو شهادات غير مؤكدة.', en: 'Confirmed information only, no unverified jobs or certificates.' }, crumb('resume/', { ar: 'السيرة', en: 'Resume' })),
    section('', h('div', { class: 'row no-print' }, h('button', { class: 'btn btn-primary', type: 'button', onclick: () => print() }, icon('i-printer'), bi({ ar: 'طباعة / حفظ PDF', en: 'Print / save as PDF' })), h('span', { class: 'sec-sub' }, bi({ ar: 'من نافذة الطباعة اختر "حفظ كـ PDF".', en: 'In the print dialog choose "Save as PDF".' }))), h('br'), cv));
}

/* ================= CONTACT ================= */
export async function contact(main, site) {
  main.append(pageHero({ ar: 'التواصل', en: 'Contact' }, { ar: 'اختر الوسيلة الأنسب لك.', en: 'Pick the channel that suits you.' }, crumb('contact/', { ar: 'التواصل', en: 'Contact' })),
    section('', contactCards(site), h('br'), h('div', { class: 'note info' }, icon('i-info'), h('span', null, bi({ ar: 'لا يوجد نموذج مراسلة في هذه النسخة لأنه لا توجد خدمة تستقبل الرسائل. للتواصل استخدم الروابط أعلاه.', en: 'There is no contact form in this version because there is no service to receive messages. Use the links above to get in touch.' }))))); 
}

/* ================= CHANGELOG / SNIPPETS / RESOURCES / FAQ ================= */
export async function changelog(main) {
  const C = await loadJSON('data/changelog.json');
  const list = (arr) => h('ul', { class: 'checklist' }, arr.map((i) => h('li', null, icon('i-circle-check'), h('span', null, i))));
  const items = C.entries.map((e) => {
    const card = h('div', { class: 'card' },
      h('div', { class: 'card-top' }, h('h3', null, bi(e.title)), h('span', { class: 'chip mono' }, 'v' + e.version)),
      h('div', { class: 'meta' }, h('span', null, icon('i-calendar'), biDate(e.date))),
      h('div', { class: 'l-ar', lang: 'ar' }, list(e.items.ar)),
      h('div', { class: 'l-en', lang: 'en' }, list(e.items.en)));
    return h('div', { class: 'tl-item rv' }, card);
  });
  main.append(pageHero({ ar: 'سجل التحديثات', en: 'Changelog' }, { ar: 'تحديثات الموقع والإصدارات.', en: 'Site updates and releases.' }, crumb('changelog/', { ar: 'التحديثات', en: 'Changelog' })), section('', h('div', { class: 'timeline' }, items)));
}
export async function snippets(main) {
  const D = await loadJSON('data/snippets.json'); main.append(pageHero({ ar: 'مقتطفات برمجية', en: 'Code snippets' }, { ar: 'مقتطفات مرجعية قصيرة قابلة للنسخ.', en: 'Short, copyable reference snippets.' }, crumb('snippets/', { ar: 'المقتطفات', en: 'Snippets' })));
  const st = { q: '', lang: 'all' }; const q = h('input', { class: 'field', type: 'search', autocomplete: 'off' }); bindAttr(q, 'placeholder', { ar: 'ابحث في المقتطفات…', en: 'Search snippets…' }); bindAttr(q, 'aria-label', { ar: 'بحث', en: 'Search' }); const grid = h('div', { class: 'grid c2' });
  const langs = [...new Set(D.snippets.map((s) => s.lang))]; const box = h('div', { class: 'seg', role: 'group' }); const opts = [['all', 'All'], ...langs.map((l) => [l, l])]; const btns = opts.map(([v, lab]) => h('button', { type: 'button', class: 'mono', 'aria-pressed': String(v === 'all'), onclick: () => { st.lang = v; btns.forEach((b, i) => b.setAttribute('aria-pressed', String(opts[i][0] === v))); render(); } }, lab)); box.append(...btns);
  q.addEventListener('input', () => { st.q = q.value.trim().toLowerCase(); render(); });
  function render() { const l = D.snippets.filter((s) => (st.lang === 'all' || s.lang === st.lang) && (!st.q || [s.title.ar, s.title.en, s.desc.ar, s.desc.en, ...s.tags].join(' ').toLowerCase().includes(st.q))); clear(grid); if (!l.length) grid.append(emptyBox(U.noResults, U.noResultsHint, 'i-search')); l.forEach((s) => grid.append(h('div', { class: 'card' }, h('h3', null, bi(s.title)), h('p', null, bi(s.desc)), codeBlock(s.code, s.lang), h('div', { class: 'chips' }, s.tags.map((t) => h('span', { class: 'chip' }, '#' + t)))))); }
  main.append(section('', h('div', { class: 'toolbar' }, h('div', { class: 'search' }, icon('i-search'), q), box), grid)); render();
}
export async function resources(main) {
  const D = await loadJSON('data/resources.json'); main.append(pageHero({ ar: 'الموارد التقنية', en: 'Technical resources' }, { ar: 'مراجع رسمية ومصادر موثوقة أعتمد عليها.', en: 'Official references and trusted sources.' }, crumb('resources/', { ar: 'الموارد', en: 'Resources' })),
    section('', D.categories.map((c) => h('div', null, h('div', { class: 'sec-head' }, h('h2', { class: 'sec-title' }, bi(c.title))), h('div', { class: 'grid c3' }, D.resources.filter((r) => r.category === c.id).map((r) => rv(h('a', { class: 'card hover', href: r.url, target: '_blank', rel: 'noopener noreferrer' }, h('div', { class: 'card-top' }, h('h3', null, bi(r.title)), icon('i-external-link')), h('p', null, bi(r.desc)), h('small', { class: 'mono ltr' }, r.url.replace(/^https?:\/\//, '')))))), h('br'))))); 
}
export async function faq(main) {
  const D = await loadJSON('data/faq.json'); main.append(pageHero({ ar: 'الأسئلة الشائعة', en: 'FAQ' }, null, crumb('faq/', { ar: 'الأسئلة', en: 'FAQ' })), section('', h('div', { style: null, class: 'faq-list' }, D.faq.map((f) => h('details', { class: 'faq' }, h('summary', null, h('span', null, bi(f.q)), icon('i-chevron-down')), h('div', { class: 'ans' }, bi(f.a)))))));
}
export async function notfound(main) {
  main.append(h('section', { class: 'nf' }, h('div', null, h('div', { class: 'big grad-text' }, '404'), h('h1', null, bi({ ar: 'الصفحة غير موجودة', en: 'Page not found' })), h('p', { class: 'sec-sub' }, bi({ ar: 'ربما تغيّر الرابط أو حُذفت الصفحة.', en: 'The link may have changed or the page was removed.' })), h('div', { class: 'cta-row' }, h('a', { class: 'btn btn-primary', href: ROOT }, icon('i-rocket'), bi({ ar: 'العودة للرئيسية', en: 'Back home' })), h('a', { class: 'btn btn-ghost', href: ROOT + 'projects/' }, bi({ ar: 'المشاريع', en: 'Projects' }))))));
}
