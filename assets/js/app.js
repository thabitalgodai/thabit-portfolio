import { h, bi, loadJSON, errorBox, getLang, onLang, tx } from './core.js';
import { buildLayout, reveal } from './layout.js';
import * as pages from './pages.js';

/* PWA service worker (registered first, so a slow data load never blocks it) */
if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register(document.body.dataset.root + 'sw.js').catch(() => {});

const page = document.body.dataset.page;
const site = await buildLayout(page);
import('./auth-ui.js').then((a) => a.initAuth()).catch((e) => console.warn('auth-ui', e));
const main = document.getElementById('main');
main.replaceChildren();
try { await pages[page](main, site); } catch (e) { console.error(e); main.append(h('div', { class: 'wrap section' }, errorBox())); }
reveal();
new MutationObserver(() => reveal()).observe(main, { childList: true, subtree: true });
document.documentElement.classList.add('ready');

const b = document.body.dataset;
const meta = document.querySelector('meta[name=description]');
const paint = (l) => { if (!b.dyn) document.title = b['title' + (l === 'ar' ? 'Ar' : 'En')]; if (meta) meta.content = b['desc' + (l === 'ar' ? 'Ar' : 'En')]; };
paint(getLang()); onLang(paint);

