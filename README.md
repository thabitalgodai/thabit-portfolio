# THABIT ALZAMARI — Personal Portfolio | موقع ثابت الذعمري الشخصي

Bilingual (Arabic default, English optional), light/dark/auto, static developer portfolio.
Static GitHub Pages hosting, with Firebase Realtime Database for live content. Serving the checked-in pages does not require a build.

موقع شخصي ثنائي اللغة (العربية افتراضياً) بوضع فاتح وداكن وتلقائي. ثابت بلا خادم ولا قاعدة بيانات ولا خطوة بناء ولا تتبع.

## 1. Technology and why

Plain HTML + CSS + JavaScript (ES modules), no framework.

- Fast first load (about 110 KB of own code, self-hosted fonts, no CDN).
- Content lives in JSON and Markdown files, so you add content without touching design code. Everything can be edited from the GitHub website or phone.
- Nothing to build or install. GitHub Pages serves the files as they are.
- Safe by default: every page is built with DOM APIs (`textContent`, `createElement`). `innerHTML` is never used. Markdown is rendered by a small renderer that never interprets raw HTML.
- Easy to move: all links are relative, so the folder works under any base path or domain.

## 2. File structure

```
index.html, about/, projects/, skills/, blog/, tools/, resume/, contact/,
changelog/, snippets/, resources/, faq/, 404.html      page shells (one tiny HTML file per page)
projects/project/   project details page   (?id=hasabati)
blog/article/       article details page   (?id=how-to-add-an-article)
tools/tool/         tool page              (?id=json-formatter)
tools/sandbox/      isolated frame for the code playground
data/               site.json, projects.json, skills.json, articles.json, resources.json,
                    faq.json, changelog.json, snippets.json, resume.json
content/articles/   Markdown articles (one file per language)
assets/css          fonts.css, main.css (design tokens + components)
assets/js           boot.js (theme/lang before paint), core.js, layout.js, pages.js,
                    tools.js, tools-ui.js, lib.js (pure tool logic), md.js, app.js
assets/fonts, icons, images, vendor
scripts/gen-pages.mjs   regenerates page shells, sitemap.xml and robots.txt (optional)
```

## 3. Run locally

Any static server works (browsers block `fetch` on `file://`):

```
python3 -m http.server 8000      # then open http://localhost:8000/
# or
npx serve .
```

## 4. Edit the site settings

`data/site.json` holds the name, job title, tagline, contact links, **the public email address** (`contact.email`), languages, design defaults and SEO values. Change the email there only; it updates everywhere.

If the site URL changes (new repo name or custom domain), update `seo.siteUrl` in `data/site.json`, then run `npm ci && npm run generate` and replace `/thabit-portfolio/` inside `404.html` if you did not regenerate it. (The generator rewrites it for you.)

## 5. Add a new project

Add an object to `data/projects.json` under `projects`:

```json
{
  "id": "my-app",
  "name": { "ar": "اسم", "en": "Name" },
  "altName": "Name",
  "type": "android",
  "status": "in-progress",
  "featured": false,
  "order": 10,
  "date": "2026-12-01",
  "tech": ["Java", "Android"],
  "icon": "i-layers",
  "short": { "ar": "وصف قصير", "en": "Short description" },
  "description": { "ar": "...", "en": "..." },
  "problem": { "ar": "...", "en": "..." },
  "goal": { "ar": "...", "en": "..." },
  "features": { "ar": ["..."], "en": ["..."] },
  "links": [ { "label": { "ar": "GitHub", "en": "GitHub" }, "url": "https://github.com/...", "icon": "b-github" } ],
  "screenshots": [ { "src": "assets/images/my-app-1.webp", "alt": { "ar": "وصف", "en": "Alt text" } } ],
  "updates": [ { "date": "2026-12-01", "text": { "ar": "...", "en": "..." } } ]
}
```

`status`: `completed`, `in-progress` or `experimental`. `type`: `android`, `tools` or `web` (add types in the `types` map). Put real screenshots in `assets/images/` and list them in `screenshots`. Only add links and features that are real.

## 6. Add a new article

1. Create `content/articles/my-post.ar.md` and `content/articles/my-post.en.md` (Markdown: `##` headings, lists, quotes, links, fenced code blocks).
2. Add an entry to `data/articles.json` (see the sample entries; remove `"sample": true`).
3. Commit. The blog shows it with reading time, table of contents, tags, search and related articles.

The two included articles are marked as samples. Delete them when you publish real ones.

## 7. Add a new tool

1. Write a builder function in `assets/js/tools.js` that returns a DOM node (use the helpers in `tools-ui.js`; put pure logic in `lib.js`).
2. Add it to the `TOOLS` array at the bottom: `{ id, cat, icon, title, desc, build }`.
3. Add the id to the sitemap by running `npm ci && npm run generate`.

Rules: no network calls, no storing inputs, show errors in the status line, never use `innerHTML`.

## 8. Deploy to GitHub Pages

Repository settings → Pages → Source: "Deploy from a branch", Branch `main`, folder `/ (root)`. The site is then at `https://<user>.github.io/<repo>/`.
To move elsewhere (Netlify, Cloudflare Pages, any web server) upload the folder as is. For a custom domain, set `seo.siteUrl` and regenerate pages.

## 9. Security and privacy

What the site does:
- Content Security Policy via `<meta>`: scripts, styles, fonts and images only from this site; no inline scripts or styles; no `object`; `upgrade-insecure-requests`.
- No third-party requests, no analytics, no cookies. Only `localStorage` keys `ta-lang` and `ta-theme` store your language and theme.
- All text is inserted with `textContent`; Markdown never renders raw HTML; links open with `rel="noopener noreferrer"`; URL schemes are limited to http, https and mailto.
- Tools run locally and store nothing. Hashing uses Web Crypto. Passwords are generated with `crypto.getRandomValues`.
- The playground runs user code in a double iframe: the outer iframe is `sandbox="allow-scripts"` without `allow-same-origin`, and the frame page has its own CSP with `connect-src 'none'`. Tested: the code cannot read the parent and cannot make network requests. This reduces risk but is not an absolute guarantee.

What GitHub Pages does NOT allow (so it is not claimed): custom HTTP response headers. Therefore `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and `frame-ancestors` (anti-clickjacking) cannot be set from the repo. GitHub Pages already serves HTTPS (enable "Enforce HTTPS" in settings). If you later move to Cloudflare Pages or Netlify you can add these headers with a `_headers` file; a ready example is in `_headers.example`.

## 10. Tests that were run

See the final report. Re-run basics yourself: open every page in Arabic and English, light and dark; use each tool; open the browser console and check there are no errors.

## 11. Data and images still needed from the owner

- Real screenshots for each app (replace the placeholders).
- Confirmed status, feature lists and public links for ThabitEditor, XML Preview Pro and Password Manager.
- A Google Play or download link for Hasabati when it exists.
- Real articles (the two included are samples).
- Optionally a PDF version of the resume.
