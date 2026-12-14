import { h, icon, bi, tx, ROOT, U, clear, loadJSON, loadText, loadingBox, errorBox, emptyBox, externalLink, biDate, onLang, getLang, copyText, bindAttr, fmtDate } from './core.js';
import { rv, secHead, pageHero, crumb, wrap, section, articleCard, skillCard, contactCards, ctaBand } from './page-parts.js';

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
async function articleMd(a, lg) {
  try { const db = await import('./db.js'); const c = await db.dbGet('article_content/' + a.id + '/' + lg); if (typeof c === 'string' && c.trim()) return c; } catch (e) { /* fall back to the bundled file */ }
  if (a.file && a.file[lg]) return loadText(a.file[lg]);
  throw new Error('no article content');
}
export async function article(main) {
  const markdown = import('./md.js');
  const holder = h('div', null, loadingBox()); main.append(holder); const id = new URLSearchParams(location.search).get('id'); const A = await loadJSON('data/articles.json'); const a = A.articles.find((x) => x.id === id);
  if (!a) { clear(holder).append(section('', emptyBox({ ar: 'المقال غير موجود', en: 'Article not found' }, null, 'i-search'), h('a', { class: 'btn btn-primary', href: ROOT + 'blog/' }, bi({ ar: 'كل المقالات', en: 'All articles' })))); return; }
  const bodyHolder = h('div'); const tocHolder = h('div'); const rel = A.articles.filter((x) => x.id !== a.id && (x.category === a.category || x.tags.some((t) => a.tags.includes(t)))).slice(0, 2); const readEl = h('span');
  async function paint() { const lg = getLang(); document.title = tx(a.title) + ' | THABIT ALZAMARI'; clear(bodyHolder).append(loadingBox());
    try { const md = await articleMd(a, lg); const { renderMarkdown } = await markdown; const r = renderMarkdown(md); clear(bodyHolder).append(r.node); clear(tocHolder);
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
  const [{ codeBlock }, D] = await Promise.all([import('./md.js'), loadJSON('data/snippets.json')]); main.append(pageHero({ ar: 'مقتطفات برمجية', en: 'Code snippets' }, { ar: 'مقتطفات مرجعية قصيرة قابلة للنسخ.', en: 'Short, copyable reference snippets.' }, crumb('snippets/', { ar: 'المقتطفات', en: 'Snippets' })));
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
