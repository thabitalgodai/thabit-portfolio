/* Firebase access layer: Realtime Database reads (with graceful fallback), Google sign-in, reviews.
   The SDK is a local bundle (assets/vendor/firebase.js) and loads lazily on first use. */
import { firebaseConfig, APP_CHECK_SITE_KEY, DB_TIMEOUT } from './config.js';
import { ROOT, toast } from './core.js';

let fbp;
export function fb() {
  if (!fbp) fbp = import(new URL('../vendor/firebase.js', import.meta.url).href).then((m) => {
    const app = m.initializeApp(firebaseConfig);
    if (APP_CHECK_SITE_KEY) { try { m.initializeAppCheck(app, { provider: new m.ReCaptchaV3Provider(APP_CHECK_SITE_KEY), isTokenAutoRefreshEnabled: true }); } catch (e) { console.warn('App Check', e); } }
    const db = m.getDatabase(app);
    /* local testing only: never active on the live domain */
    if ((location.hostname === 'localhost' || location.hostname === '127.0.0.1') && sessionStorage.getItem('ta-emulator')) m.connectDatabaseEmulator(db, '127.0.0.1', 9000);
    const auth = m.getAuth(app);
    if ((location.hostname === 'localhost' || location.hostname === '127.0.0.1') && sessionStorage.getItem('ta-emulator')) m.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    return { m, app, db, auth };
  });
  return fbp;
}
const withTimeout = (p, ms = DB_TIMEOUT) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

/* RTDB turns arrays into objects with numeric keys; turn dense ones back. */
export function denorm(v) {
  if (Array.isArray(v)) return v.map(denorm);
  if (v && typeof v === 'object') {
    const keys = Object.keys(v);
    if (keys.length && keys.every((k) => /^\d+$/.test(k))) return keys.sort((a, b) => a - b).map((k) => denorm(v[k]));
    const o = {}; for (const k of keys) o[k] = denorm(v[k]); return o;
  }
  return v;
}
/* Object of records (push ids) -> array with the id kept in .id */
export const toList = (v) => (v ? (Array.isArray(v) ? v : Object.entries(v).map(([id, r]) => ({ id, ...r }))) : []);

export async function dbGet(path) {
  const { m, db } = await fb();
  const snap = await withTimeout(m.get(m.ref(db, path)));
  return snap.exists() ? denorm(snap.val()) : null;
}
export async function dbQuery(path, ...constraints) {
  const { m, db } = await fb();
  const snap = await withTimeout(m.get(m.query(m.ref(db, path), ...constraints.map((c) => c(m)))));
  return snap.exists() ? snap.val() : null;
}

/* ---- content with fallback ----
   Rule: when the database is unreachable, or has not been seeded yet (no meta/seeded flag),
   the bundled data/*.json copy is shown. Once seeded, the database is the source of truth. */
let seeded;
async function isSeeded() {
  if (seeded === undefined) seeded = dbGet('meta/seeded').then((v) => v === true).catch(() => null);
  return seeded;
}
export const NODE_OF = { 'data/skills.json': 'skills', 'data/resume.json': 'resume', 'data/faq.json': 'faq', 'data/resources.json': 'resources', 'data/changelog.json': 'changelog', 'data/snippets.json': 'snippets', 'data/articles.json': 'articles', 'data/apps.json': 'apps_bundle' };
const local = (path) => fetch(ROOT + path).then((r) => { if (!r.ok) throw new Error(path + ' ' + r.status); return r.json(); });

export async function loadContent(path) {
  const fallback = () => local(path);
  try {
    const ok = await isSeeded();
    if (!ok) return await fallback();
    if (path === 'data/site.json') {
      const [s, c, hp, pr] = await Promise.all([dbGet('site_settings'), dbGet('contact'), dbGet('homepage'), dbGet('profile')]);
      if (!s || !c) return await fallback();
      return { ...s, contact: { email: c.email }, links: toList(c.links).filter((l) => l.status !== 'hidden' && l.status !== 'draft').sort((a, b) => (a.order || 0) - (b.order || 0)), homepage: hp || null, profile: pr || null };
    }
    if (path === 'data/apps.json') {
      const [apps, cats] = await Promise.all([dbGet('apps'), dbGet('app_categories')]);
      return { categories: cats || {}, apps: toList(apps).filter((a) => !a.status || a.status === 'published') };
    }
    if (path === 'data/articles.json') {
      const a = await dbGet('articles'); if (!a) return await fallback();
      return { categories: a.categories || {}, articles: toList(a.items || a.articles).filter((x) => !x.status || x.status === 'published') };
    }
    const node = NODE_OF[path]; if (!node) return await fallback();
    const v = await dbGet(node); return v == null ? await fallback() : v;
  } catch (e) { console.warn('Database unavailable, using bundled content:', path, e && e.message); return fallback(); }
}
export const dbReachable = () => isSeeded().then((v) => v !== null);

/* ---- auth ---- */
export async function currentUser() { const { auth } = await fb(); await auth.authStateReady?.(); return auth.currentUser; }
/* Visitor profile: users/users_portfolio/{uid}. Written once per session after sign-in; failures never break the page. */
const synced = new Set();
export async function syncUser(u) {
  if (!u || synced.has(u.uid)) return; synced.add(u.uid);
  try {
    const { m, db } = await fb(); const r = m.ref(db, 'users/users_portfolio/' + u.uid);
    const old = await withTimeout(m.get(r)); const first = !old.exists();
    const rec = { uid: u.uid, displayName: String(u.displayName || u.email || 'User').slice(0, 80), lastLoginAt: m.serverTimestamp() };
    if (u.email) rec.email = String(u.email).slice(0, 120);
    if (u.photoURL && /^https:\/\//.test(u.photoURL)) rec.photoURL = u.photoURL.slice(0, 500);
    rec.provider = 'google';
    if (first) rec.createdAt = m.serverTimestamp();
    await m.update(r, rec);
  } catch (e) { synced.delete(u.uid); console.error('profile sync failed', e && e.code, e && e.message);
    if (e && /permission_denied/i.test(String(e.code || e.message))) toast({ ar: 'تعذّر حفظ ملفك، قواعد قاعدة البيانات قديمة', en: 'Profile not saved: database rules are outdated' }, 5000); }
}
export async function watchAuth(cb) { const { m, auth } = await fb(); return m.onAuthStateChanged(auth, (u) => { if (u) syncUser(u); cb(u); }); }
export async function signInGoogle() {
  const { m, auth } = await fb(); const p = new m.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
  try { return (await m.signInWithPopup(auth, p)).user; }
  catch (e) {
    if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) { await m.signInWithRedirect(auth, p); return null; }
    throw e;
  }
}
/* One Tap / Sign in with Google button returns a Google ID token; Firebase turns it into the same user as popup sign-in. */
export async function signInWithIdToken(idToken) { const { m, auth } = await fb(); return (await m.signInWithCredential(auth, m.GoogleAuthProvider.credential(idToken))).user; }
export async function finishRedirect() { try { const { m, auth } = await fb(); return (await m.getRedirectResult(auth))?.user || null; } catch (e) { return null; } }
export async function signOutUser() { const { m, auth } = await fb(); await m.signOut(auth); }

/* ---- reviews: reviews/{appId}/{uid}; replies: admin_replies/{appId}/{uid} ---- */
export async function loadReviews(appId, limit = 200) {
  const { m, db } = await fb();
  const snap = await withTimeout(m.get(m.query(m.ref(db, 'reviews/' + appId), m.orderByChild('createdAt'), m.limitToLast(limit))));
  const out = []; snap.forEach((c) => { out.push({ uid: c.key, ...c.val() }); });
  return out.reverse();
}
export async function loadReplies(appId) { return (await dbGet('admin_replies/' + appId)) || {}; }
export async function saveReview(appId, uid, { rating, text, name, photo }, existing) {
  const { m, db } = await fb();
  /* Timestamps come from the server (rules require it), so a wrong phone clock cannot break saving. */
  const rec = { rating, text: text || '', name: (name || '').slice(0, 80), createdAt: existing ? existing.createdAt : m.serverTimestamp(), updatedAt: m.serverTimestamp() };
  if (photo) rec.photo = photo;
  await m.set(m.ref(db, `reviews/${appId}/${uid}`), rec);
  const now = Date.now(); return { uid, ...rec, createdAt: existing ? existing.createdAt : now, updatedAt: now };
}
export async function deleteReview(appId, uid) { const { m, db } = await fb(); await m.remove(m.ref(db, `reviews/${appId}/${uid}`)); }
