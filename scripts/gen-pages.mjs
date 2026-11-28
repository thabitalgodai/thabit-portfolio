#!/usr/bin/env node
/* Generates the static HTML shells, sitemap.xml and robots.txt.
   Run only when you add a NEW PAGE or change SEO text:  node scripts/gen-pages.mjs
   Adding projects/articles/tools does NOT require this (they are data-driven). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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
const CSP = "default-src 'self'; script-src 'self' https://*.firebaseio.com https://apis.google.com https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/; style-src 'self'; img-src 'self' data: blob: https://i.ibb.co https://*.ibb.co https://*.googleusercontent.com; font-src 'self'; connect-src 'self' https://*.firebaseio.com wss://*.firebaseio.com https://*.googleapis.com https://www.google.com; frame-src 'self' https://thabit-portfolio.firebaseapp.com https://accounts.google.com https://apis.google.com https://www.google.com; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const sfx = site.seo.titleSuffix;

for (const p of PAGES) {
  const depth = p.file ? 0 : p.dir.split('/').filter(Boolean).length;
  const root = p.file ? BASEPATH : '../'.repeat(depth) || './';
  const url = BASE + (p.dir || '');
  const titleAr = p.id === 'home' ? sfx.ar : `${p.ar[0]} | ${sfx.ar}`;
  const titleEn = p.id === 'home' ? sfx.en : `${p.en[0]} | ${sfx.en}`;
  const ld = (p.id === 'home' || p.id === 'about') ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: site.name.en, alternateName: site.name.ar, jobTitle: 'Android Developer', url: BASE, sameAs: site.links.filter((l) => /github|linkedin/.test(l.id)).map((l) => l.url), address: { '@type': 'PostalAddress', addressCountry: 'YE' }, knowsAbout: ['Android', 'Java', 'Python', 'JavaScript', 'HTML', 'CSS', 'XML'] })}</script>` : '';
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
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.brand)}">
<meta property="og:title" content="${esc(titleEn)}">
<meta property="og:description" content="${esc(p.en[1])}">
<meta property="og:url" content="${p.file ? BASE : url}">
<meta property="og:image" content="${BASE}assets/images/og-image.png">
<meta property="og:locale" content="ar_AR">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titleEn)}">
<meta name="twitter:description" content="${esc(p.en[1])}">
<meta name="twitter:image" content="${BASE}assets/images/og-image.png">
<link rel="alternate" hreflang="ar" href="${p.file ? BASE : url}">
<link rel="alternate" hreflang="en" href="${p.file ? BASE : url}">
<link rel="preload" href="${root}assets/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/css/fonts.css">
<link rel="stylesheet" href="${root}assets/css/main.css">
<link rel="stylesheet" href="${root}assets/css/store.css">
<script src="${root}assets/js/boot.js"></script>
${ld}
</head>
<body data-page="${p.id}" data-root="${root}" data-title-ar="${esc(titleAr)}" data-title-en="${esc(titleEn)}" data-desc-ar="${esc(p.ar[1])}" data-desc-en="${esc(p.en[1])}"${p.dyn ? ' data-dyn="1"' : ''}>
<main id="main" tabindex="-1">
<noscript><div class="wrap section"><p>هذا الموقع يحتاج إلى JavaScript ليعمل. / This site needs JavaScript to work.</p></div></noscript>
</main>
${p.qr ? `<script src="${root}assets/vendor/qrcode-generator.js"></script>\n` : ''}<script type="module" src="${root}assets/js/app.js"></script>
</body>
</html>
`;
  const out = path.join(ROOT, p.file || path.join(p.dir, 'index.html'));
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, html);
}

/* sitemap */
const urls = PAGES.filter((p) => !p.noindex && p.id !== 'project' && p.id !== 'article' && p.id !== 'tool').map((p) => BASE + p.dir);
const ids = (file, re) => [...fs.readFileSync(path.join(ROOT, file), 'utf8').matchAll(re)].map((m) => m[1]);
ids('data/apps.json', /"id": "([a-z0-9-]+)",\n\s+"name"/g).forEach((i) => urls.push(`${BASE}projects/project/?id=${i}`));
ids('data/articles.json', /"id": "([a-z0-9-]+)"/g).forEach((i) => urls.push(`${BASE}blog/article/?id=${i}`));
ids('assets/js/tools.js', /\{ id: '([a-z0-9-]+)', cat:/g).forEach((i) => urls.push(`${BASE}tools/tool/?id=${i}`));
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u.replace(/&/g, '&amp;')}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: ${BASEPATH}tools/sandbox/\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log(`Generated ${PAGES.length} pages and ${urls.length} sitemap URLs.`);
