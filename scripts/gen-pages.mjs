#!/usr/bin/env node
/* Generates the static HTML shells, sitemap.xml and robots.txt.
   Run only when you add a NEW PAGE or change SEO text:  node scripts/gen-pages.mjs
   Adding projects/articles/tools does NOT require this (they are data-driven). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHTML } from 'linkedom';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site.json'), 'utf8'));
const BASE = site.seo.siteUrl.replace(/\/?$/, '/');
const BASEPATH = new URL(BASE).pathname;

const PAGES = [
  { id: 'home', dir: '', ar: ['الرئيسية', 'موقع ثابت الذعمري الشخصي: مطوّر تطبيقات Android. مشاريع ومهارات ومدونة وأدوات مطوّر تعمل في المتصفح.'], en: ['Home', 'Personal site of Thabit Alzamari, Android developer. Projects, skills, a blog and in-browser developer tools.'] },
  { id: 'about', dir: 'about/', ar: ['من أنا', 'تعرّف على ثابت الذعمري، مطوّر برمجيات من اليمن يهتم بتطبيقات Android والأدوات التقنية.'], en: ['About', 'Get to know Thabit Alzamari, a software developer from Yemen focused on Android apps and technical tools.'] },
  { id: 'projects', dir: 'projects/', ar: ['المشاريع', 'مشاريع ثابت الذعمري البرمجية: تطبيقات Android وأدوات ومشاريع ويب.'], en: ['Projects', 'Software projects by Thabit Alzamari: Android apps, tools and web projects.'] },
  { id: 'project', dir: 'projects/project/', dyn: true, ar: ['تفاصيل المشروع', 'تفاصيل مشروع برمجي من أعمال ثابت الذعمري.'], en: ['Project details', 'Details of a software project by Thabit Alzamari.'], noindexQuery: true },
  { id: 'skills', dir: 'skills/', ar: ['المهارات', 'المهارات التقنية: Java وPython وJavaScript وHTML وCSS وXML وتطوير Android.'], en: ['Skills', 'Technical skills: Java, Python, JavaScript, HTML, CSS, XML and Android development.'] },
  { id: 'blog', dir: 'blog/', ar: ['المدونة', 'مدونة تقنية مكتوبة بـ Markdown.'], en: ['Blog', 'A technical blog written in Markdown.'] },
  { id: 'article', dir: 'blog/article/', dyn: true, ar: ['مقال', 'مقال تقني من مدونة ثابت الذعمري.'], en: ['Article', 'A technical article from the blog of Thabit Alzamari.'] },
  { id: 'tools', dir: 'tools/', ar: ['أدوات المطوّر', 'أدوات مطوّر حقيقية تعمل داخل المتصفح: JSON وBase64 والتجزئة وكلمات المرور وQR والمزيد.'], en: ['Developer tools', 'Real in-browser developer tools: JSON, Base64, hashing, passwords, QR and more.'] },
  { id: 'tool', dir: 'tools/tool/', dyn: true, qr: true, ar: ['أداة', 'أداة مطوّر تعمل داخل المتصفح دون إرسال بياناتك.'], en: ['Tool', 'An in-browser developer tool that never sends your data.'] },
  { id: 'resume', dir: 'resume/', ar: ['السيرة الذاتية', 'السيرة الذاتية لثابت محمد راشد الذعمري: التعليم والمهارات واللغات.'], en: ['Resume', 'Resume of Thabit Muhammad Rashid Al-Dha\'mari: education, skills and languages.'] },
  { id: 'contact', dir: 'contact/', ar: ['التواصل', 'تواصل مع ثابت الذعمري عبر البريد وتيليجرام وواتساب ولينكدإن وماسنجر.'], en: ['Contact', 'Contact Thabit Alzamari by email, Telegram, WhatsApp, LinkedIn or Messenger.'] },
  { id: 'changelog', dir: 'changelog/', ar: ['سجل التحديثات', 'سجل تحديثات الموقع والإصدارات.'], en: ['Changelog', 'Site updates and releases.'] },
  { id: 'snippets', dir: 'snippets/', ar: ['مقتطفات برمجية', 'مقتطفات برمجية قصيرة لـ Android وJava وKotlin وPython وJavaScript وCSS.'], en: ['Code snippets', 'Short code snippets for Android, Java, Kotlin, Python, JavaScript and CSS.'] },
  { id: 'resources', dir: 'resources/', ar: ['الموارد', 'مراجع رسمية ومصادر تقنية موثوقة.'], en: ['Resources', 'Official references and trusted technical sources.'] },
  { id: 'faq', dir: 'faq/', ar: ['الأسئلة الشائعة', 'أجوبة عن الخصوصية والأدوات والمشاريع.'], en: ['FAQ', 'Answers about privacy, tools and projects.'] },
  { id: 'notfound', file: '404.html', ar: ['الصفحة غير موجودة', 'الصفحة المطلوبة غير موجودة.'], en: ['Page not found', 'The requested page does not exist.'], noindex: true },
];
const rj = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const appsData = rj('data/apps.json'), articlesData = rj('data/articles.json'), faqData = rj('data/faq.json'), skillsData = rj('data/skills.json'), resumeData = rj('data/resume.json');
const RESERVED = new Set(['project']);
const APPS = (appsData.apps || []).filter((a) => a.status === 'published' && !RESERVED.has(a.id));
for (const a of APPS) {
  PAGES.push({ id: 'project', dir: `projects/${a.id}/`, appId: a.id, app: a, dyn: true,
    ar: [`${a.name.ar}`, a.short.ar], en: [`${a.name.en}`, a.short.en] });
}
const CSP = "default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client https://*.firebaseio.com https://apis.google.com https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/; style-src 'self' https://accounts.google.com/gsi/style 'unsafe-hashes' 'sha256-88QphsXJQwxKP9xXR175ZSMzpaq6Swzj9u3QQ+G2Wig=' 'sha256-mGh7ZQI8JMOCxHUgh6skANx5HsMr9wkj6yfOgmlKtPU='; img-src 'self' data: blob: https://i.ibb.co https://*.ibb.co https://*.googleusercontent.com; font-src 'self'; connect-src 'self' https://accounts.google.com/gsi/ https://*.firebaseio.com wss://*.firebaseio.com https://*.googleapis.com https://www.google.com; frame-src 'self' https://*.firebaseio.com https://thabit-portfolio.firebaseapp.com https://accounts.google.com https://apis.google.com https://www.google.com; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const sfx = site.seo.titleSuffix;
const catName = (id) => (appsData.categories[id] || { ar: id, en: id });
const NAVP = [['', 'الرئيسية', 'Home'], ['about/', 'من أنا', 'About'], ['projects/', 'المشاريع', 'Projects'], ['skills/', 'المهارات', 'Skills'], ['blog/', 'المدونة', 'Blog'], ['tools/', 'أدوات المطوّر', 'Developer tools'], ['resume/', 'السيرة الذاتية', 'Resume'], ['contact/', 'التواصل', 'Contact'], ['snippets/', 'مقتطفات برمجية', 'Code snippets'], ['resources/', 'الموارد', 'Resources'], ['changelog/', 'سجل التحديثات', 'Changelog'], ['faq/', 'الأسئلة الشائعة', 'FAQ']];
const paras = (t) => String(t || '').split(/\n{2,}/).filter(Boolean).map((x) => `<p>${esc(x)}</p>`).join('');
const bil = (ar, en, tag = 'p') => `<${tag} lang="ar" dir="rtl">${esc(ar)}</${tag}><${tag} lang="en" dir="ltr">${esc(en)}</${tag}>`;
/* Static, crawlable copy of each page. The script replaces it on load, so it never shows twice. */
function prerender(p, root) {
  const nav = `<nav aria-label="Site"><ul>${NAVP.map(([d, a, e]) => `<li><a href="${root}${d}">${esc(a)} / ${esc(e)}</a></li>`).join('')}</ul></nav>`;
  let body = '';
  const appList = () => `<ul>${APPS.map((a) => `<li><a href="${root}projects/${a.id}/">${esc(a.name.ar)} / ${esc(a.name.en)}</a>: ${esc(a.short.ar)} ${esc(a.short.en)}</li>`).join('')}</ul>`;
  if (p.app) {
    const a = p.app;
    body = `<h1>${esc(a.name.ar)} | ${esc(a.name.en)}</h1>${bil(a.short.ar, a.short.en)}<p lang="ar" dir="rtl">${esc(catName(a.categoryId).ar)}</p><p lang="en" dir="ltr">${esc(catName(a.categoryId).en)}</p>`
      + `<h2>عن التطبيق</h2><div lang="ar" dir="rtl">${paras(a.description.ar)}</div><h2 lang="en" dir="ltr">About</h2><div lang="en" dir="ltr">${paras(a.description.en)}</div>`
      + (a.features ? `<h2>المميزات / Features</h2><ul>${a.features.ar.map((f, i) => `<li>${esc(f)} / ${esc((a.features.en || [])[i] || '')}</li>`).join('')}</ul>` : '')
      + (a.tech && a.tech.length ? `<p>${esc(a.tech.join(', '))}</p>` : '')
      + `<p>${esc(a.developer.ar)} / ${esc(a.developer.en)}</p><p><a href="${root}projects/">كل المشاريع / All projects</a></p>`;
  } else if (p.id === 'home') {
    body = `<h1>${esc(site.name.ar)} | ${esc(site.name.en)}</h1>${bil(site.tagline.ar, site.tagline.en)}${bil(site.description.ar, site.description.en)}<h2>المشاريع / Projects</h2>${appList()}`;
  } else if (p.id === 'projects') {
    body = `<h1>${esc(p.ar[0])} | ${esc(p.en[0])}</h1>${bil(p.ar[1], p.en[1])}${appList()}`;
  } else if (p.id === 'skills') {
    body = `<h1>${esc(p.ar[0])} | ${esc(p.en[0])}</h1>${bil(p.ar[1], p.en[1])}<ul>${skillsData.skills.map((k) => `<li>${esc(k.name)}: ${esc(k.desc.ar)} ${esc(k.desc.en)}</li>`).join('')}</ul>`;
  } else if (p.id === 'faq') {
    body = `<h1>${esc(p.ar[0])} | ${esc(p.en[0])}</h1>` + faqData.faq.map((f) => `<h2 lang="ar" dir="rtl">${esc(f.q.ar)}</h2><p lang="ar" dir="rtl">${esc(f.a.ar)}</p><h2 lang="en" dir="ltr">${esc(f.q.en)}</h2><p lang="en" dir="ltr">${esc(f.a.en)}</p>`).join('');
  } else if (p.id === 'resume') {
    body = `<h1>${esc(resumeData.fullName.ar)} | ${esc(resumeData.fullName.en)}</h1>${bil(resumeData.field.ar, resumeData.field.en)}${bil(resumeData.location.ar, resumeData.location.en)}` + (resumeData.education || []).map((e) => `<p>${esc(e.title.ar)}: ${esc(e.detail.ar)} (${esc(e.period.ar)})</p><p lang="en" dir="ltr">${esc(e.title.en)}: ${esc(e.detail.en)} (${esc(e.period.en)})</p>`).join('');
  } else if (p.id === 'blog') {
    body = `<h1>${esc(p.ar[0])} | ${esc(p.en[0])}</h1>${bil(p.ar[1], p.en[1])}<ul>${articlesData.articles.filter((x) => !x.sample).map((x) => `<li><a href="${root}blog/article/?id=${x.id}">${esc(x.title.ar)} / ${esc(x.title.en)}</a></li>`).join('')}</ul>`;
  } else if (p.id === 'contact') {
    body = `<h1>${esc(p.ar[0])} | ${esc(p.en[0])}</h1>${bil(p.ar[1], p.en[1])}<ul>${site.links.map((l) => `<li><a href="${l.url}" rel="noopener">${esc(l.label.ar)} / ${esc(l.label.en)}</a></li>`).join('')}</ul>`;
  } else {
    body = `<h1>${esc(p.ar[0])} | ${esc(p.en[0])}</h1>${bil(p.ar[1], p.en[1])}`;
  }
  return `<div class="wrap section prerender">${body}${nav}<noscript><p>هذا الموقع يحتاج إلى JavaScript ليعمل بالكامل. / This site needs JavaScript to work fully.</p></noscript></div>`;
}
const SOCIAL = site.links.filter((l) => /github|linkedin/.test(l.id)).map((l) => l.url);
const PERSON = { '@type': 'Person', '@id': BASE + '#person', name: site.name.en, alternateName: [site.name.ar, 'Thabit Alzomri', 'ثابت الذعمري'], jobTitle: 'Android Developer', url: BASE, image: BASE + 'assets/icons/icon-512.png', sameAs: SOCIAL, address: { '@type': 'PostalAddress', addressCountry: 'YE' }, knowsAbout: ['Android', 'Java', 'Python', 'JavaScript', 'HTML', 'CSS', 'XML'] };
function jsonld(p, url) {
  const g = [];
  if (p.id === 'home') { g.push({ '@type': 'WebSite', '@id': BASE + '#website', url: BASE, name: site.brand, alternateName: [site.name.ar, sfx.en], inLanguage: ['ar', 'en'], publisher: { '@id': BASE + '#person' } }); g.push(PERSON); }
  else if (p.id === 'about') g.push({ '@type': 'ProfilePage', url, mainEntity: PERSON });
  else if (p.app) {
    const a = p.app; const android = a.categoryId === 'android';
    g.push({ '@type': android ? 'MobileApplication' : 'SoftwareApplication', name: a.name.en, alternateName: a.name.ar, description: a.short.en, url, inLanguage: ['ar', 'en'], applicationCategory: android ? 'UtilitiesApplication' : 'DeveloperApplication', ...(android ? { operatingSystem: 'Android' } : {}), author: { '@id': BASE + '#person' } });
    g.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: BASE }, { '@type': 'ListItem', position: 2, name: 'Projects', item: BASE + 'projects/' }, { '@type': 'ListItem', position: 3, name: a.name.en, item: url }] });
    g.push(PERSON);
  } else if (p.id === 'faq') g.push({ '@type': 'FAQPage', mainEntity: faqData.faq.map((f) => ({ '@type': 'Question', name: f.q.en, acceptedAnswer: { '@type': 'Answer', text: f.a.en } })) });
  else if (p.dir && !p.dyn) g.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: BASE }, { '@type': 'ListItem', position: 2, name: p.en[0], item: url }] });
  if (!g.length) return '';
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>`;
}

/* Render from the actual browser components with a small build-only DOM. No remote data here. */
const { document: renderDoc, window: renderWindow } = parseHTML('<html lang="ar" dir="rtl"><body data-root="./"></body></html>');
globalThis.document = renderDoc;
globalThis.window = renderWindow;
globalThis.location = new URL(BASE);
const { initialHeader } = await import('../assets/js/layout.js');
const { homeHero } = await import('../assets/js/home-hero.js');
const { loadingBox, bi, h } = await import('../assets/js/core.js');
function initialMarkup(p, root) {
  if (p.id !== 'home' && p.id !== 'projects') return null;
  const rel = (root === './' ? './' : root);
  const paths = (markup) => markup.replace(/href="\.\//g, `href="${rel}`);
  const header = initialHeader(site, p.id);
  // The live DOM uses a unique gradient per logo. Stable output keeps generation reproducible.
  const grad = header.querySelector('linearGradient');
  const logoRect = header.querySelector('rect');
  grad.setAttribute('id', 'initial-brand-gradient'); logoRect.setAttribute('fill', 'url(#initial-brand-gradient)');
  const content = p.id === 'home'
    ? homeHero(site, { social: false })
    : h('section', { class: 'section section-flush' }, h('div', { class: 'wrap' }, h('h1', { class: 'sr-only' }, bi({ ar: 'المشاريع', en: 'Projects' })), h('div', null, loadingBox())));
  content.setAttribute('data-initial-content', '');
  return { header: paths(header.outerHTML), content: paths(content.outerHTML) };
}

for (const p of PAGES) {
  const depth = p.file ? 0 : p.dir.split('/').filter(Boolean).length;
  const root = p.file ? BASEPATH : '../'.repeat(depth) || './';
  const url = BASE + (p.dir || '');
  const titleAr = p.id === 'home' ? sfx.ar : `${p.ar[0]} | ${sfx.ar}`;
  const titleEn = p.id === 'home' ? sfx.en : `${p.en[0]} | ${sfx.en}`;
  const ld = jsonld(p, p.file ? BASE : url);
  const initial = initialMarkup(p, root);
  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titleAr)}</title>
<meta name="description" content="${esc(p.ar[1])}">
<meta name="keywords" content="${esc(site.seo.keywords.ar)}">
<meta name="author" content="${esc(site.name.en)}">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#0a1030">
<meta name="robots" content="${p.noindex ? 'noindex' : 'index, follow'}">
<link rel="canonical" href="${p.file ? BASE : url}">
<link rel="icon" href="${root}assets/icons/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${root}assets/icons/favicon-48.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="${root}assets/icons/apple-touch-icon.png">
<link rel="manifest" href="${root}manifest.webmanifest">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="ثابت الذعمري">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
${site.seo.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(site.seo.googleSiteVerification)}">` : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.brand)}">
<meta property="og:title" content="${esc(titleEn)}">
<meta property="og:description" content="${esc(p.en[1])}">
<meta property="og:url" content="${p.file ? BASE : url}">
<meta property="og:image" content="${BASE}assets/images/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(site.brand)}">
<meta property="og:locale" content="ar_AR">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titleEn)}">
<meta name="twitter:description" content="${esc(p.en[1])}">
<meta name="twitter:image" content="${BASE}assets/images/og-image.png">
<link rel="preload" href="${root}assets/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/css/fonts.css">
<link rel="stylesheet" href="${root}assets/css/main.css">
<link rel="stylesheet" href="${root}assets/css/store.css">
<script src="${root}assets/js/boot.js"></script>
${ld}
</head>
<body${initial ? ' class="has-initial-layout"' : ''} data-page="${p.id}"${p.appId ? ` data-app-id="${p.appId}"` : ''} data-root="${root}" data-title-ar="${esc(titleAr)}" data-title-en="${esc(titleEn)}" data-desc-ar="${esc(p.ar[1])}" data-desc-en="${esc(p.en[1])}"${p.dyn ? ' data-dyn="1"' : ''}>
${initial ? initial.header + '\n' : ''}<main id="main" tabindex="-1">
${initial ? initial.content + '\n' : ''}${initial ? (p.id === 'home' ? '<noscript><p class="wrap">فعّل JavaScript لعرض باقي الأقسام. / Enable JavaScript for the other sections.</p></noscript>' : '<noscript><p class="wrap">فعّل JavaScript لتحميل التطبيقات المنشورة. / Enable JavaScript to load the published apps.</p></noscript>') : prerender(p, root)}
</main>
${p.qr ? `<script src="${root}assets/vendor/qrcode-generator.js"></script>\n` : ''}<script type="module" src="${root}assets/js/app.js"></script>
</body>
</html>
`;
  const out = path.join(ROOT, p.file || path.join(p.dir, 'index.html'));
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, html);
}

/* sitemap */
const urls = PAGES.filter((p) => !p.noindex && (p.appId || (p.id !== 'project' && p.id !== 'article' && p.id !== 'tool'))).map((p) => BASE + p.dir);
const ids = (file, re) => [...fs.readFileSync(path.join(ROOT, file), 'utf8').matchAll(re)].map((m) => m[1]);
articlesData.articles.filter((x) => !x.sample).forEach((x) => urls.push(`${BASE}blog/article/?id=${x.id}`));
ids('assets/js/tools.js', /\{ id: '([a-z0-9-]+)', cat:/g).forEach((i) => urls.push(`${BASE}tools/tool/?id=${i}`));
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u.replace(/&/g, '&amp;')}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: ${BASEPATH}tools/sandbox/\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log(`Generated ${PAGES.length} pages and ${urls.length} sitemap URLs.`);
