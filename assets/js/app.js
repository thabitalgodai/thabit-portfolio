import { errorBox, getLang, onLang, loadJSON } from './core.js';
import { buildLayout, reveal } from './layout.js';

const b = document.body.dataset;
const page = b.page;
const main = document.getElementById('main');
const initialBrand = document.querySelector('[data-initial-header] .brand-name')?.textContent;
const meta = document.querySelector('meta[name=description]');
const paint = (l) => { if (!b.dyn) document.title = b['title' + (l === 'ar' ? 'Ar' : 'En')]; if (meta) meta.content = b['desc' + (l === 'ar' ? 'Ar' : 'En')]; };
paint(getLang()); onLang(paint);

const route = page === 'home' ? import('./home-page.js')
  : page === 'projects' || page === 'project' ? import('./store.js')
  : page === 'tools' || page === 'tool' ? import('./tool-pages.js')
  : import('./pages.js');
// Begin fetching catalog data without waiting for site settings. Use the same authority and
// cache as the renderer; no bundled catalog is shown as a temporary placeholder.
let projectData;
if (page === 'projects' || page === 'project') {
  projectData = loadJSON('data/apps.json');
  projectData.catch(() => {});
}
const layout = buildLayout(page, initialBrand);
new MutationObserver(() => reveal(main)).observe(main, { childList: true, subtree: true });
try {
  const [pages, site] = await Promise.all([route, layout]);
  if (page !== 'home' && page !== 'projects') main.replaceChildren();
  const settling = pages[page](main, site, projectData);
  document.documentElement.classList.add('ready');
  reveal(main);
  import('./auth-ui.js').then((a) => a.initAuth()).catch((e) => console.warn('auth-ui', e));
  await settling;
} catch (e) {
  console.error(e);
  if (page !== 'home') main.replaceChildren();
  main.append(errorBox());
} finally {
  document.documentElement.classList.add('ready');
}
// The offline cache must not compete with the first useful page render.
if ('serviceWorker' in navigator && window.isSecureContext) {
  const register = () => {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 900));
    idle(() => navigator.serviceWorker.register(b.root + 'sw.js').catch(() => {}), { timeout: 3000 });
  };
  if (document.readyState === 'complete') register(); else window.addEventListener('load', register, { once: true });
}
