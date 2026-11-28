/* Tiny safe Markdown renderer (DOM nodes only, raw HTML is never interpreted) + code highlighter. */
import { h, icon, bi, copyText, safeUrl, U } from './core.js';

const KW = {
  js: 'const let var function return if else for while of in new class extends import export from async await try catch throw typeof null undefined true false this switch case break continue default',
  java: 'public private protected static final class interface extends implements new return if else for while try catch throw throws void int long boolean double float String this super import package null true false switch case break continue default',
  kotlin: 'fun val var class object interface return if else for while when in is as null true false this super import package override private public internal suspend data sealed companion try catch throw',
  python: 'def class return if elif else for while in not and or is None True False import from as with try except raise pass lambda yield',
  css: '', xml: '', json: 'true false null', text: '',
};
const ALIAS = { javascript: 'js', ts: 'js', typescript: 'js', py: 'python', kt: 'kotlin', html: 'xml', jsonc: 'json', sh: 'text', bash: 'text' };

export function highlight(code, langName) {
  const l = ALIAS[langName] || langName; const frag = document.createDocumentFragment();
  const push = (cls, t) => frag.append(cls ? h('span', { class: cls }, t) : document.createTextNode(t));
  if (l === 'xml') {
    const re = /(<!--[\s\S]*?-->)|(<\/?[A-Za-z][\w.:-]*)|(\s[\w:.-]+)(=)("[^"]*"|'[^']*')|(\/?>)/g; let i = 0, m;
    while ((m = re.exec(code))) {
      if (m.index > i) push('', code.slice(i, m.index));
      if (m[1]) push('tk-c', m[1]); else if (m[2]) push('tk-t', m[2]);
      else if (m[3]) { push('tk-n', m[3]); push('tk-p', m[4]); push('tk-s', m[5]); } else push('tk-t', m[6]);
      i = re.lastIndex;
    }
    push('', code.slice(i)); return frag;
  }
  const kws = new Set((KW[l] || '').split(' ').filter(Boolean));
  const cmt = l === 'python' ? '#[^\\n]*' : l === 'css' ? '\\/\\*[\\s\\S]*?\\*\\/' : '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/';
  const re = new RegExp(`(${cmt})|("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)|(\\b\\d+(?:\\.\\d+)?\\b)|([A-Za-z_@][\\w-]*)`, 'g');
  let i = 0, m;
  while ((m = re.exec(code))) {
    if (m.index > i) push('', code.slice(i, m.index));
    if (m[1]) push('tk-c', m[1]); else if (m[2]) push(l === 'json' && /^\s*:/.test(code.slice(re.lastIndex)) ? 'tk-f' : 'tk-s', m[2]);
    else if (m[3]) push('tk-n', m[3]);
    else if (kws.has(m[4])) push('tk-k', m[4]);
    else if (/^\s*\(/.test(code.slice(re.lastIndex)) && l !== 'css') push('tk-f', m[4]);
    else push('', m[4]);
    i = re.lastIndex;
  }
  push('', code.slice(i)); return frag;
}

export function codeBlock(code, langName = 'text') {
  const pre = h('pre', null, h('code', null, highlight(code, langName)));
  pre.setAttribute('tabindex', '0');
  const btn = h('button', { class: 'copy-btn', type: 'button', onclick: () => copyText(code) }, icon('i-copy'), bi(U.copy));
  return h('div', { class: 'codeblock' }, h('div', { class: 'cb-head' }, h('span', null, langName), btn), pre);
}

function inline(text, parent) {
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)|(\[[^\]]+\]\([^)\s]+\))/g; let i = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > i) parent.append(text.slice(i, m.index));
    const t = m[0];
    if (m[1]) parent.append(h('code', null, t.slice(1, -1)));
    else if (m[2]) parent.append(h('strong', null, t.slice(2, -2)));
    else if (m[3]) parent.append(h('em', null, t.slice(1, -1)));
    else { const mm = t.match(/\[([^\]]+)\]\(([^)\s]+)\)/); const u = safeUrl(mm[2]); parent.append(h('a', { href: u === '#' ? '#' : mm[2], target: '_blank', rel: 'noopener noreferrer' }, mm[1])); }
    i = re.lastIndex;
  }
  if (i < text.length) parent.append(text.slice(i));
}
export function slugify(t) { return t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section'; }

/* returns { node, headings:[{id,text}], words } */
export function renderMarkdown(src) {
  const root = h('div', { class: 'md' }); const headings = []; const used = new Set();
  const lines = src.replace(/\r/g, '').split('\n'); let i = 0, words = 0;
  const para = []; const flush = () => { if (para.length) { const p = h('p'); inline(para.join(' '), p); root.append(p); words += para.join(' ').split(/\s+/).length; para.length = 0; } };
  while (i < lines.length) {
    const ln = lines[i];
    const fence = ln.match(/^```(\w*)/);
    if (fence) { flush(); const buf = []; i++; while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]); i++; root.append(codeBlock(buf.join('\n'), fence[1] || 'text')); words += buf.join(' ').split(/\s+/).length; continue; }
    const hd = ln.match(/^(#{2,3})\s+(.*)$/);
    if (hd) { flush(); let id = slugify(hd[2]); let n = 2; while (used.has(id)) id = slugify(hd[2]) + '-' + n++; used.add(id); const el = h('h' + hd[1].length, { id }); inline(hd[2], el); root.append(el); if (hd[1].length === 2) headings.push({ id, text: hd[2] }); i++; continue; }
    if (/^>\s?/.test(ln)) { flush(); const buf = []; while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, '')); const bq = h('blockquote'); inline(buf.join(' '), bq); root.append(bq); continue; }
    if (/^\s*[-*]\s+/.test(ln) || /^\s*\d+\.\s+/.test(ln)) { flush(); const ord = /^\s*\d+\./.test(ln); const ul = h(ord ? 'ol' : 'ul'); while (i < lines.length && (/^\s*[-*]\s+/.test(lines[i]) || /^\s*\d+\.\s+/.test(lines[i]))) { const li = h('li'); inline(lines[i].replace(/^\s*(?:[-*]|\d+\.)\s+/, ''), li); ul.append(li); i++; } root.append(ul); continue; }
    if (!ln.trim()) { flush(); i++; continue; }
    para.push(ln.trim()); i++;
  }
  flush();
  return { node: root, headings, words };
}
