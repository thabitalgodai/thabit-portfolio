/* Runs before first paint: applies saved language/theme so there is no flash. */
(function () {
  var d = document.documentElement, lang = 'ar', theme = 'light';
  try {
    var l = localStorage.getItem('ta-lang'); if (l === 'ar' || l === 'en') lang = l;
    var t = localStorage.getItem('ta-theme'); if (t === 'light' || t === 'dark' || t === 'auto') theme = t;
  } catch (e) {}
  var eff = theme === 'auto' ? (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : theme;
  d.lang = lang; d.dir = lang === 'ar' ? 'rtl' : 'ltr';
  d.setAttribute('data-theme', eff); d.setAttribute('data-theme-pref', theme);
  d.classList.add('js');
})();

/* PWA: keep the install prompt event until the layout is ready */
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.__pwaPrompt = e; window.dispatchEvent(new Event('pwa-ready')); });
window.addEventListener('appinstalled', function () { window.__pwaPrompt = null; window.dispatchEvent(new Event('pwa-ready')); });
