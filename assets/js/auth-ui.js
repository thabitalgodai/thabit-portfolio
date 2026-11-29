/* Sign-in experience: Google One Tap on first visit, a bottom sheet when a guest tries to review,
   and a small profile card (menu + header). Firebase Auth still creates the session; this file only
   gets a Google ID token from Google Identity Services and hands it to Firebase (see db.js).
   Nothing here is secret: the client ID is public. */
import { h, icon, bi, toast, clear, getLang, onLang } from './core.js';
import { GOOGLE_CLIENT_ID } from './config.js';
import * as DB from './db.js';

const HINT = 'ta-signed';
const ONETAP_KEY = 'ta-onetap-shown';
let user = null; let gsi; let started = false; let sheet = null;
const subs = new Set();
export const getUser = () => user;
export const onUser = (cb) => { subs.add(cb); return () => subs.delete(cb); };

const httpsUrl = (u) => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch (e) { return ''; } };
const initials = (n) => (String(n || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('') || '?').toUpperCase();
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };

/* ---- Google Identity Services (loaded only when needed) ---- */
function loadGsi() {
  if (gsi) return gsi;
  gsi = new Promise((resolve) => {
    if (window.google && window.google.accounts && window.google.accounts.id) return resolve(true);
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true;
    s.onload = () => resolve(!!(window.google && window.google.accounts && window.google.accounts.id));
    s.onerror = () => resolve(false);
    document.head.append(s);
  }).then((ok) => {
    if (!ok) return false;
    try { window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: onCredential, cancel_on_tap_outside: false, itp_support: true, context: 'signin', use_fedcm_for_prompt: true }); return true; } catch (e) { console.warn('GIS init', e); return false; }
  });
  return gsi;
}
async function onCredential(resp) {
  if (!resp || !resp.credential) return;
  try { await DB.signInWithIdToken(resp.credential); }
  catch (e) { console.warn('Sign-in failed', e && e.code); toast({ ar: 'تعذّر تسجيل الدخول. حاول مرة أخرى.', en: 'Sign-in failed. Please try again.' }); }
}
async function oneTap() {
  try { if (sessionStorage.getItem(ONETAP_KEY)) return; sessionStorage.setItem(ONETAP_KEY, '1'); } catch (e) {}
  if (!(await loadGsi())) return;
  try { window.google.accounts.id.prompt(); } catch (e) { console.warn('One Tap', e); }
}

/* ---- profile card ---- */
function avatar(u, cls = '') {
  const url = httpsUrl(u.photoURL || '');
  const box = h('span', { class: 'u-av ' + cls }, h('span', { class: 'u-ini' }, initials(u.displayName || u.email)));
  if (url) { const img = h('img', { src: url, alt: '', referrerpolicy: 'no-referrer', loading: 'lazy', decoding: 'async' }); img.addEventListener('error', () => img.remove()); box.append(img); }
  return box;
}
async function logout() {
  try { if (window.google && window.google.accounts) window.google.accounts.id.disableAutoSelect(); } catch (e) {}
  try { await DB.signOutUser(); toast({ ar: 'تم تسجيل الخروج', en: 'Signed out' }); } catch (e) { console.warn(e); }
}
function card(u) {
  return h('div', { class: 'user-card' }, avatar(u),
    h('div', { class: 'u-txt' }, h('b', { class: 'u-name' }, u.displayName || u.email || 'User'), h('small', { class: 'u-sub' }, bi({ ar: 'مسجّل الدخول بـ Google', en: 'Signed in with Google' }))),
    h('button', { class: 'u-out', type: 'button', onclick: logout }, icon('i-log-out'), bi({ ar: 'تسجيل الخروج', en: 'Sign out' })));
}
let popEl;
function closePop() { if (popEl) { popEl.remove(); popEl = null; } }
function paintSlots() {
  document.querySelectorAll('.user-slot').forEach((slot) => { clear(slot); if (user) slot.append(card(user)); slot.hidden = !user; });
  document.querySelectorAll('.user-avatar-slot').forEach((slot) => {
    clear(slot); slot.hidden = !user; if (!user) return;
    const b = h('button', { class: 'icon-btn u-btn', type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false', onclick: (e) => {
      e.stopPropagation(); if (popEl) { closePop(); b.setAttribute('aria-expanded', 'false'); return; }
      popEl = h('div', { class: 'user-pop' }, card(user)); slot.append(popEl); b.setAttribute('aria-expanded', 'true');
    } }, avatar(user, 'sm'));
    slot.append(b);
  });
}
document.addEventListener('click', (e) => { if (popEl && !popEl.contains(e.target)) { closePop(); document.querySelectorAll('.u-btn').forEach((b) => b.setAttribute('aria-expanded', 'false')); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePop(); });

/* ---- bottom sheet for guests who try to rate or comment ---- */
export function closeSignInSheet() { if (!sheet) return; const s = sheet; sheet = null; document.body.classList.remove('lock'); s.classList.remove('open'); setTimeout(() => s.remove(), 220); }
export async function openSignInSheet() {
  if (user) return;
  closeSignInSheet();
  const status = h('div', { class: 'status-line warn', hidden: true, role: 'alert' });
  const gbox = h('div', { class: 'g-render', 'aria-live': 'polite' });
  const fallback = h('button', { class: 'btn btn-primary g-btn', type: 'button', hidden: true, onclick: async () => {
    fallback.disabled = true; status.hidden = true;
    try { await DB.signInGoogle(); } catch (e) { fallback.disabled = false; clear(status).append(bi(e && e.code === 'auth/popup-closed-by-user' ? { ar: 'أُغلقت نافذة تسجيل الدخول.', en: 'The sign-in window was closed.' } : { ar: 'تعذّر تسجيل الدخول. حاول مرة أخرى.', en: 'Sign-in failed. Please try again.' })); status.hidden = false; }
  } }, icon('i-user'), bi({ ar: 'المتابعة باستخدام Google', en: 'Continue with Google' }));
  const bg = h('div', { class: 'sheet-bg' }); const box = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' });
  box.append(h('span', { class: 'sheet-grab' }), h('div', { class: 'sheet-body signin-sheet' },
    h('span', { class: 'g-mark' }, icon('i-user')),
    h('h3', null, bi({ ar: 'سجّل الدخول للمشاركة', en: 'Sign in to take part' })),
    h('p', null, bi({ ar: 'اختر حساب Google للمتابعة بدون مغادرة الصفحة. نعرض اسمك وصورتك العامة فقط مع تقييمك.', en: 'Pick a Google account to continue without leaving this page. Only your public name and photo appear with your review.' })),
    gbox, fallback, status,
    h('button', { class: 'link-btn', type: 'button', onclick: closeSignInSheet }, bi({ ar: 'ليس الآن', en: 'Not now' }))));
  bg.append(box); document.body.append(bg); sheet = bg; document.body.classList.add('lock');
  bg.addEventListener('click', (e) => { if (e.target === bg) closeSignInSheet(); });
  requestAnimationFrame(() => bg.classList.add('open'));
  const ok = await loadGsi();
  if (ok && sheet === bg) {
    try { window.google.accounts.id.renderButton(gbox, { type: 'standard', theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'filled_black' : 'filled_blue', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'left', width: 280, locale: getLang() === 'ar' ? 'ar' : 'en' }); }
    catch (e) { fallback.hidden = false; }
    /* if Google rendered nothing within a moment (blocked by the browser), offer the Firebase popup */
    setTimeout(() => { if (sheet === bg && !gbox.childElementCount) fallback.hidden = false; }, 1800);
  } else fallback.hidden = false;
}

/* ---- start ---- */
export function initAuth() {
  if (started) return; started = true;
  const apply = (u) => {
    const had = !!user; user = u || null;
    lsSet(HINT, user ? '1' : null);
    if (user) { closeSignInSheet(); closePop(); }
    paintSlots(); subs.forEach((f) => { try { f(user, had); } catch (e) {} });
  };
  onLang(paintSlots);
  const startWatch = () => DB.watchAuth((u) => apply(u)).catch(() => {});
  if (lsGet(HINT)) {
    /* probably signed in: restore the session quickly; if it turns out signed out, offer One Tap */
    DB.currentUser().then((u) => { if (!u) oneTap(); }).catch(() => {});
    startWatch();
  } else {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 900));
    idle(() => { oneTap(); }, { timeout: 2500 });
    /* also wake the Firebase listener lazily after sign-in happens (the callback path calls it) */
    DB.watchAuth((u) => apply(u)).catch(() => {});
  }
}
