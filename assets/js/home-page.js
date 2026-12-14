import { h, icon, bi, ROOT, loadJSON, loadingBox, errorBox, emptyBox, clear } from './core.js';
import { rv, secHead, allLink, section, articleCard, skillCard, ctaBand } from './page-parts.js';
import { homeHero } from './home-hero.js';

export function home(main, site) {
  const HS = (site.homepage && site.homepage.sections) || {}; const AB = (site.profile && site.profile.about) || {};
  const about = section('', h('div', { class: 'split' },
    rv(h('div', { class: 'prose' }, h('span', { class: 'eyebrow' }, '01 / about'), h('h2', { class: 'sec-title' }, bi({ ar: 'من أنا', en: 'About me' })),
      h('p', null, bi(AB.p1 || { ar: 'أنا ثابت الذعمري، مطوّر برمجيات من اليمن أهتم بتطوير تطبيقات Android والبرمجة والأدوات التقنية. درست تقنية المعلومات في جامعة تعز وتخرجت عام 2023.', en: 'I am Thabit Alzamari, a software developer from Yemen interested in Android apps, programming and technical tools. I studied Information Technology at Taiz University and graduated in 2023.' }) ),
      h('p', null, bi(AB.p2 || { ar: 'أبني مشاريعي بلغات Java وPython وJavaScript، وأصمم الواجهات بـ XML وHTML وCSS.', en: 'I build my projects with Java, Python and JavaScript, and design interfaces with XML, HTML and CSS.' })),
      h('a', { class: 'btn btn-ghost', href: ROOT + 'about/' }, bi({ ar: 'المزيد عني', en: 'More about me' }), icon('i-arrow-right', 'flip-rtl')))),
    rv(h('div', { class: 'panel' }, h('ul', { class: 'facts' },
      [[{ ar: 'المجال', en: 'Field' }, { ar: 'البرمجة وتطوير التطبيقات', en: 'Programming & app development' }, 'i-code-xml'], [{ ar: 'الموقع', en: 'Location' }, site.location, 'i-map-pin'], [{ ar: 'التعليم', en: 'Education' }, { ar: 'جامعة تعز، تقنية المعلومات (2023)', en: 'Taiz University, IT (2023)' }, 'i-graduation-cap'], [{ ar: 'اللغات', en: 'Languages' }, { ar: 'العربية، الإنجليزية (متوسط)', en: 'Arabic, English (intermediate)' }, 'i-languages']]
        .map(([k, v, ic]) => h('li', null, icon(ic), h('span', { class: 'k' }, bi(k)), h('span', { class: 'v' }, bi(v)))))))));

  const pending = [];
  function deferred(key, cls, eyebrow, title, sub, route, load) {
    if (HS[key] === false) return null;
    const panel = h('div', { 'aria-busy': 'true' }, loadingBox());
    const region = section(cls, secHead(eyebrow, title, sub, allLink(route)), panel);
    // Start only enabled sections; a failure cannot erase the hero or other sections.
    pending.push(Promise.resolve().then(load).then((content) => {
      panel.replaceWith(content);
    }, (e) => { console.warn('Home section:', key, e); panel.removeAttribute('aria-busy'); clear(panel).append(errorBox()); }));
    return region;
  }
  const projects = deferred('apps', 'alt', '02 / projects', { ar: 'أبرز المشاريع', en: 'Featured projects' }, { ar: 'مشاريع أعمل عليها، وكل بطاقة تفتح صفحة تفاصيل.', en: 'Projects I work on. Each card opens a details page.' }, 'projects/', async () => {
    const [P, { appRow }] = await Promise.all([loadJSON('data/apps.json'), import('./store.js')]);
    const featured = P.apps.filter((p) => p.featured).sort((a, b) => (a.order || 0) - (b.order || 0)).slice(0, 3);
    return featured.length ? h('div', { class: 'app-list' }, featured.map((p) => rv(appRow(p, P.categories)))) : emptyBox({ ar: 'لا توجد تطبيقات بعد', en: 'No apps yet' }, null, 'i-package');
  });
  const skills = deferred('skills', '', '03 / skills', { ar: 'المهارات التقنية', en: 'Technical skills' }, null, 'skills/', async () => {
    const S = await loadJSON('data/skills.json');
    return h('div', { class: 'grid c3' }, S.skills.slice(0, 6).map((s) => rv(skillCard(s))));
  });
  const articles = deferred('articles', 'alt', '04 / blog', { ar: 'أحدث المقالات', en: 'Latest articles' }, null, 'blog/', async () => {
    const A = await loadJSON('data/articles.json');
    const arts = A.articles.slice().sort((a, b) => b.published.localeCompare(a.published)).slice(0, 3);
    return arts.length ? h('div', { class: 'grid c3' }, arts.map((a) => rv(articleCard(a, A)))) : emptyBox({ ar: 'لا توجد مقالات بعد', en: 'No articles yet' }, { ar: 'ستظهر المقالات هنا عند نشرها.', en: 'Articles will appear here once published.' }, 'i-book-open');
  });
  const tools = HS.tools === false ? null : section('', h('div', { 'aria-busy': 'true' }, loadingBox()));
  if (tools) pending.push(Promise.all([import('./tools.js'), import('./tool-pages.js')]).then(([{ TOOLS }, { toolCard }]) => {
    const wrap = tools.firstElementChild;
    clear(wrap).append(secHead('05 / tools', { ar: 'أدوات المطوّر', en: 'Developer tools' }, { ar: `${TOOLS.length} أداة تعمل داخل متصفحك دون إرسال بياناتك لأي خادم.`, en: `${TOOLS.length} tools that run in your browser without sending your data to any server.` }, allLink('tools/')), h('div', { class: 'grid c3' }, ['json-formatter', 'password-generator', 'hash', 'qr', 'color', 'playground'].map((id) => rv(toolCard(TOOLS.find((t) => t.id === id))))));
  }, (e) => { console.warn('Home tools', e); clear(tools.firstElementChild).append(errorBox()); }));
  main.replaceChildren(homeHero(site), ...[HS.about !== false && about, projects, skills, articles, tools, section('', ctaBand(site))].filter(Boolean));
  return Promise.allSettled(pending);
}
