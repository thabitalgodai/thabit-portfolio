import { h, icon, bi, bindAttr, copyText, U, toast } from './core.js';
export const L = (ar, en) => ({ ar, en });
let uid = 0;
export function field(labelV, control, hintV) {
  const id = 'f' + ++uid; control.id = id;
  return h('div', { class: 'tf' }, h('label', { for: id }, bi(labelV)), control, hintV ? h('small', { class: 'sec-sub' }, bi(hintV)) : null);
}
export function ta(placeholder, { rows = 8, readonly = false, ltr = true } = {}) {
  const el = h('textarea', { class: 'field', rows, spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', readonly: readonly || null });
  if (placeholder) bindAttr(el, 'placeholder', placeholder);
  return el;
}
export function input(type, { value = '', placeholder, ltr = true, ...rest } = {}) {
  const el = h('input', { class: 'field' + (ltr ? ' ltr' : ''), type, value, autocomplete: 'off', spellcheck: 'false', ...rest });
  if (placeholder) bindAttr(el, 'placeholder', placeholder); return el;
}
export function select(options, value) {
  const el = h('select', { class: 'field' }, options.map(([v, lab]) => h('option', { value: v }, typeof lab === 'string' ? lab : bi(lab))));
  if (value != null) el.value = value; return el;
}
export function btn(labelV, fn, { kind = 'ghost', ic, small = true } = {}) {
  return h('button', { type: 'button', class: `btn btn-${kind}${small ? ' btn-sm' : ''}`, onclick: fn }, ic ? icon(ic) : null, bi(labelV));
}
export function copyBtn(getText, cls = 'btn btn-ghost btn-sm') {
  return h('button', { type: 'button', class: cls, onclick: () => { const t = getText(); if (t) copyText(t); } }, icon('i-copy'), bi(U.copy));
}
export function outBox(placeholder, rows = 8) {
  const out = ta(placeholder, { rows, readonly: true });
  const wrap = h('div', { class: 'out-box' }, out);
  return { out, wrap, get value() { return out.value; }, set value(v) { out.value = v; } };
}
export function status() {
  const el = h('div', { class: 'status-line info', role: 'status', 'aria-live': 'polite', hidden: true });
  const set = (cls, ic, msg) => { el.className = 'status-line ' + cls; el.hidden = false; el.replaceChildren(icon(ic), h('span', null, bi(msg))); };
  return { el, ok: (m) => set('ok', 'i-circle-check', m), err: (m) => set('err', 'i-circle-x', m), warn: (m) => set('warn', 'i-triangle-alert', m), info: (m) => set('info', 'i-info', m), hide: () => { el.hidden = true; } };
}
export function note(msgV, kind = '') { return h('div', { class: 'note ' + kind }, icon(kind === 'info' ? 'i-info' : 'i-triangle-alert'), h('span', null, bi(msgV))); }
export function row(...kids) { return h('div', { class: 'row' }, ...kids); }
export function stat(valueText, labelV) { const b = h('b', null, valueText); return { el: h('div', { class: 'stat' }, b, h('span', null, bi(labelV))), set: (v) => { b.textContent = v; } }; }
export function download(name, blobOrText, type = 'text/plain') {
  const b = blobOrText instanceof Blob ? blobOrText : new Blob([blobOrText], { type });
  const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
}
export const NOTHING = L('لا يوجد إدخال بعد.', 'Nothing to process yet.');
