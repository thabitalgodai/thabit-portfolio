import { h, icon, bi, bindAttr, copyText, toast, ROOT, U, clear } from './core.js';
import { L, field, ta, input, select, btn, copyBtn, outBox, status, note, row, stat, download } from './tools-ui.js';
import * as lib from './lib.js';

export const CATS = {
  format: L('تنسيق وفحص', 'Format & validate'), encode: L('ترميز وتجزئة', 'Encode & hash'), text: L('نصوص', 'Text'),
  generate: L('مولّدات', 'Generators'), convert: L('محوّلات', 'Converters'), playground: L('بيئة التجربة', 'Playground'),
};
const byId = (id) => document.getElementById(id);
const dbl = (fn, ms = 120) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

/* ---------- builders ---------- */
function jsonFormatter() {
  const inp = ta(L('الصق JSON هنا', 'Paste JSON here'), { rows: 12 }); const o = outBox(L('الناتج', 'Output'), 12); const st = status();
  const ind = select([['2', L('مسافتان', '2 spaces')], ['4', L('4 مسافات', '4 spaces')], ['tab', 'Tab']], '2'); const sk = h('input', { type: 'checkbox', id: 'sk' });
  const run = (min) => {
    if (!inp.value.trim()) { st.info(L('الصق JSON أولاً.', 'Paste some JSON first.')); o.value = ''; return; }
    try { let v = JSON.parse(inp.value); if (sk.checked) v = lib.sortKeys(v); o.value = min ? JSON.stringify(v) : JSON.stringify(v, null, ind.value === 'tab' ? '\t' : +ind.value); st.ok(min ? L('تم التصغير.', 'Minified.') : L('تم التنسيق.', 'Formatted.')); }
    catch (e) { const i = lib.jsonErrorInfo(inp.value, e); o.value = ''; st.err({ ar: `JSON غير صالح${i.line ? ` (سطر ${i.line}، عمود ${i.col})` : ''}: ${i.message}`, en: `Invalid JSON${i.line ? ` (line ${i.line}, column ${i.col})` : ''}: ${i.message}` }); }
  };
  return h('div', { class: 'tool-shell' },
    h('div', { class: 'tool-grid two' }, field(L('الإدخال', 'Input'), inp), h('div', { class: 'tf' }, h('span', { class: 'lbl' }, bi(L('الناتج', 'Output'))), o.wrap)),
    row(btn(L('تنسيق', 'Format'), () => run(false), { kind: 'primary', ic: 'i-braces' }), btn(L('تصغير', 'Minify'), () => run(true)), field(L('المسافات', 'Indent'), ind), h('label', { class: 'row', for: 'sk' }, sk, bi(L('ترتيب المفاتيح', 'Sort keys'))), copyBtn(() => o.value), btn(U.clear, () => { inp.value = ''; o.value = ''; st.hide(); })), st.el);
}
function jsonValidator() {
  const inp = ta(L('الصق JSON للتحقق منه', 'Paste JSON to validate'), { rows: 12 }); const st = status(); const stats = h('div', { class: 'stats' });
  const run = () => {
    clear(stats); if (!inp.value.trim()) { st.info(L('الصق JSON أولاً.', 'Paste some JSON first.')); return; }
    try { const v = JSON.parse(inp.value); st.ok(L('JSON صالح.', 'Valid JSON.'));
      const type = Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
      for (const [val, lab] of [[type, L('النوع', 'Type')], [String(lib.jsonCount(v)), L('عدد العناصر', 'Nested values')], [String(lib.jsonDepth(v)), L('العمق', 'Depth')], [String(new TextEncoder().encode(inp.value).length), L('البايتات', 'Bytes')]]) stats.append(stat(val, lab).el);
    } catch (e) { const i = lib.jsonErrorInfo(inp.value, e); st.err({ ar: `غير صالح${i.line ? ` عند سطر ${i.line}، عمود ${i.col}` : ''}: ${i.message}`, en: `Invalid${i.line ? ` at line ${i.line}, column ${i.col}` : ''}: ${i.message}` }); }
  };
  return h('div', { class: 'tool-shell' }, field(L('الإدخال', 'Input'), inp), row(btn(L('تحقق', 'Validate'), run, { kind: 'primary', ic: 'i-circle-check' }), btn(U.clear, () => { inp.value = ''; clear(stats); st.hide(); })), st.el, stats);
}
function formatterTool(kind) {
  const ph = { html: L('الصق HTML هنا', 'Paste HTML here'), css: L('الصق CSS هنا', 'Paste CSS here'), js: L('الصق JavaScript هنا', 'Paste JavaScript here') }[kind];
  const inp = ta(ph, { rows: 12 }); const o = outBox(L('الناتج', 'Output'), 12); const st = status();
  const ind = select([['2', L('مسافتان', '2 spaces')], ['4', L('4 مسافات', '4 spaces')], ['tab', 'Tab']], '2');
  const run = (min) => { if (!inp.value.trim()) { st.info(L('الصق الكود أولاً.', 'Paste some code first.')); return; }
    try { const sp = ind.value === 'tab' ? '\t' : ' '.repeat(+ind.value);
      o.value = kind === 'css' ? (min ? lib.cssMinify(inp.value) : lib.cssFormat(inp.value, sp)) : kind === 'html' ? lib.htmlFormat(inp.value, sp) : lib.jsFormat(inp.value, sp);
      st.ok(min ? L('تم التصغير.', 'Minified.') : L('تم التنسيق.', 'Formatted.')); } catch (e) { st.err({ ar: 'تعذّر معالجة الكود: ' + e.message, en: 'Could not process the code: ' + e.message }); } };
  return h('div', { class: 'tool-shell' },
    kind === 'js' ? note(L('منسّق أساسي يعتمد على إعادة ترتيب المسافات والأسطر، ولا يحلّل الكود كمحلّل JavaScript كامل. راجع الناتج قبل استخدامه.', 'A basic formatter that re-flows whitespace and line breaks. It is not a full JavaScript parser. Review the output before using it.'), 'info') : null,
    h('div', { class: 'tool-grid two' }, field(L('الإدخال', 'Input'), inp), h('div', { class: 'tf' }, h('span', { class: 'lbl' }, bi(L('الناتج', 'Output'))), o.wrap)),
    row(btn(L('تنسيق', 'Format'), () => run(false), { kind: 'primary', ic: 'i-align-left' }), kind === 'css' ? btn(L('تصغير', 'Minify'), () => run(true)) : null, field(L('المسافات', 'Indent'), ind), copyBtn(() => o.value), btn(U.clear, () => { inp.value = ''; o.value = ''; st.hide(); })), st.el);
}
function base64Tool() {
  const inp = ta(L('النص أو سلسلة Base64', 'Text or Base64 string'), { rows: 8 }); const o = outBox(L('الناتج', 'Output'), 8); const st = status(); const us = h('input', { type: 'checkbox', id: 'us' });
  return h('div', { class: 'tool-shell' }, h('div', { class: 'tool-grid two' }, field(L('الإدخال', 'Input'), inp), h('div', { class: 'tf' }, h('span', { class: 'lbl' }, bi(L('الناتج', 'Output'))), o.wrap)),
    row(btn(L('ترميز', 'Encode'), () => { o.value = lib.b64enc(inp.value, us.checked); st.ok(L('تم الترميز (UTF-8).', 'Encoded (UTF-8).')); }, { kind: 'primary', ic: 'i-binary' }),
      btn(L('فك الترميز', 'Decode'), () => { try { o.value = lib.b64dec(inp.value); st.ok(L('تم فك الترميز.', 'Decoded.')); } catch (e) { o.value = ''; st.err(L('سلسلة Base64 غير صالحة أو لا تمثل نص UTF-8.', 'Not valid Base64, or it does not decode to UTF-8 text.')); } }),
      h('label', { class: 'row', for: 'us' }, us, bi(L('صيغة آمنة للروابط (URL-safe)', 'URL-safe variant'))), copyBtn(() => o.value), btn(U.clear, () => { inp.value = ''; o.value = ''; st.hide(); })), st.el,
    note(L('Base64 ترميز وليس تشفيراً. أي شخص يستطيع فكه.', 'Base64 is an encoding, not encryption. Anyone can decode it.'), 'info'));
}
function urlTool() {
  const inp = ta(L('نص أو رابط', 'Text or URL'), { rows: 6 }); const o = outBox(L('الناتج', 'Output'), 6); const st = status();
  const mode = select([['c', L('جزء من رابط (encodeURIComponent)', 'URL component (encodeURIComponent)')], ['f', L('رابط كامل (encodeURI)', 'Full URL (encodeURI)')]], 'c');
  return h('div', { class: 'tool-shell' }, field(L('نوع الترميز', 'Mode'), mode), h('div', { class: 'tool-grid two' }, field(L('الإدخال', 'Input'), inp), h('div', { class: 'tf' }, h('span', { class: 'lbl' }, bi(L('الناتج', 'Output'))), o.wrap)),
    row(btn(L('ترميز', 'Encode'), () => { o.value = mode.value === 'c' ? encodeURIComponent(inp.value) : encodeURI(inp.value); st.ok(L('تم الترميز.', 'Encoded.')); }, { kind: 'primary', ic: 'i-link-2' }),
      btn(L('فك الترميز', 'Decode'), () => { try { o.value = mode.value === 'c' ? decodeURIComponent(inp.value) : decodeURI(inp.value); st.ok(L('تم فك الترميز.', 'Decoded.')); } catch (e) { o.value = ''; st.err(L('نص مرمّز غير صالح (تسلسل % خاطئ).', 'Invalid encoded text (bad % sequence).')); } }),
      copyBtn(() => o.value), btn(U.clear, () => { inp.value = ''; o.value = ''; st.hide(); })), st.el);
}
function textCounter() {
  const inp = ta(L('اكتب أو الصق نصاً', 'Type or paste text'), { rows: 10 }); const S = { c: stat('0', L('الأحرف', 'Characters')), n: stat('0', L('بدون مسافات', 'No spaces')), l: stat('0', L('الأسطر', 'Lines')), p: stat('0', L('الفقرات', 'Paragraphs')), s: stat('0', L('الجمل', 'Sentences')), b: stat('0', L('بايت UTF-8', 'UTF-8 bytes')) };
  const upd = () => { const t = inp.value; S.c.set([...t].length); S.n.set([...t.replace(/\s/g, '')].length); S.l.set(t ? t.split('\n').length : 0); S.p.set(t.trim() ? t.trim().split(/\n\s*\n/).length : 0); S.s.set(t.trim() ? (t.match(/[^.!?؟…]+[.!?؟…]*/g) || []).filter((x) => x.trim()).length : 0); S.b.set(new TextEncoder().encode(t).length); };
  inp.addEventListener('input', upd);
  return h('div', { class: 'tool-shell' }, field(L('النص', 'Text'), inp), h('div', { class: 'stats' }, Object.values(S).map((x) => x.el)), row(btn(U.clear, () => { inp.value = ''; upd(); })));
}
function wordCounter() {
  const inp = ta(L('اكتب أو الصق نصاً', 'Type or paste text'), { rows: 10 }); const S = { w: stat('0', L('الكلمات', 'Words')), u: stat('0', L('كلمات فريدة', 'Unique words')), a: stat('0', L('متوسط طول الكلمة', 'Avg. word length')), r: stat('0', L('وقت القراءة (دقيقة)', 'Reading time (min)')) }; const top = h('div', { class: 'chips' });
  const upd = () => { const w = lib.words(inp.value); const lw = w.map((x) => x.toLowerCase()); S.w.set(w.length); S.u.set(new Set(lw).size); S.a.set(w.length ? (w.join('').length / w.length).toFixed(1) : '0'); S.r.set(w.length ? Math.max(1, Math.round(w.length / 200)) : 0);
    clear(top); const f = {}; lw.forEach((x) => { if (x.length > 2) f[x] = (f[x] || 0) + 1; }); Object.entries(f).sort((a, b) => b[1] - a[1]).slice(0, 10).forEach(([k, v]) => top.append(h('span', { class: 'chip' }, `${k} × ${v}`))); };
  inp.addEventListener('input', upd);
  return h('div', { class: 'tool-shell' }, field(L('النص', 'Text'), inp), h('div', { class: 'stats' }, Object.values(S).map((x) => x.el)), h('div', { class: 'tf' }, h('span', { class: 'lbl' }, bi(L('أكثر الكلمات تكراراً', 'Most frequent words'))), top), row(btn(U.clear, () => { inp.value = ''; upd(); })),
    note(L('وقت القراءة تقدير تقريبي بسرعة 200 كلمة في الدقيقة.', 'Reading time is a rough estimate at 200 words per minute.'), 'info'));
}
function caseConverter() {
  const inp = ta(L('اكتب نصاً إنجليزياً (الحروف العربية ليس لها حالة)', 'Type text (Arabic letters have no case)'), { rows: 6 }); const o = outBox(L('الناتج', 'Output'), 6);
  const defs = [['upper', 'UPPERCASE'], ['lower', 'lowercase'], ['title', 'Title Case'], ['sentence', 'Sentence case'], ['camel', 'camelCase'], ['pascal', 'PascalCase'], ['snake', 'snake_case'], ['kebab', 'kebab-case'], ['constant', 'CONSTANT_CASE']];
  return h('div', { class: 'tool-shell' }, field(L('الإدخال', 'Input'), inp), h('div', { class: 'row' }, defs.map(([k, lab]) => h('button', { type: 'button', class: 'btn btn-ghost btn-sm mono', onclick: () => { o.value = lib.cases[k](inp.value); } }, lab))), h('div', { class: 'tf' }, h('span', { class: 'lbl' }, bi(L('الناتج', 'Output'))), o.wrap), row(copyBtn(() => o.value), btn(U.clear, () => { inp.value = ''; o.value = ''; })));
}
function passwordGen() {
  const len = h('input', { type: 'range', min: '8', max: '64', value: '20', class: 'field' }); const lenV = h('b', { class: 'mono' }, '20'); const out = input('text', { readonly: 'readonly' }); const ent = h('span', { class: 'chip' }); const st = status();
  const opts = { lower: ['abcdefghijklmnopqrstuvwxyz', L('أحرف صغيرة', 'Lowercase')], upper: ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', L('أحرف كبيرة', 'Uppercase')], digits: ['0123456789', L('أرقام', 'Digits')], symbols: ['!@#$%^&*()-_=+[]{};:,.?', L('رموز', 'Symbols')] }; const chk = {};
  const boxes = Object.entries(opts).map(([k, [, lab]]) => { chk[k] = h('input', { type: 'checkbox', checked: true, id: 'pg' + k }); return h('label', { class: 'row', for: 'pg' + k }, chk[k], bi(lab)); });
  const amb = h('input', { type: 'checkbox', id: 'pgamb' });
  const gen = () => { let sets = Object.entries(opts).filter(([k]) => chk[k].checked).map(([, [s]]) => s); if (amb.checked) sets = sets.map((s) => s.replace(/[O0Il1|]/g, ''));
    if (!sets.length) { st.err(L('اختر نوعاً واحداً على الأقل.', 'Select at least one character type.')); out.value = ''; return; } st.hide();
    out.value = lib.genPassword(+len.value, sets); const bits = Math.round(+len.value * Math.log2(sets.join('').length)); ent.textContent = `≈ ${bits} bit`; };
  len.addEventListener('input', () => { lenV.textContent = len.value; gen(); }); boxes.forEach((b) => b.addEventListener('change', gen)); amb.addEventListener('change', gen);
  setTimeout(gen);
  return h('div', { class: 'tool-shell' }, field(L('كلمة المرور', 'Password'), out), row(btn(L('توليد', 'Generate'), gen, { kind: 'primary', ic: 'i-refresh-cw' }), copyBtn(() => out.value), ent),
    h('div', { class: 'tf' }, h('label', { for: 'pglen' }, bi(L('الطول', 'Length')), ' ', lenV), (len.id = 'pglen', len)), h('div', { class: 'row' }, boxes, h('label', { class: 'row', for: 'pgamb' }, amb, bi(L('استبعاد الأحرف المتشابهة', 'Exclude look-alike characters')))), st.el,
    note(L('تُولَّد كلمات المرور محلياً باستخدام crypto.getRandomValues، ولا تُرسل ولا تُخزَّن.', 'Passwords are generated locally with crypto.getRandomValues and are never sent or stored.'), 'info'));
}
function passwordStrength() {
  const pw = input('password', { autocomplete: 'off' }); const meter = h('div', { class: 'meter', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '4' }, h('i')); const label = h('b'); const list = h('ul', { class: 'checklist' });
  const NAMES = [L('—', '—'), L('ضعيفة', 'Weak'), L('متوسطة', 'Fair'), L('جيدة', 'Good'), L('قوية', 'Strong')]; const CH = { length12: L('12 حرفاً أو أكثر', '12+ characters'), lower: L('أحرف صغيرة', 'Lowercase letters'), upper: L('أحرف كبيرة', 'Uppercase letters'), digit: L('أرقام', 'Digits'), symbol: L('رموز', 'Symbols'), notCommon: L('لا تحتوي نمطاً شائعاً', 'No common password pattern'), noRepeat: L('لا تكرار متتالٍ', 'No repeated runs'), noSeq: L('لا تسلسلات لوحة مفاتيح', 'No keyboard sequences') };
  const show = h('button', { type: 'button', class: 'btn btn-ghost btn-sm', onclick: () => { pw.type = pw.type === 'password' ? 'text' : 'password'; } }, icon('i-eye'), bi(L('إظهار/إخفاء', 'Show / hide')));
  const upd = () => { const r = lib.strength(pw.value); meter.className = 'meter lv' + r.level; meter.firstChild.style.width = r.level * 25 + '%'; meter.setAttribute('aria-valuenow', r.level); clear(label).append(bi(NAMES[r.level]), r.bits ? ` · ≈ ${r.bits} bit` : '');
    clear(list); Object.entries(r.checks).forEach(([k, v]) => list.append(h('li', null, icon(v ? 'i-circle-check' : 'i-circle-x'), h('span', null, bi(CH[k]), ' ', h('span', { class: 'sr-only' }, bi(v ? L('(متحقق)', '(met)') : L('(غير متحقق)', '(not met)'))))))); };
  pw.addEventListener('input', upd); upd();
  return h('div', { class: 'tool-shell' }, field(L('كلمة المرور', 'Password'), pw), row(show, btn(U.clear, () => { pw.value = ''; upd(); })), meter, h('div', null, label), list,
    note(L('تقدير تقريبي فقط ولا يضمن الأمان. الفحص يتم داخل المتصفح ولا تُرسل كلمة المرور ولا تُخزَّن. لا تُدخل كلمة مرور حساب حقيقي في أي أداة إن لم تكن مطمئناً.', 'A rough estimate that does not guarantee security. Checking happens in your browser and the password is never sent or stored. Do not type a real account password into any tool unless you are comfortable doing so.'), 'info'));
}
function hashTool() {
  const inp = ta(L('النص المراد تجزئته', 'Text to hash'), { rows: 6 }); const file = h('input', { type: 'file', class: 'field', id: 'hf' }); const res = h('div', { class: 'kv' }); const st = status(); const cmp = input('text', { placeholder: L('قارن مع تجزئة متوقعة (اختياري)', 'Compare with an expected hash (optional)') }); let last = {};
  const ALG = [['SHA-256', 'SHA-256'], ['SHA-384', 'SHA-384'], ['SHA-512', 'SHA-512'], ['SHA-1', 'SHA-1']];
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const run = async () => { try { const f = file.files[0]; const data = f ? await f.arrayBuffer() : new TextEncoder().encode(inp.value); last = {}; clear(res);
      for (const [n, lab] of ALG) { const v = hex(await crypto.subtle.digest(n, data)); last[n] = v; res.append(h('div', { class: 'kvr' }, h('span', { class: 'lbl' }, lab), input('text', { value: v, readonly: 'readonly' }), btn(U.copy, () => copyText(v), { ic: 'i-copy' }))); }
      st.ok(f ? { ar: `تمت تجزئة الملف (${f.size} بايت).`, en: `Hashed the file (${f.size} bytes).` } : L('تمت التجزئة.', 'Hashed.')); check(); } catch (e) { st.err(L('تعذّر الحساب: ' + e.message, 'Could not compute: ' + e.message)); } };
  const check = () => { const x = cmp.value.trim().toLowerCase(); if (!x || !Object.keys(last).length) return; const m = Object.entries(last).find(([, v]) => v === x); m ? st.ok({ ar: `التجزئة تطابق ${m[0]}.`, en: `Hash matches ${m[0]}.` }) : st.warn(L('لا تطابق أي خوارزمية.', 'No algorithm matches.')); };
  cmp.addEventListener('input', check);
  return h('div', { class: 'tool-shell' }, field(L('النص', 'Text'), inp), field(L('أو اختر ملفاً (يُعالج محلياً)', 'Or choose a file (processed locally)'), file), row(btn(L('احسب التجزئة', 'Compute hashes'), run, { kind: 'primary', ic: 'i-hash' }), btn(U.clear, () => { inp.value = ''; file.value = ''; clear(res); st.hide(); last = {}; })), res, cmp, st.el,
    note(L('SHA-1 ضعيفة ضد التصادم وتُعرض للتوافق فقط، لا تستخدمها للحماية. خوارزمية MD5 غير مدعومة في Web Crypto وغير مناسبة للحماية أيضاً.', 'SHA-1 is weak against collisions and is shown for compatibility only; do not use it for security. MD5 is not supported by Web Crypto and is unsuitable for security as well.')),
    note(L('التجزئة (Hashing) اتجاه واحد لا يمكن عكسه ويُستخدم للتحقق من سلامة البيانات. التشفير (Encryption) ثنائي الاتجاه ويُفك بمفتاح. لتخزين كلمات المرور استخدم خوارزميات مخصصة مثل Argon2 أو bcrypt وليس SHA مباشرة.', 'Hashing is one-way and cannot be reversed; it verifies integrity. Encryption is two-way and is undone with a key. To store passwords use a dedicated algorithm such as Argon2 or bcrypt, not a plain SHA hash.'), 'info'));
}
function kvRows(defs) { // defs: [label, getter] -> rows with copy
  const inputs = defs.map(([lab]) => input('text', { readonly: 'readonly' }));
  return { el: h('div', { class: 'kv' }, defs.map(([lab], i) => h('div', { class: 'kvr' }, h('span', { class: 'lbl' }, lab), inputs[i], btn(U.copy, () => inputs[i].value && copyText(inputs[i].value), { ic: 'i-copy' })))), set: (c) => defs.forEach(([, g], i) => { inputs[i].value = c ? g(c) : ''; }) };
}
const colorDefs = [['HEX', (c) => lib.toHex(c)], ['RGB', (c) => `rgb(${c.r}, ${c.g}, ${c.b})`], ['HSL', (c) => { const x = lib.rgbToHsl(c); return `hsl(${x.h}, ${x.s}%, ${x.l}%)`; }], ['CMYK', (c) => { const x = lib.toCmyk(c); return `cmyk(${x.c}%, ${x.m}%, ${x.y}%, ${x.k}%)`; }]];
function colorConverter() {
  const pick = h('input', { type: 'color', value: '#2f6bff', 'aria-label': 'Color', class: 'field' }); const sw = h('div', { class: 'swatch' }); const kv = kvRows(colorDefs); const con = h('div', { class: 'stats' }); const shades = h('div', { class: 'row' });
  const upd = () => { const c = lib.parseColor(pick.value); sw.style.background = pick.value; kv.set(c); clear(con);
    for (const [bg, lab] of [[{ r: 255, g: 255, b: 255 }, L('على الأبيض', 'On white')], [{ r: 0, g: 0, b: 0 }, L('على الأسود', 'On black')]]) { const r = lib.contrast(c, bg); const s = stat(r.toFixed(2) + ':1', lab); const lv = r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA Large' : (document.documentElement.lang === 'ar' ? 'فشل' : 'Fail'); s.el.append(h('b', { class: 'chip' }, lv)); con.append(s.el); }
    clear(shades); const hsl = lib.rgbToHsl(c); [92, 84, 72, 60, 50, 40, 30, 20, 12].forEach((l) => { const hex = lib.toHex(lib.hslToRgb(hsl.h, hsl.s, l)); const b = h('button', { type: 'button', class: 'btn btn-ghost btn-sm mono', onclick: () => { pick.value = hex; upd(); } }, hex); b.style.borderInlineStartWidth = '1.2rem'; b.style.borderInlineStartColor = hex; shades.append(b); }); };
  pick.addEventListener('input', upd); setTimeout(upd);
  return h('div', { class: 'tool-shell' }, h('div', { class: 'tool-grid two' }, h('div', { class: 'tool-shell' }, field(L('اختر لوناً', 'Pick a color'), pick), sw), h('div', { class: 'tool-shell' }, kv.el)), h('div', { class: 'tf' }, h('span', { class: 'lbl' }, bi(L('التباين (WCAG)', 'Contrast (WCAG)'))), con), h('div', { class: 'tf' }, h('span', { class: 'lbl' }, bi(L('درجات من نفس اللون (اضغط للاختيار)', 'Shades of this color (click to select)'))), shades));
}
function hexRgbHsl() {
  const inp = input('text', { placeholder: L('مثال: #2f6bff أو rgb(47,107,255) أو hsl(222,100%,59%)', 'e.g. #2f6bff, rgb(47,107,255) or hsl(222,100%,59%)') }); const kv = kvRows(colorDefs.slice(0, 3)); const sw = h('div', { class: 'swatch' }); const st = status();
  const upd = () => { if (!inp.value.trim()) { st.hide(); kv.set(null); sw.style.background = 'transparent'; return; } const c = lib.parseColor(inp.value); if (!c) { st.err(L('صيغة لون غير مدعومة. استخدم HEX أو rgb() أو hsl().', 'Unsupported color format. Use HEX, rgb() or hsl().')); kv.set(null); return; } st.hide(); kv.set(c); sw.style.background = lib.toHex(c); };
  inp.addEventListener('input', upd);
  return h('div', { class: 'tool-shell' }, field(L('اللون', 'Color'), inp), st.el, h('div', { class: 'tool-grid two' }, kv.el, sw));
}
function timestampTool() {
  const t = input('text', { placeholder: L('مثال: 1764300000 أو 1764300000000', 'e.g. 1764300000 or 1764300000000') }); const unit = select([['auto', L('تلقائي', 'Auto')], ['s', L('ثوانٍ', 'Seconds')], ['ms', L('مللي ثانية', 'Milliseconds')]], 'auto'); const kv = kvRows([[L('UTC (ISO 8601)', 'UTC (ISO 8601)'), (d) => d.toISOString()], [L('محلي', 'Local'), (d) => d.toString()], ['RFC 2822', (d) => d.toUTCString()], [L('ثوانٍ', 'Seconds'), (d) => String(Math.floor(d.getTime() / 1000))], [L('مللي ثانية', 'Milliseconds'), (d) => String(d.getTime())]]); const st = status(); const dt = h('input', { type: 'datetime-local', class: 'field ltr' });
  const fromT = () => { const v = t.value.trim(); if (!v) { kv.set(null); st.hide(); return; } if (!/^-?\d+(\.\d+)?$/.test(v)) { st.err(L('أدخل رقماً صحيحاً.', 'Enter a number.')); kv.set(null); return; } let n = Number(v); const ms = unit.value === 'ms' || (unit.value === 'auto' && Math.abs(n) >= 1e11); const d = lib.fmtTs(ms ? n : n * 1000); if (!d) { st.err(L('قيمة خارج النطاق.', 'Value out of range.')); kv.set(null); return; } st.ok({ ar: `تم التفسير كـ ${ms ? 'مللي ثانية' : 'ثوانٍ'}.`, en: `Interpreted as ${ms ? 'milliseconds' : 'seconds'}.` }); kv.set(d); };
  t.addEventListener('input', fromT); unit.addEventListener('change', fromT);
  dt.addEventListener('input', () => { if (!dt.value) return; const d = new Date(dt.value); if (isNaN(d)) return; t.value = String(Math.floor(d.getTime() / 1000)); unit.value = 's'; fromT(); });
  return h('div', { class: 'tool-shell' }, h('div', { class: 'tool-grid two' }, field(L('الطابع الزمني (Unix)', 'Unix timestamp'), t), field(L('الوحدة', 'Unit'), unit)), row(btn(L('الآن', 'Now'), () => { t.value = String(Math.floor(Date.now() / 1000)); unit.value = 's'; fromT(); }, { kind: 'primary', ic: 'i-clock' })), st.el, kv.el, field(L('أو اختر تاريخاً ووقتاً (بتوقيتك المحلي)', 'Or pick a date and time (your local time)'), dt));
}
function diffTool() {
  const a = ta(L('النص الأصلي', 'Original text'), { rows: 9 }); const b = ta(L('النص الجديد', 'Changed text'), { rows: 9 }); const out = h('div', { class: 'diff', role: 'region', tabindex: '0' }); const st = status(); const iw = h('input', { type: 'checkbox', id: 'diw' }); const ic = h('input', { type: 'checkbox', id: 'dic' });
  const run = () => { const norm = (s) => s.split('\n').map((x) => { if (iw.checked) x = x.trim().replace(/\s+/g, ' '); if (ic.checked) x = x.toLowerCase(); return x; }).join('\n'); try { const d = lib.lineDiff(norm(a.value), norm(b.value)); clear(out); let ad = 0, de = 0; d.forEach(([k, l]) => { if (k === 'add') ad++; if (k === 'del') de++; out.append(h('div', { class: k }, (k === 'add' ? '+ ' : k === 'del' ? '− ' : '  ') + l)); });
      ad || de ? st.warn({ ar: `${ad} سطر مضاف، ${de} سطر محذوف.`, en: `${ad} line(s) added, ${de} removed.` }) : st.ok(L('النصان متطابقان.', 'The texts are identical.')); } catch (e) { st.err(L('النصان كبيران جداً للمقارنة.', 'The texts are too large to compare.')); } };
  return h('div', { class: 'tool-shell' }, h('div', { class: 'tool-grid two' }, field(L('الأصلي', 'Original'), a), field(L('الجديد', 'Changed'), b)), row(btn(L('قارن', 'Compare'), run, { kind: 'primary', ic: 'i-diff' }), h('label', { class: 'row', for: 'diw' }, iw, bi(L('تجاهل المسافات', 'Ignore whitespace'))), h('label', { class: 'row', for: 'dic' }, ic, bi(L('تجاهل حالة الأحرف', 'Ignore case'))), btn(U.clear, () => { a.value = ''; b.value = ''; clear(out); st.hide(); })), st.el, out, note(L('الفرق يُحسب على مستوى الأسطر. السطر المضاف يبدأ بـ + والمحذوف بـ −.', 'The diff is line-based. Added lines start with + and removed lines with −.'), 'info'));
}
function uuidTool() {
  const n = input('number', { value: '5', min: '1', max: '100' }); const out = outBox(L('المعرّفات', 'Identifiers'), 8); const up = h('input', { type: 'checkbox', id: 'uup' }); const nh = h('input', { type: 'checkbox', id: 'unh' });
  const v4 = () => (crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)));
  const gen = () => { const c = Math.min(100, Math.max(1, parseInt(n.value, 10) || 1)); out.value = Array.from({ length: c }, () => { let u = v4(); if (nh.checked) u = u.replace(/-/g, ''); if (up.checked) u = u.toUpperCase(); return u; }).join('\n'); };
  setTimeout(gen);
  return h('div', { class: 'tool-shell' }, row(field(L('العدد (1-100)', 'Count (1-100)'), n), h('label', { class: 'row', for: 'uup' }, up, bi(L('أحرف كبيرة', 'Uppercase'))), h('label', { class: 'row', for: 'unh' }, nh, bi(L('بدون شرطات', 'No hyphens')))), row(btn(L('توليد', 'Generate'), gen, { kind: 'primary', ic: 'i-dices' }), copyBtn(() => out.value)), out.wrap, note(L('UUID الإصدار 4 عشوائي ويُولَّد محلياً.', 'Version 4 UUIDs are random and generated locally.'), 'info'));
}
function qrTool() {
  const inp = ta(L('نص أو رابط لتحويله إلى QR', 'Text or URL to encode as QR'), { rows: 4 }); const ec = select([['L', 'L (7%)'], ['M', 'M (15%)'], ['Q', 'Q (25%)'], ['H', 'H (30%)']], 'M'); const st = status(); const box = h('div'); let canvas = null;
  const gen = () => { clear(box); canvas = null; if (!inp.value) { st.info(L('اكتب نصاً أولاً.', 'Enter some text first.')); return; }
    try { if (!window.qrcode) throw new Error('lib'); window.qrcode.stringToBytes = (s) => Array.from(new TextEncoder().encode(s)); const q = window.qrcode(0, ec.value); q.addData(inp.value, 'Byte'); q.make(); const n = q.getModuleCount(), cell = 8, mar = 4; canvas = document.createElement('canvas'); canvas.width = canvas.height = (n + mar * 2) * cell; const g = canvas.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); g.fillStyle = '#000'; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect((c + mar) * cell, (r + mar) * cell, cell, cell);
      const img = h('img', { alt: 'QR code', width: canvas.width, height: canvas.height }); img.src = canvas.toDataURL('image/png'); box.append(h('div', { class: 'qr-box' }, img)); st.ok(L('تم إنشاء الرمز.', 'QR code generated.')); }
    catch (e) { st.err(e.message === 'lib' ? L('تعذّر تحميل مكتبة QR.', 'The QR library failed to load.') : L('النص طويل جداً لرمز QR بمستوى التصحيح المحدد.', 'The text is too long for a QR code at this error-correction level.')); } };
  return h('div', { class: 'tool-shell' }, field(L('المحتوى', 'Content'), inp), row(field(L('مستوى تصحيح الخطأ', 'Error correction'), ec), btn(L('إنشاء', 'Generate'), gen, { kind: 'primary', ic: 'i-qr-code' }), btn(L('تنزيل PNG', 'Download PNG'), () => canvas && canvas.toBlob((b) => download('qr.png', b)), { ic: 'i-download' }), btn(U.clear, () => { inp.value = ''; clear(box); st.hide(); canvas = null; })), st.el, box, note(L('يُنشأ الرمز داخل المتصفح باستخدام مكتبة qrcode-generator (رخصة MIT). لا يُرسل النص إلى أي جهة.', 'The code is generated in your browser with the qrcode-generator library (MIT). The text is not sent anywhere.'), 'info'));
}
function textUtils() {
  const inp = ta(L('النص', 'Text'), { rows: 8 }); const o = outBox(L('الناتج', 'Output'), 8);
  const T = [[L('Slug (رابط)', 'Slugify'), lib.slugify], [L('عكس النص', 'Reverse text'), (s) => [...s].reverse().join('')], [L('عكس ترتيب الأسطر', 'Reverse lines'), (s) => s.split('\n').reverse().join('\n')], [L('ترتيب الأسطر A-Z', 'Sort lines A-Z'), (s) => s.split('\n').sort((a, b) => a.localeCompare(b)).join('\n')], [L('ترتيب الأسطر Z-A', 'Sort lines Z-A'), (s) => s.split('\n').sort((a, b) => b.localeCompare(a)).join('\n')], [L('حذف الأسطر المكررة', 'Remove duplicate lines'), (s) => [...new Set(s.split('\n'))].join('\n')], [L('حذف الأسطر الفارغة', 'Remove empty lines'), (s) => s.split('\n').filter((x) => x.trim()).join('\n')], [L('قص المسافات', 'Trim lines'), (s) => s.split('\n').map((x) => x.trim()).join('\n')], [L('ترقيم الأسطر', 'Number lines'), (s) => s.split('\n').map((x, i) => `${i + 1}. ${x}`).join('\n')], [L('تهريب HTML', 'Escape HTML'), lib.escapeHtml], [L('إلغاء تهريب HTML', 'Unescape HTML'), lib.unescapeHtml]];
  return h('div', { class: 'tool-shell' }, field(L('الإدخال', 'Input'), inp), h('div', { class: 'row' }, T.map(([lab, fn]) => btn(lab, () => { o.value = fn(inp.value); }))), h('div', { class: 'tf' }, h('span', { class: 'lbl' }, bi(L('الناتج', 'Output'))), o.wrap), row(copyBtn(() => o.value), btn(U.clear, () => { inp.value = ''; o.value = ''; })));
}
function playground() {
  const code = { html: '<h1 id="t">Hello</h1>\n<button id="b">Click me</button>', css: 'body{font-family:system-ui;padding:1rem}\nh1{color:#2f6bff}', js: 'document.getElementById("b").onclick = () => {\n  document.getElementById("t").textContent = "Clicked!";\n  console.log("button clicked");\n};' };
  let cur = 'html'; const ed = ta(null, { rows: 14 }); ed.value = code.html; const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const tabBtns = Object.keys(code).map((k) => h('button', { type: 'button', role: 'tab', 'aria-selected': k === cur ? 'true' : 'false', onclick: () => { code[cur] = ed.value; cur = k; ed.value = code[k]; tabBtns.forEach((b) => b.setAttribute('aria-selected', b.dataset.k === k)); } }, k.toUpperCase())); tabBtns.forEach((b, i) => { b.dataset.k = Object.keys(code)[i]; tabs.append(b); });
  const frame = h('iframe', { title: 'Preview', sandbox: 'allow-scripts', src: ROOT + 'tools/sandbox/frame.html', referrerpolicy: 'no-referrer', loading: 'lazy' }); const cons = h('pre', { class: 'diff', tabindex: '0', 'aria-live': 'polite' }); cons.style.minHeight = '5rem'; cons.style.margin = '0'; let ready = false;
  const run = () => { code[cur] = ed.value; clear(cons); const send = () => frame.contentWindow.postMessage({ type: 'run', html: code.html, css: code.css, js: code.js }, '*'); ready ? send() : frame.addEventListener('load', () => setTimeout(send, 50), { once: true }); };
  addEventListener('message', (e) => { if (e.source !== frame.contentWindow || !e.data) return; if (e.data.type === 'ready') ready = true; if (e.data.type === 'log') cons.append(document.createTextNode(String(e.data.text).slice(0, 2000) + '\n')); });
  return h('div', { class: 'tool-shell' }, note(L('يُنفَّذ الكود داخل iframe معزول (sandbox بلا allow-same-origin) وفي صفحة سياسة CSP الخاصة بها تمنع الاتصال بالشبكة. العزل يقلل المخاطر لكنه ليس ضماناً مطلقاً، فلا تشغّل كوداً لا تثق به.', 'Code runs in a sandboxed iframe (no allow-same-origin) inside a page whose own CSP blocks network access. Isolation reduces risk but is not an absolute guarantee, so do not run code you do not trust.')),
    h('div', { class: 'pg' }, h('div', { class: 'tf' }, tabs, ed, row(btn(L('تشغيل', 'Run'), run, { kind: 'primary', ic: 'i-play' }), btn(U.clear, () => { code.html = code.css = code.js = ''; ed.value = ''; clear(cons); }))), h('div', { class: 'tf' }, h('span', { class: 'lbl' }, bi(L('المعاينة', 'Preview'))), frame, h('span', { class: 'lbl' }, 'Console'), cons)));
}

export const TOOLS = [
  { id: 'json-formatter', cat: 'format', icon: 'i-braces', title: L('منسّق JSON', 'JSON Formatter'), desc: L('تنسيق JSON وتصغيره وترتيب مفاتيحه.', 'Format, minify and sort JSON.'), build: jsonFormatter },
  { id: 'json-validator', cat: 'format', icon: 'i-circle-check', title: L('فاحص JSON', 'JSON Validator'), desc: L('تحقق من صحة JSON مع موضع الخطأ.', 'Validate JSON and see where an error is.'), build: jsonValidator },
  { id: 'html-formatter', cat: 'format', icon: 'i-code-xml', title: L('منسّق HTML', 'HTML Formatter'), desc: L('ترتيب HTML بمسافات متناسقة.', 'Indent HTML consistently.'), build: () => formatterTool('html') },
  { id: 'css-formatter', cat: 'format', icon: 'i-palette', title: L('منسّق CSS', 'CSS Formatter'), desc: L('تنسيق CSS أو تصغيره.', 'Beautify or minify CSS.'), build: () => formatterTool('css') },
  { id: 'js-formatter', cat: 'format', icon: 'i-file-code', title: L('منسّق JavaScript', 'JavaScript Formatter'), desc: L('تنسيق أساسي لكود JavaScript.', 'Basic JavaScript formatting.'), build: () => formatterTool('js') },
  { id: 'base64', cat: 'encode', icon: 'i-binary', title: L('Base64 ترميز وفك', 'Base64 Encode / Decode'), desc: L('ترميز النص إلى Base64 وفكه (يدعم العربية).', 'Encode and decode Base64 (Arabic-safe).'), build: base64Tool },
  { id: 'url-codec', cat: 'encode', icon: 'i-link-2', title: L('ترميز الروابط URL', 'URL Encode / Decode'), desc: L('ترميز النصوص للروابط وفكها.', 'Percent-encode and decode text for URLs.'), build: urlTool },
  { id: 'hash', cat: 'encode', icon: 'i-hash', title: L('مولّد التجزئة', 'Hash Generator'), desc: L('SHA-256 وSHA-384 وSHA-512 عبر Web Crypto.', 'SHA-256, SHA-384, SHA-512 via Web Crypto.'), build: hashTool },
  { id: 'text-counter', cat: 'text', icon: 'i-type', title: L('عدّاد النص', 'Text Counter'), desc: L('الأحرف والأسطر والفقرات والبايتات.', 'Characters, lines, paragraphs and bytes.'), build: textCounter },
  { id: 'word-counter', cat: 'text', icon: 'i-text-cursor-input', title: L('عدّاد الكلمات', 'Word Counter'), desc: L('الكلمات ووقت القراءة وأكثرها تكراراً.', 'Words, reading time and frequent words.'), build: wordCounter },
  { id: 'case-converter', cat: 'text', icon: 'i-case-sensitive', title: L('محوّل حالة الأحرف', 'Case Converter'), desc: L('camelCase وsnake_case وغيرها.', 'camelCase, snake_case and more.'), build: caseConverter },
  { id: 'text-utils', cat: 'text', icon: 'i-shuffle', title: L('أدوات تحويل النصوص', 'Text Utilities'), desc: L('ترتيب الأسطر وحذف المكرر وslug وغيرها.', 'Sort lines, dedupe, slugify and more.'), build: textUtils },
  { id: 'diff', cat: 'text', icon: 'i-diff', title: L('مقارنة النصوص', 'Text Diff'), desc: L('قارن نصين وأظهر الأسطر المختلفة.', 'Compare two texts and see changed lines.'), build: diffTool },
  { id: 'password-generator', cat: 'generate', icon: 'i-key-round', title: L('مولّد كلمات المرور', 'Password Generator'), desc: L('كلمات مرور عشوائية قوية تُولَّد محلياً.', 'Strong random passwords generated locally.'), build: passwordGen },
  { id: 'password-strength', cat: 'generate', icon: 'i-fingerprint', title: L('فاحص قوة كلمة المرور', 'Password Strength Checker'), desc: L('تقدير قوة كلمة المرور محلياً.', 'Estimate password strength locally.'), build: passwordStrength },
  { id: 'uuid', cat: 'generate', icon: 'i-dices', title: L('مولّد UUID', 'UUID Generator'), desc: L('معرّفات UUID v4 عشوائية.', 'Random UUID v4 identifiers.'), build: uuidTool },
  { id: 'qr', cat: 'generate', icon: 'i-qr-code', title: L('مولّد QR', 'QR Code Generator'), desc: L('حوّل نصاً أو رابطاً إلى رمز QR.', 'Turn text or a link into a QR code.'), build: qrTool },
  { id: 'color', cat: 'convert', icon: 'i-pipette', title: L('محوّل الألوان', 'Color Converter'), desc: L('HEX وRGB وHSL وCMYK مع فحص التباين.', 'HEX, RGB, HSL, CMYK with contrast check.'), build: colorConverter },
  { id: 'hex-rgb-hsl', cat: 'convert', icon: 'i-palette', title: L('محوّل HEX / RGB / HSL', 'HEX / RGB / HSL Converter'), desc: L('الصق أي صيغة لون واحصل على البقية.', 'Paste any color format and get the others.'), build: hexRgbHsl },
  { id: 'timestamp', cat: 'convert', icon: 'i-clock', title: L('محوّل الطابع الزمني', 'Timestamp Converter'), desc: L('Unix إلى تاريخ والعكس.', 'Unix time to date and back.'), build: timestampTool },
  { id: 'playground', cat: 'playground', icon: 'i-square-terminal', title: L('ملعب HTML/CSS/JS', 'HTML/CSS/JS Playground'), desc: L('جرّب كودك في صندوق معزول.', 'Try your code in an isolated sandbox.'), build: playground },
];
