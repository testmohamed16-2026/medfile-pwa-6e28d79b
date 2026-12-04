'use strict';
/* ---------- helpers ---------- */
const NB = window.NativeBridge || null;
const $ = (s, r) => (r || document).querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const pad2 = (n) => String(n).padStart(2, '0');
const dstr = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const todayStr = () => dstr(new Date());
let LANG = 'ar';
const t = (k) => { const e = S[k]; return e ? e[LANG === 'ar' ? 0 : 1] : k; };
const IC = {
  home: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  pill: '<rect x="2.5" y="8.5" width="19" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.6 9.6l4.8 4.8"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 11l7.6-4M8.2 13l7.6 4"/>',
  qr: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h3v3M20 14v6h-3"/>',
  heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M8 12h8"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  cut: '<path d="M4 20L20 4M14 4h6v6"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  save: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.5.7 4 2.5 4 6"/>',
  doc: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  repeat: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5"/>'
};
const ico = (n, sz) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (sz ? ' style="width:' + sz + 'px;height:' + sz + 'px;vertical-align:-3px"' : '') + '>' + (IC[n] || '') + '</svg>';
function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => e.classList.remove('on'), 2400); }

/* ---------- storage (IndexedDB, on device) ---------- */
let DB;
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('medfile', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('files'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
const tx = (store, mode, fn) => new Promise((res, rej) => {
  const tr = DB.transaction(store, mode); const s = tr.objectStore(store); const r = fn(s);
  tr.oncomplete = () => res(r && r.result); tr.onerror = () => rej(tr.error);
});
const kvGet = (k) => tx('kv', 'readonly', (s) => s.get(k));
const kvSet = (k, v) => tx('kv', 'readwrite', (s) => s.put(v, k));
const fGet = (id) => tx('files', 'readonly', (s) => s.get(id));
const fPut = (f) => tx('files', 'readwrite', (s) => s.put(f, f.id));
const fDel = (id) => tx('files', 'readwrite', (s) => s.delete(id));
const fAll = () => tx('files', 'readonly', (s) => s.getAll());
let saveT;
function persist() { clearTimeout(saveT); saveT = setTimeout(() => kvSet('state', ST), 150); }

/* ---------- state ---------- */
let ST;
const newState = () => ({ v: 1, lang: 'ar', agreed: false, active: null, profiles: [],
  settings: { lock: false, pinHash: null, pinSalt: null, bio: false, emgOnLock: false, secure: false, reminders: true } });
const newProfile = (name) => ({ id: uid(), name: name || '', photo: null, dob: '', sex: 'm', height: '', weight: '', blood: '', cName: '', cPhone: '', notes: '',
  conditions: [], allergies: [], surgeries: [], meds: [], medLog: {}, records: [], vitals: [] });
const P = () => ST.profiles.find((p) => p.id === ST.active) || ST.profiles[0];
const ui = { tab: 'home', stack: [], locked: false };
const SECTIONS = ['lab', 'imaging', 'ecg', 'echo', 'holter', 'eye'];
const SEC_ICON = { lab: 'flask', imaging: 'scan', ecg: 'pulse', echo: 'heart', holter: 'pulse', eye: 'eye', surgeries: 'cut', conds: 'shield', allergies: 'alert', regular: 'repeat' };

/* ---------- derived ---------- */
function ageOf(p) { if (!p.dob) return null; const d = new Date(p.dob), n = new Date(); let a = n.getFullYear() - d.getFullYear(); const m = n.getMonth() - d.getMonth(); if (m < 0 || (m === 0 && n.getDate() < d.getDate())) a--; return a >= 0 ? a : null; }
const lastVital = (p, type) => p.vitals.filter((v) => v.type === type).sort((a, b) => b.ts.localeCompare(a.ts))[0];
function weightOf(p) { const v = lastVital(p, 'weight'); return v ? +v.v1 : (+p.weight || 0); }
function bmiOf(p) { return Calc.bmi(weightOf(p), +p.height); }
const activeMeds = (p) => p.meds.filter((m) => m.active !== false);
const logKey = (d, id, tm) => d + '|' + id + '|' + tm;
function dayStats(p, ds) {
  let exp = 0, got = 0;
  activeMeds(p).forEach((m) => { if (m.created && ds < m.created) return; (m.times || []).forEach((tm) => { exp++; if (p.medLog[logKey(ds, m.id, tm)]) got++; }); });
  return { exp, got };
}
function adherence(p, days) {
  let e = 0, g = 0; const n = new Date();
  for (let i = 0; i < days; i++) { const d = new Date(n); d.setDate(n.getDate() - i); const s = dayStats(p, dstr(d)); e += s.exp; g += s.got; }
  return e ? Math.round((g / e) * 100) : null;
}
function streak(p) {
  let c = 0; const n = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(n); d.setDate(n.getDate() - i); const s = dayStats(p, dstr(d));
    if (!s.exp) { if (i === 0) continue; break; }
    if (s.got === s.exp) c++; else if (i === 0) continue; else break;
  }
  return c;
}

/* ---------- reminders ---------- */
function syncReminders() {
  if (!NB) return;
  const list = [];
  if (ST.settings.reminders) ST.profiles.forEach((p) => activeMeds(p).forEach((m) => (m.times || []).forEach((tm) => {
    const [h, mi] = tm.split(':').map(Number);
    list.push({ id: m.id, h, m: mi, title: t('remindTitle'), text: (ST.profiles.length > 1 ? p.name + ': ' : '') + m.name + (m.dose ? ' ' + m.dose : '') });
  })));
  try { NB.setReminders(JSON.stringify(list)); } catch (e) {}
}

/* ---------- crypto ---------- */
const enc = new TextEncoder();
const b64 = (buf) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.readAsDataURL(new Blob([buf])); });
const unb64 = async (s) => new Uint8Array(await (await fetch('data:application/octet-stream;base64,' + s)).arrayBuffer());
async function pbkdf(pass, salt, iter, usage) {
  const km = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, usage);
}
async function pinHash(pin, saltB64) {
  const salt = await unb64(saltB64);
  const km = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, km, 256));
}
async function makeBackup(pass) {
  const files = await fAll();
  const plain = enc.encode(JSON.stringify({ state: ST, files }));
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), iter = 200000;
  const key = await pbkdf(pass, salt, iter, ['encrypt']);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain);
  return JSON.stringify({ magic: 'MEDFILE1', iter, salt: await b64(salt), iv: await b64(iv), data: await b64(ct) });
}
async function readBackup(text, pass) {
  const o = JSON.parse(text); if (o.magic !== 'MEDFILE1') throw new Error('format');
  const key = await pbkdf(pass, await unb64(o.salt), o.iter, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: await unb64(o.iv) }, key, await unb64(o.data));
  return JSON.parse(new TextDecoder().decode(pt));
}
async function saveOut(name, mime, text) {
  window.__ext = Date.now();
  if (NB) { const data = await b64(enc.encode(text)); return new Promise((res) => { window.onSaveResult = res; NB.saveFile(name, mime, data); }); }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; a.click(); return true;
}
async function saveBytes(name, mime, dataUrl) {
  window.__ext = Date.now();
  const data = dataUrl.split(',')[1];
  if (NB) return new Promise((res) => { window.onSaveResult = res; NB.saveFile(name, mime, data); });
  const a = document.createElement('a'); a.href = dataUrl; a.download = name; a.click(); return true;
}

/* ---------- files / images ---------- */
function pickFiles(accept, multiple) {
  window.__ext = Date.now();
  return new Promise((res) => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = !!multiple;
    i.onchange = () => res(Array.from(i.files || [])); i.click();
  });
}
const readDataUrl = (f) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
function shrink(dataUrl, max, q) {
  return new Promise((res) => {
    const im = new Image(); im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      res(c.toDataURL('image/jpeg', q));
    }; im.onerror = () => res(dataUrl); im.src = dataUrl;
  });
}
async function ingest(file, max) {
  if (file.size > 8 * 1024 * 1024 && !(file.type || '').startsWith('image/')) { toast(t('fileTooBig')); return null; }
  let data = await readDataUrl(file); let type = file.type || 'application/octet-stream';
  if (type.startsWith('image/')) { data = await shrink(data, max || 1600, 0.82); type = 'image/jpeg'; }
  const rec = { id: uid(), name: file.name || 'file', type, data }; await fPut(rec); return { id: rec.id, name: rec.name, type };
}
async function fillImgs(root) {
  const els = (root || document).querySelectorAll('[data-fid]');
  for (const el of els) {
    const f = await fGet(el.dataset.fid);
    if (!f) continue;
    const x = el.querySelector('.x'); const keep = x ? x.outerHTML : '';
    if (f.type.startsWith('image/')) el.innerHTML = '<img src="' + f.data + '">' + keep; else el.innerHTML = 'PDF' + keep;
    if (x) { const nx = el.querySelector('.x'); nx.onclick = x.onclick; }
  }
}

/* ---------- sheets ---------- */
function sheet(html, onMount) {
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  bg.innerHTML = '<div class="sheet">' + html + '</div>'; $('#sheet-root').appendChild(bg);
  bg.addEventListener('click', (e) => { if (e.target === bg) closeSheet(bg); });
  if (onMount) onMount(bg); fillImgs(bg); return bg;
}
function closeSheet(bg) { if (!bg) { const all = document.querySelectorAll('.sheet-bg'); bg = all[all.length - 1]; } if (bg && bg.parentNode) bg.remove(); }
const sheetOpen = () => document.querySelectorAll('.sheet-bg').length > 0;
function confirmSheet(msg, yes, danger) {
  sheet('<h2>' + esc(msg) + '</h2><div class="acts"><button class="btn ghost" data-act="closeSheet">' + t('cancel') + '</button><button class="btn ' + (danger ? 'danger' : '') + '" id="cy">' + t('ok') + '</button></div>',
    (bg) => { $('#cy', bg).onclick = () => { closeSheet(bg); yes(); }; });
}
window.onBackKey = function () {
  if (sheetOpen()) { closeSheet(); return true; }
  if (ui.locked) return false;
  if (ui.stack.length) { ui.stack.pop(); render(); return true; }
  if (ui.tab !== 'home') { ui.tab = 'home'; render(); return true; }
  return false;
};

/* ---------- avatar ---------- */
function avatar(p, big) {
  const ini = (p.name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return '<span class="avatar' + (big ? ' big' : '') + '"' + (p.photo ? ' data-fid="' + p.photo + '"' : '') + '>' + (p.photo ? '' : esc(ini)) + '</span>';
}

/* ---------- views ---------- */
function render() {
  document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  const app = $('#app');
  if (ui.locked) { app.style.display = 'none'; return; }
  app.style.display = '';
  if (!ST.agreed) { app.innerHTML = welcomeView(); return; }
  if (!ST.profiles.length) { app.innerHTML = firstProfileView(); return; }
  const top = ui.stack[ui.stack.length - 1];
  let body, extra = '';
  if (top) { const r = subView(top); body = r.html; extra = r.fab || ''; }
  else if (ui.tab === 'home') body = homeView();
  else if (ui.tab === 'meds') { body = medsView(); extra = fab('addMed'); }
  else if (ui.tab === 'files') body = filesView();
  else if (ui.tab === 'vitals') { body = vitalsView(); extra = fab('addVital'); }
  else body = moreView();
  const navBtn = (k, i, l) => '<button class="' + (ui.tab === k ? 'on' : '') + '" data-act="tab" data-v="' + k + '"><span class="pill">' + ico(i) + '</span>' + t(l) + '</button>';
  app.innerHTML = '<div class="screen" id="scr">' + body + '</div>' + extra +
    '<nav>' + navBtn('home', 'home', 'home') + navBtn('meds', 'pill', 'meds') + navBtn('files', 'folder', 'files') + navBtn('vitals', 'pulse', 'vitals') + navBtn('more', 'menu', 'more') + '</nav>';
  fillImgs(app);
  const ps = $('#persist-st');
  if (ps && navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then((v) => { ps.textContent = v ? t('persistYes') : t('persistNo'); });
}
const fab = (a, d) => '<button class="fab" data-act="' + a + '" ' + (d || '') + '>' + ico('plus') + '</button>';
const hdr = (title, back) => '<div class="hdr">' + (back ? '<button class="back" data-act="pop">' + ico('back') + '</button>' : '') + '<h2>' + esc(title) + '</h2></div>';
const disc = () => '<div class="notice" style="margin-top:14px">' + ico('info', 14) + ' ' + t('disc') + '</div>';
const chevI = () => '<span class="chev" style="color:var(--mu)">' + ico('chev', 18) + '</span>';

function welcomeView() {
  return '<div class="screen" style="display:flex;flex-direction:column;justify-content:center;text-align:center;gap:14px"><div class="avatar big" style="margin:0 auto">' + ico('heart', 40) + '</div><h1 style="font-size:26px">' + t('welcomeT') + '</h1><p style="color:var(--mu);line-height:1.8">' + t('welcomeB') + '</p><div class="notice" style="text-align:start">' + t('disc') + '</div><button class="btn block" data-act="agree">' + t('agree') + '</button><button class="btn ghost block" data-act="toggleLang">' + (LANG === 'ar' ? 'English' : 'العربية') + '</button></div>';
}
function firstProfileView() {
  return '<div class="screen" style="display:flex;flex-direction:column;justify-content:center;gap:10px"><h1 style="font-size:24px">' + t('selectProfile') + '</h1><label>' + t('firstProfile') + '</label><input id="fp-name" autocomplete="off"><button class="btn block" style="margin-top:14px" data-act="createFirst">' + t('save') + '</button></div>';
}

function homeView() {
  const p = P(), a = ageOf(p), bmi = bmiOf(p), ad = adherence(p, 30), td = dayStats(p, todayStr());
  const vtxt = (type) => { const v = lastVital(p, type); if (!v) return '-'; return type === 'bp' ? v.v1 + '/' + v.v2 : v.v1; };
  let h = '<div class="top" style="padding:0 0 4px"><div><div class="hi">' + t('hello') + '</div><h1>' + esc(p.name) + '</h1></div><button class="avatar" data-act="switchSheet">' + ico('users', 20) + '</button></div>';
  h += '<div class="card hero"><div class="row">' + avatar(p, true) + '<div><div class="name">' + esc(p.name) + '</div><div class="sub">' + (a != null ? a + ' ' + t('years') + ' · ' : '') + (p.sex === 'f' ? t('female') : t('male')) + '</div><div class="chips" style="margin-top:6px">' + (p.blood ? '<span class="chip" style="background:rgba(255,255,255,.2);color:#fff">' + '<bdi>' + esc(p.blood) + '</bdi></span>' : '') + '</div></div></div>' +
    '<div class="stats"><div class="stat"><b>' + (ad == null ? '-' : ad + '%') + '</b><span>' + t('adherence') + '</span></div><div class="stat"><b>' + td.got + '/' + td.exp + '</b><span>' + t('medsToday') + '</span></div><div class="stat"><b>' + (bmi ? bmi.value : '-') + '</b><span>' + t('bmi') + '</span></div></div></div>';
  if (!NB && !ST.settings.lastBackup && (p.meds.length || p.records.length || p.vitals.length || p.conditions.length)) h += '<div class="notice" style="margin-top:10px" data-act="nudge">' + t('backupNudge') + '</div>';
  h += '<div class="sec">' + t('quick') + '</div><div class="card"><div class="grid" style="grid-template-columns:repeat(4,1fr);gap:6px;text-align:center">' +
    ['bp', 'glucose', 'hr', 'weight'].map((k) => '<div><div class="s">' + t(k) + '</div><b style="font-size:15px">' + vtxt(k) + '</b></div>').join('') + '</div>' +
    '<div class="chips" style="margin-top:10px">' + p.conditions.slice(0, 4).map((c) => '<span class="chip blue">' + esc(c.name) + '</span>').join('') + '</div></div>';
  h += '<div class="card emg"><h3><span>' + ico('alert', 18) + ' ' + t('emgCard') + '</span><button class="btn sm" data-act="emergency">' + t('openFile') + '</button></h3>' +
    '<div class="chips">' + (p.blood ? '<span class="chip red">' + t('blood') + ': <bdi>' + esc(p.blood) + '</bdi></span>' : '') + p.allergies.slice(0, 4).map((x) => '<span class="chip warn">' + esc(x.name) + '</span>').join('') + (!p.blood && !p.allergies.length ? '<span class="s">' + t('noItems') + '</span>' : '') + '</div></div>';
  h += '<div class="sec">' + t('currentMeds') + '</div><div class="card list">' + doseList(p, 4) + '</div>';
  const tests = p.records.filter((r) => r.type !== 'eye').sort((x, y) => (y.date || '').localeCompare(x.date || '')).slice(0, 3);
  h += '<div class="sec">' + t('latestTests') + '</div><div class="card list">' + (tests.length ? tests.map(recRow).join('') : '<div class="empty">' + t('noItems') + '</div>') + '</div>';
  h += '<div class="sec">' + t('latestVitals') + '</div><div class="card"><div class="two">' + ['spo2', 'temp'].map((k) => '<div><div class="s">' + t(k) + '</div><b>' + vtxt(k) + '</b></div>').join('') + '</div></div>';
  h += '<div class="sec">' + t('sections') + '</div><div class="grid">' + SECTIONS.concat(['surgeries', 'conds', 'allergies']).map(tileHtml).join('') + '</div>';
  h += '<button class="btn ghost block" style="margin-top:14px" data-act="switchSheet">' + ico('users', 18) + ' ' + t('profiles') + '</button>';
  h += '<button class="btn ghost block" style="margin-top:10px" data-act="shareReport">' + ico('share', 18) + ' ' + t('share') + '</button>';
  return h + disc();
}
function tileHtml(k) {
  const p = P(); let n = 0, name;
  if (SECTIONS.includes(k)) { n = p.records.filter((r) => r.type === k).length; name = t(k); }
  else if (k === 'surgeries') { n = p.surgeries.length; name = t('surgeries'); }
  else if (k === 'conds') { n = p.conditions.length; name = t('conds'); }
  else if (k === 'allergies') { n = p.allergies.length; name = t('allergies'); }
  else if (k === 'regular') { n = p.meds.filter((m) => m.regular).length; name = t('regular'); }
  return '<button class="tile" data-act="openSection" data-v="' + k + '"><span class="ic">' + ico(SEC_ICON[k]) + '</span>' + esc(name) + '<small>' + n + '</small></button>';
}
function doseList(p, max) {
  const ds = todayStr(); const rows = [];
  activeMeds(p).forEach((m) => (m.times || []).forEach((tm) => rows.push({ m, tm })));
  rows.sort((a, b) => a.tm.localeCompare(b.tm));
  if (!rows.length) return '<div class="empty">' + t('noMeds') + '</div>';
  return rows.slice(0, max || 99).map(({ m, tm }) => {
    const on = !!p.medLog[logKey(ds, m.id, tm)];
    return '<div class="item"><span class="ic o">' + ico('pill') + '</span><div class="grow"><div class="t">' + esc(m.name) + ' ' + esc(m.dose || '') + '</div><div class="s">' + tm + (on ? ' · ' + t('takenToday') : '') + '</div></div><button class="check ' + (on ? 'on' : '') + '" data-act="takeDose" data-id="' + m.id + '" data-tm="' + tm + '">' + ico('check') + '</button></div>';
  }).join('');
}
const recRow = (r) => '<div class="item" data-act="viewRec" data-id="' + r.id + '"><span class="ic b">' + ico(SEC_ICON[r.type] || 'doc') + '</span><div class="grow"><div class="t">' + esc(r.title || t(r.type)) + '</div><div class="s">' + t(r.type) + ' · ' + esc(r.date || '') + '</div></div>' + chevI() + '</div>';

function medsView() {
  const p = P(), ad = adherence(p, 30), n = new Date();
  let week = '';
  const dl = t('days').split(',');
  for (let i = 6; i >= 0; i--) {
    const d = new Date(n); d.setDate(n.getDate() - i); const s = dayStats(p, dstr(d));
    const c = !s.exp ? '' : s.got === s.exp ? 'ok' : s.got > 0 ? 'part' : i === 0 ? '' : 'no';
    week += '<div>' + dl[d.getDay()] + '<b class="' + c + '"></b></div>';
  }
  let h = '<div class="top" style="padding:0 0 8px"><h1>' + t('meds') + '</h1></div>';
  h += '<div class="card"><div style="display:flex;gap:14px;align-items:center"><div class="ring" style="--p:' + (ad || 0) + '"><i>' + (ad == null ? '-' : ad + '%') + '</i></div><div><b style="font-size:17px">' + t('adherence') + '</b><div class="s">' + t('last30') + '</div><div class="s">🔥 ' + streak(p) + ' ' + t('streak') + '</div></div></div><div class="week">' + week + '</div></div>';
  h += '<div class="sec">' + t('dueNow') + '</div><div class="card list">' + doseList(p) + '</div>';
  h += '<div class="sec">' + t('currentMeds') + '</div>';
  if (!p.meds.length) h += '<div class="empty">' + t('noMeds') + '</div>';
  p.meds.forEach((m) => {
    const sup = m.supply !== '' && m.supply != null ? +m.supply : null; const total = m.supplyMax || sup;
    h += '<div class="card" data-act="editMed" data-id="' + m.id + '"><div style="display:flex;gap:10px;align-items:center"><span class="ic o">' + ico('pill') + '</span><div class="grow"><div class="t">' + esc(m.name) + '</div><div class="s">' + esc(m.dose || '') + ' · ' + (m.times || []).join(' ، ') + '</div></div><div class="chips">' + (m.regular ? '<span class="chip blue">' + t('regular') + '</span>' : '') + (m.active === false ? '<span class="chip warn">' + t('stopped') + '</span>' : '') + '</div></div>' +
      (sup != null ? '<div class="s" style="margin-top:8px">' + t('supply') + ': ' + sup + '</div><div class="prog ' + (sup <= 7 ? 'low' : '') + '"><i style="width:' + Math.max(3, Math.min(100, total ? (sup / total) * 100 : 0)) + '%"></i></div>' : '') + '</div>';
  });
  return h + disc();
}
function filesView() {
  return '<div class="top" style="padding:0 0 8px"><h1>' + t('files') + '</h1></div><div class="grid">' + SECTIONS.concat(['surgeries', 'conds', 'allergies', 'regular']).map(tileHtml).join('') + '</div>';
}
function vitalsView() {
  const p = P();
  let h = '<div class="top" style="padding:0 0 8px"><h1>' + t('vitals') + '</h1></div>';
  ['bp', 'glucose', 'hr', 'weight', 'spo2', 'temp'].forEach((k) => {
    const all = p.vitals.filter((v) => v.type === k).sort((a, b) => a.ts.localeCompare(b.ts)); const l = all[all.length - 1];
    const nums = all.slice(-10).map((v) => +v.v1); const mx = Math.max(...nums, 1);
    h += '<div class="card" data-act="vitalHist" data-v="' + k + '"><h3>' + t(k) + (l ? '<span class="res">' + (k === 'bp' ? l.v1 + '/' + l.v2 : l.v1) + ' <small style="font-size:11px;color:var(--mu)">' + t('unit_' + k) + '</small></span>' : '') + '</h3>' +
      (l ? '<div class="s">' + l.ts.replace('T', ' ') + '</div><div class="mini">' + nums.map((n) => '<i style="height:' + Math.max(8, (n / mx) * 100) + '%"></i>').join('') + '</div>' : '<div class="s">' + t('noItems') + '</div>') + '</div>';
  });
  return h;
}
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; if (ST && !ui.locked) render(); });
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function installRow() {
  if (standalone()) return '';
  return '<div class="card" style="margin:8px 0"><div class="t">' + t('installApp') + '</div>' + (deferredInstall ? '<button class="btn block" style="margin-top:8px" data-act="installApp">' + t('installApp') + '</button>' : '') + '<div class="s" style="margin-top:6px">' + t('installHow') + '</div></div>';
}
function moreView() {
  const row = (act, i, tl, sub, v) => '<div class="card" style="margin:8px 0;display:flex;align-items:center;gap:12px" data-act="' + act + '" ' + (v ? 'data-v="' + v + '"' : '') + '><span class="ic">' + ico(i) + '</span><div class="grow"><div class="t">' + tl + '</div>' + (sub ? '<div class="s">' + sub + '</div>' : '') + '</div>' + chevI() + '</div>';
  return '<div class="top" style="padding:0 0 8px"><h1>' + t('more') + '</h1></div>' +
    row('editProfile', 'user', t('edit') + ': ' + esc(P().name), '', '') + row('emergency', 'alert', t('emgCard'), '', '') + row('switchSheet', 'users', t('profiles'), ST.profiles.length + '/5', '') +
    row('shareReport', 'share', t('share'), '', '') + row('push', 'calc', t('tools'), t('toolsSub'), 'tools') + row('push', 'lock', t('lock'), '', 'security') +
    row('push', 'bell', t('reminders'), '', 'reminders') + row('push', 'save', t('backup'), '', 'backup') + row('toggleLang', 'globe', t('lang'), LANG === 'ar' ? 'العربية ← English' : 'English ← العربية', '') + row('push', 'info', t('about'), '', 'about') + (NB ? '' : installRow()) + disc();
}
const toggleRow = (label, on, act, note) => '<div class="toggle"><div class="grow"><div class="t">' + label + '</div>' + (note ? '<div class="s">' + note + '</div>' : '') + '</div><button class="sw ' + (on ? 'on' : '') + '" data-act="' + act + '"></button></div>';

function subView(v) {
  const p = P();
  switch (v.v) {
    case 'section': return sectionView(v.k);
    case 'vitalHist': {
      const all = p.vitals.filter((x) => x.type === v.k).sort((a, b) => b.ts.localeCompare(a.ts));
      return { html: hdr(t(v.k), true) + '<div class="card list">' + (all.length ? all.map((x) => '<div class="item" data-act="editVital" data-id="' + x.id + '"><div class="grow"><div class="t">' + (v.k === 'bp' ? x.v1 + '/' + x.v2 : x.v1) + ' ' + t('unit_' + v.k) + '</div><div class="s">' + x.ts.replace('T', ' ') + (x.note ? ' · ' + esc(x.note) : '') + '</div></div></div>').join('') : '<div class="empty">' + t('noItems') + '</div>') + '</div>', fab: fab('addVital', 'data-v="' + v.k + '"') };
    }
    case 'tools': return { html: hdr(t('tools'), true) + ['bmi', 'bp', 'egfr', 'ldl', 'homa', 'eag', 'chads', 'qtc'].map((k) => '<div class="card" style="display:flex;align-items:center;gap:12px" data-act="calc" data-v="' + k + '"><span class="ic">' + ico('calc') + '</span><div class="grow t">' + t('c_' + k) + '</div></div>').join('') + disc() };
    case 'calc': return calcView(v.k);
    case 'security': return securityView();
    case 'reminders': if (!NB) return { html: hdr(t('reminders'), true) + '<div class="notice">' + t('remPwa') + '</div>' };
      return { html: hdr(t('reminders'), true) + '<div class="card">' + toggleRow(t('remindersOn'), ST.settings.reminders, 'tglReminders', t('notifNeeded')) + '</div><button class="btn ghost block" data-act="askNotif">' + ico('bell', 18) + ' ' + t('remind') + '</button>' };
    case 'backup': return { html: hdr(t('backup'), true) + '<div class="card"><div class="s" style="margin-bottom:8px"><b>' + t('lastBackup') + ':</b> ' + (ST.settings.lastBackup || t('neverBackup')) + '</div><p class="s" style="font-size:13px;line-height:1.7">' + t('backupWarn') + '</p><button class="btn block" data-act="doBackup">' + ico('save', 18) + ' ' + t('backupDo') + '</button><div style="height:10px"></div><button class="btn ghost block" data-act="doRestore">' + t('restoreDo') + '</button><p class="s" style="margin-top:8px">' + t('restoreWarn') + '</p></div><div class="card"><h3>' + t('dangerZone') + '</h3><button class="btn danger block" data-act="wipe">' + ico('trash', 18) + ' ' + t('wipe') + '</button></div>' + (NB ? '' : '<div class="notice"><b>' + t('storageT') + ':</b> ' + t('storageN') + '<br><span id="persist-st"></span></div>') };
    case 'about': return { html: hdr(t('about'), true) + '<div class="card"><p style="line-height:1.8">' + t('aboutB') + '</p></div>' + disc() + '<div class="card"><h3>' + t('sourcesT') + '</h3>' + Object.keys(Calc.SOURCES).map((k) => '<p class="s" style="line-height:1.6">• ' + esc(Calc.SOURCES[k]) + '</p>').join('') + '</div>' };
  }
  return { html: '' };
}
function emptyL(txt) { return '<div class="empty">' + txt + '</div>'; }
function sectionView(k) {
  const p = P();
  if (SECTIONS.includes(k)) {
    const rs = p.records.filter((r) => r.type === k).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return { html: hdr(t(k), true) + '<div class="card list">' + (rs.length ? rs.map(recRow).join('') : emptyL(t('noItems'))) + '</div>', fab: fab('addRec', 'data-v="' + k + '"') };
  }
  const row = (act, ic, cls, id, name, sub) => '<div class="item" data-act="' + act + '" data-id="' + id + '"><span class="ic ' + cls + '">' + ico(ic) + '</span><div class="grow"><div class="t">' + esc(name) + '</div><div class="s">' + sub + '</div></div></div>';
  if (k === 'surgeries') return { html: hdr(t(k), true) + '<div class="card list">' + (p.surgeries.length ? p.surgeries.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).map((s) => row('editSurg', 'cut', '', s.id, s.name, esc(s.date || '') + ' ' + esc(s.hospital || ''))).join('') : emptyL(t('noItems'))) + '</div>', fab: fab('addSurg') };
  if (k === 'conds') return { html: hdr(t('conds'), true) + '<div class="card list">' + (p.conditions.length ? p.conditions.map((s) => row('editCond', 'shield', 'b', s.id, s.name, esc(s.since || '') + ' ' + esc(s.notes || ''))).join('') : emptyL(t('noItems'))) + '</div>', fab: fab('addCond') };
  if (k === 'allergies') return { html: hdr(t('allergies'), true) + '<div class="card list">' + (p.allergies.length ? p.allergies.map((s) => row('editAllergy', 'alert', 'o', s.id, s.name, t(s.kind === 'drug' ? 'drug' : 'food') + ' · ' + esc(s.reaction || ''))).join('') : emptyL(t('noItems'))) + '</div>', fab: fab('addAllergy') };
  if (k === 'regular') { const ms = p.meds.filter((m) => m.regular); return { html: hdr(t('regular'), true) + '<div class="card list">' + (ms.length ? ms.map((m) => row('editMed', 'pill', 'o', m.id, m.name, esc(m.dose || '') + ' · ' + (m.times || []).join(' ، '))).join('') : emptyL(t('noItems'))) + '</div>' }; }
  return { html: '' };
}
function securityView() {
  const s = ST.settings;
  const bioOk = NB ? NB.biometricAvailable() : false;
  return { html: hdr(t('lock'), true) + '<div class="card">' + toggleRow(t('lockOn'), s.lock, 'tglLock') +
    (s.lock ? toggleRow(t('bio'), s.bio, 'tglBio', bioOk ? '' : t('bioNA')) + toggleRow(t('emgOnLock'), s.emgOnLock, 'tglEmgLock', t('emgOnLockN')) + '<div style="padding-top:10px"><button class="btn ghost sm" data-act="changePin">' + t('setPin') + '</button></div>' : '') + '</div><div class="card">' + toggleRow(t('blockShots'), s.secure, 'tglSecure') + '</div>' };
}
function calcView(k) {
  const p = P(), a = ageOf(p) || '', f = p.sex === 'f';
  const num = (id, lab, v) => '<label>' + lab + '</label><input id="' + id + '" type="number" inputmode="decimal" step="any" value="' + (v || '') + '">';
  const ck = (id, lab) => '<label style="display:flex;gap:8px;align-items:center;color:var(--tx);font-size:14px"><input type="checkbox" id="' + id + '" style="width:20px;height:20px"> ' + lab + '</label>';
  const sexSel = (id) => '<label>' + t('sex') + '</label><select id="' + id + '"><option value="m"' + (f ? '' : ' selected') + '>' + t('male') + '</option><option value="f"' + (f ? ' selected' : '') + '>' + t('female') + '</option></select>';
  const bp = lastVital(p, 'bp');
  let f_ = '';
  if (k === 'bmi') f_ = num('i1', t('weightKg'), weightOf(p)) + num('i2', t('height'), p.height);
  if (k === 'bp') f_ = num('i1', t('sys'), bp ? bp.v1 : '') + num('i2', t('dia'), bp ? bp.v2 : '');
  if (k === 'egfr') f_ = num('i1', t('scr'), '') + num('i2', t('ageField'), a) + sexSel('i3');
  if (k === 'ldl') f_ = num('i1', t('tc'), '') + num('i2', t('hdl'), '') + num('i3', t('tg'), '');
  if (k === 'homa') f_ = num('i1', t('fglu'), '') + num('i2', t('ins'), '');
  if (k === 'eag') f_ = num('i1', t('a1c'), '');
  if (k === 'chads') f_ = num('i1', t('ageField'), a) + sexSel('i2') + ck('c1', t('chf')) + ck('c2', t('htn')) + ck('c3', t('dm')) + ck('c4', t('stroke')) + ck('c5', t('vasc'));
  if (k === 'qtc') f_ = num('i1', t('qt'), '') + num('i2', t('hr') + ' (' + t('unit_hr') + ')', (lastVital(p, 'hr') || {}).v1);
  return { html: hdr(t('c_' + k), true) + '<div class="card">' + f_ + '<button class="btn block" style="margin-top:14px" data-act="runCalc" data-v="' + k + '">' + t('calc') + '</button></div><div id="calc-out"></div><div class="card"><div class="s"><b>' + t('source') + ':</b> ' + esc(Calc.SOURCES[k]) + '</div></div>' + disc() };
}
function runCalc(k) {
  const g = (id) => parseFloat(($('#' + id) || {}).value);
  let out = '';
  const chip = (l, txt) => '<span class="chip ' + (l === 'ok' ? '' : l === 'warn' ? 'warn' : 'red') + '">' + txt + '</span>';
  if (k === 'bmi') { const r = Calc.bmi(g('i1'), g('i2')); if (r) out = '<div class="res">' + r.value + ' kg/m²</div>' + chip(r.level, t(r.key)); }
  if (k === 'bp') { const s = g('i1'), d = g('i2'), r = Calc.bpCat(s, d), m = Calc.map(s, d); if (r) out = '<div class="res">MAP ' + m.value + '</div>' + chip(r.level, t(r.key)); }
  if (k === 'egfr') { const r = Calc.egfr(g('i1'), g('i2'), $('#i3').value === 'f'); if (r) out = '<div class="res">' + r.value + ' mL/min/1.73m²</div>' + chip(r.level, r.stage); }
  if (k === 'ldl') { const r = Calc.ldl(g('i1'), g('i2'), g('i3')); if (r) out = r.invalid ? '<div>' + t('ldlInvalid') + '</div>' : '<div class="res">' + r.value + ' mg/dL</div>' + chip(r.level, 'LDL'); }
  if (k === 'homa') { const r = Calc.homa(g('i1'), g('i2')); if (r) out = '<div class="res">' + r.value + '</div>' + chip(r.level, 'HOMA-IR'); }
  if (k === 'eag') { const r = Calc.eag(g('i1')); if (r) out = '<div class="res">' + r.value + ' mg/dL</div>' + chip(r.level, t(r.key === 'normal' ? 'normal' : r.key === 'pre' ? 'pre' : 'dmr')); }
  if (k === 'chads') { const r = Calc.chads({ age: g('i1'), female: $('#i2').value === 'f', chf: $('#c1').checked, htn: $('#c2').checked, dm: $('#c3').checked, stroke: $('#c4').checked, vasc: $('#c5').checked }); out = '<div class="res">' + r.value + ' / 9</div>' + chip(r.level, 'CHA₂DS₂-VASc'); }
  if (k === 'qtc') { const r = Calc.qtc(g('i1'), g('i2')); if (r) out = '<div class="res">' + r.value + ' ms</div>' + chip(r.level, 'QTc'); }
  $('#calc-out').innerHTML = out ? '<div class="card"><h3>' + t('result') + '</h3>' + out + '<p class="s" style="margin-top:8px">' + t('discShort') + '</p></div>' : '';
}

/* ---------- forms ---------- */
const fld = (id, lab, v, type, extra) => '<label>' + lab + '</label><input id="' + id + '" type="' + (type || 'text') + '" value="' + esc(v == null ? '' : v) + '" ' + (extra || '') + '>';
const val = (bg, id) => ($('#' + id, bg) || {}).value || '';
function formSheet(title, body, onSave, onDelete) {
  return sheet('<h2>' + title + '</h2>' + body + '<div class="acts">' + (onDelete ? '<button class="btn danger" id="fd" style="flex:0 0 auto">' + ico('trash', 18) + '</button>' : '') + '<button class="btn ghost" data-act="closeSheet">' + t('cancel') + '</button><button class="btn" id="fs">' + t('save') + '</button></div>',
    (bg) => {
      $('#fs', bg).onclick = async () => { const r = await onSave(bg); if (r !== false) { closeSheet(bg); persist(); render(); } };
      if (onDelete) $('#fd', bg).onclick = () => confirmSheet(t('confirmDel'), () => { closeSheet(bg); onDelete(); persist(); render(); }, true);
    });
}
const BLOODS = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
function profileForm(p, isNew) {
  let photo = p.photo;
  const bg = formSheet(isNew ? t('addProfile') : t('edit'),
    '<div style="text-align:center"><div id="ph">' + avatar({ name: p.name, photo }, true) + '</div><button class="btn ghost sm" id="chph" style="margin-top:6px">' + t('changePhoto') + '</button></div>' +
    fld('f-name', t('name'), p.name) + fld('f-dob', t('dob'), p.dob, 'date') +
    '<div class="two"><div><label>' + t('sex') + '</label><select id="f-sex"><option value="m"' + (p.sex !== 'f' ? ' selected' : '') + '>' + t('male') + '</option><option value="f"' + (p.sex === 'f' ? ' selected' : '') + '>' + t('female') + '</option></select></div><div><label>' + t('blood') + '</label><select id="f-bl">' + BLOODS.map((b) => '<option ' + (b === p.blood ? 'selected' : '') + ' value="' + b + '">' + (b || '-') + '</option>').join('') + '</select></div></div>' +
    '<div class="two">' + fld('f-h', t('height'), p.height, 'number', 'inputmode="decimal"') + fld('f-w', t('weightKg'), p.weight, 'number', 'inputmode="decimal"') + '</div>' +
    '<div class="sec">' + t('contact') + '</div><div class="two">' + fld('f-cn', t('contactName'), p.cName) + fld('f-cp', t('contactPhone'), p.cPhone, 'tel') + '</div>' +
    '<label>' + t('extraNotes') + '</label><textarea id="f-nt">' + esc(p.notes) + '</textarea>',
    async (bg) => {
      const nm = val(bg, 'f-name').trim(); if (!nm) { toast(t('name')); return false; }
      if (p.photo && p.photo !== photo) fDel(p.photo);
      Object.assign(p, { name: nm, dob: val(bg, 'f-dob'), sex: val(bg, 'f-sex'), blood: val(bg, 'f-bl'), height: val(bg, 'f-h'), weight: val(bg, 'f-w'), cName: val(bg, 'f-cn'), cPhone: val(bg, 'f-cp'), notes: val(bg, 'f-nt'), photo });
      if (isNew) { ST.profiles.push(p); ST.active = p.id; }
      syncReminders();
    });
  $('#chph', bg).onclick = async () => {
    const fs = await pickFiles('image/*'); if (!fs.length) return; const r = await ingest(fs[0], 400); if (!r) return;
    photo = r.id; $('#ph', bg).innerHTML = avatar({ name: p.name, photo }, true); fillImgs(bg);
  };
}
const attachBlock = () => '<label>' + t('attach') + '</label><div class="thumbs" id="thumbs"></div><button class="btn ghost sm" id="addf" style="margin-top:8px">' + ico('plus', 16) + ' ' + t('attach') + '</button>';
function mountAttach(bg, list, removed) {
  const draw = () => {
    $('#thumbs', bg).innerHTML = list.map((f, i) => '<div class="th" data-fid="' + f.id + '"><button class="x" data-i="' + i + '">✕</button></div>').join('');
    $('#thumbs', bg).querySelectorAll('.x').forEach((b) => b.onclick = () => { const f = list.splice(+b.dataset.i, 1)[0]; removed.push(f.id); draw(); });
    fillImgs($('#thumbs', bg));
  };
  $('#addf', bg).onclick = async () => { const fs = await pickFiles('image/*,application/pdf', true); for (const f of fs) { const r = await ingest(f, 1600); if (r) list.push(r); } draw(); };
  draw();
}
function recForm(type, rec) {
  const isNew = !rec; const r = rec || { id: uid(), type, title: '', date: todayStr(), doctor: '', notes: '', files: [], eye: {} };
  const files = r.files.slice(), removed = [], eyeV = r.eye || {};
  const eyeF = type === 'eye' ? ['od', 'os'].map((s) => '<div class="sec">' + t(s) + '</div><div class="three">' + ['sph', 'cyl', 'axis'].map((c) => fld('e-' + s + c, t(c), eyeV[s + c] || '', 'text', 'inputmode="decimal"')).join('') + '</div>').join('') + fld('e-add', t('addp'), eyeV.add || '') : '';
  const bg = formSheet(t(type), fld('r-title', t('title'), r.title) + fld('r-date', t('date'), r.date, 'date') + fld('r-doc', t('doctor'), r.doctor) + eyeF + '<label>' + t('notes') + '</label><textarea id="r-nt">' + esc(r.notes) + '</textarea>' + attachBlock(),
    async (bg) => {
      r.title = val(bg, 'r-title'); r.date = val(bg, 'r-date'); r.doctor = val(bg, 'r-doc'); r.notes = val(bg, 'r-nt'); r.files = files;
      if (type === 'eye') { r.eye = {}; ['od', 'os'].forEach((s) => ['sph', 'cyl', 'axis'].forEach((c) => { r.eye[s + c] = val(bg, 'e-' + s + c); })); r.eye.add = val(bg, 'e-add'); }
      removed.forEach((id) => { if (!files.find((f) => f.id === id)) fDel(id); });
      if (isNew) P().records.push(r);
    }, isNew ? null : () => { r.files.forEach((f) => fDel(f.id)); const p = P(); p.records = p.records.filter((x) => x.id !== r.id); });
  mountAttach(bg, files, removed);
}
function viewRec(id) {
  const r = P().records.find((x) => x.id === id); if (!r) return;
  const e = r.eye || {};
  const eyeT = r.type === 'eye' ? '<div class="card">' + ['od', 'os'].map((s) => '<div class="kv"><span>' + t(s) + '</span><b dir="ltr">' + ['sph', 'cyl', 'axis'].map((c) => (e[s + c] || '-')).join(' / ') + '</b></div>').join('') + '<div class="kv"><span>ADD</span><b>' + esc(e.add || '-') + '</b></div></div>' : '';
  sheet('<h2>' + esc(r.title || t(r.type)) + '</h2><div class="s">' + t(r.type) + ' · ' + esc(r.date || '') + (r.doctor ? ' · ' + esc(r.doctor) : '') + '</div>' + eyeT + (r.notes ? '<div class="card">' + esc(r.notes).replace(/\n/g, '<br>') + '</div>' : '') + '<div class="thumbs">' + r.files.map((f, i) => '<div class="th" style="width:96px;height:96px" data-fid="' + f.id + '" data-open="' + i + '"></div>').join('') + '</div><div class="acts"><button class="btn ghost" data-act="closeSheet">' + t('close') + '</button><button class="btn" id="ed">' + t('edit') + '</button></div>',
    (bg) => {
      $('#ed', bg).onclick = () => { closeSheet(bg); recForm(r.type, r); };
      bg.querySelectorAll('[data-open]').forEach((el) => { el.onclick = () => openAttachment(r.files[+el.dataset.open]); });
    });
}
async function openAttachment(fm) {
  const f = await fGet(fm.id); if (!f) return;
  if (f.type.startsWith('image/')) sheet('<img src="' + f.data + '" style="width:100%;border-radius:12px"><div class="acts"><button class="btn ghost" data-act="closeSheet">' + t('close') + '</button><button class="btn" id="sv">' + t('save') + '</button></div>', (bg) => { $('#sv', bg).onclick = () => saveBytes(f.name.replace(/\.[^.]+$/, '') + '.jpg', 'image/jpeg', f.data); });
  else saveBytes(f.name, f.type, f.data);
}
function simpleForm(title, fields, obj, list, mk, collect) {
  const isNew = !obj; const o = obj || mk();
  formSheet(title, fields(o), (bg) => { if (collect(bg, o) === false) return false; if (isNew) list().push(o); }, isNew ? null : () => { const l = list(); l.splice(l.indexOf(o), 1); });
}
const area = (id, v) => '<label>' + t('notes') + '</label><textarea id="' + id + '">' + esc(v || '') + '</textarea>';
function condForm(c) {
  simpleForm(t('conds'), (o) => fld('c-n', t('condName'), o.name) + fld('c-s', t('since'), o.since, 'number', 'inputmode="numeric" placeholder="2015"') + area('c-t', o.notes), c, () => P().conditions, () => ({ id: uid(), name: '', since: '', notes: '' }),
    (bg, o) => { o.name = val(bg, 'c-n').trim(); if (!o.name) return false; o.since = val(bg, 'c-s'); o.notes = val(bg, 'c-t'); });
}
function allergyForm(c) {
  simpleForm(t('allergies'), (o) => '<label>' + t('allergyKind') + '</label><select id="a-k"><option value="food"' + (o.kind !== 'drug' ? ' selected' : '') + '>' + t('food') + '</option><option value="drug"' + (o.kind === 'drug' ? ' selected' : '') + '>' + t('drug') + '</option></select>' + fld('a-n', t('allergen'), o.name) + fld('a-r', t('reaction'), o.reaction), c, () => P().allergies, () => ({ id: uid(), kind: 'food', name: '', reaction: '' }),
    (bg, o) => { o.name = val(bg, 'a-n').trim(); if (!o.name) return false; o.kind = val(bg, 'a-k'); o.reaction = val(bg, 'a-r'); });
}
function surgForm(c) {
  simpleForm(t('surgeries'), (o) => fld('s-n', t('surgName'), o.name) + fld('s-d', t('date'), o.date, 'date') + fld('s-h', t('hospital'), o.hospital) + area('s-t', o.notes), c, () => P().surgeries, () => ({ id: uid(), name: '', date: '', hospital: '', notes: '' }),
    (bg, o) => { o.name = val(bg, 's-n').trim(); if (!o.name) return false; o.date = val(bg, 's-d'); o.hospital = val(bg, 's-h'); o.notes = val(bg, 's-t'); });
}
function medForm(m) {
  const isNew = !m; const o = m || { id: uid(), name: '', dose: '', times: ['08:00'], regular: false, active: true, supply: '', created: todayStr() };
  const times = (o.times || []).slice();
  const drawT = (bg) => {
    $('#tm', bg).innerHTML = times.map((x, i) => '<div style="display:flex;gap:6px;margin-bottom:6px"><input type="time" value="' + x + '" data-ti="' + i + '"><button class="btn danger sm" data-td="' + i + '">✕</button></div>').join('');
    bg.querySelectorAll('[data-ti]').forEach((e) => { e.onchange = () => { times[+e.dataset.ti] = e.value || '08:00'; }; });
    bg.querySelectorAll('[data-td]').forEach((b) => { b.onclick = () => { times.splice(+b.dataset.td, 1); drawT(bg); }; });
  };
  const bg = formSheet(t('meds'), fld('m-n', t('medName'), o.name) + fld('m-d', t('dose'), o.dose, 'text', 'placeholder="500mg"') + '<label>' + t('times') + '</label><div id="tm"></div><button class="btn ghost sm" id="at">' + t('addTime') + '</button>' +
    fld('m-s', t('supply'), o.supply, 'number', 'inputmode="numeric"') + toggleRow(t('taking'), o.active !== false, 'x1') + toggleRow(t('isRegular'), !!o.regular, 'x2'),
    (bg) => {
      const n = val(bg, 'm-n').trim(); if (!n) { toast(t('medName')); return false; }
      o.name = n; o.dose = val(bg, 'm-d'); o.times = times.filter(Boolean).sort(); o.supply = val(bg, 'm-s'); if (o.supply !== '' && !o.supplyMax) o.supplyMax = +o.supply;
      o.active = bg.querySelector('[data-act=x1]').classList.contains('on'); o.regular = bg.querySelector('[data-act=x2]').classList.contains('on');
      if (isNew) P().meds.push(o); syncReminders();
    },
    isNew ? null : () => { const p = P(); p.meds = p.meds.filter((x) => x.id !== o.id); syncReminders(); });
  drawT(bg); $('#at', bg).onclick = () => { times.push('12:00'); drawT(bg); };
  bg.querySelectorAll('[data-act=x1],[data-act=x2]').forEach((b) => { b.onclick = () => b.classList.toggle('on'); });
}
function vitalForm(type, v) {
  const isNew = !v; const nw = new Date();
  const o = v || { id: uid(), type: type || 'bp', ts: dstr(nw) + 'T' + pad2(nw.getHours()) + ':' + pad2(nw.getMinutes()), v1: '', v2: '', note: '' };
  const bg = formSheet(t('vitals'), '<label>' + t('vType') + '</label><select id="v-t">' + ['bp', 'glucose', 'hr', 'weight', 'spo2', 'temp'].map((k) => '<option value="' + k + '"' + (k === o.type ? ' selected' : '') + '>' + t(k) + '</option>').join('') + '</select><div id="vf"></div>' + fld('v-ts', t('date'), o.ts, 'datetime-local') + fld('v-n', t('notes'), o.note),
    (bg) => {
      const ty = val(bg, 'v-t'); const a = val(bg, 'v-1'); if (!a) return false; if (ty === 'bp' && !val(bg, 'v-2')) return false;
      Object.assign(o, { type: ty, v1: a, v2: ty === 'bp' ? val(bg, 'v-2') : '', ts: val(bg, 'v-ts') || o.ts, note: val(bg, 'v-n') });
      if (isNew) P().vitals.push(o);
    }, isNew ? null : () => { const p = P(); p.vitals = p.vitals.filter((x) => x.id !== o.id); });
  const draw = () => {
    const ty = val(bg, 'v-t');
    $('#vf', bg).innerHTML = ty === 'bp' ? '<div class="two">' + fld('v-1', t('sys'), o.type === 'bp' ? o.v1 : '', 'number', 'inputmode="decimal"') + fld('v-2', t('dia'), o.type === 'bp' ? o.v2 : '', 'number', 'inputmode="decimal"') + '</div>' : fld('v-1', t(ty) + ' (' + t('unit_' + ty) + ')', o.type === ty ? o.v1 : '', 'number', 'inputmode="decimal" step="any"');
  };
  $('#v-t', bg).onchange = draw; draw();
}

/* ---------- emergency / share ---------- */
function emergencyText(p, withMeds) {
  const a = ageOf(p); const L = [];
  L.push((LANG === 'ar' ? 'بطاقة طوارئ طبية: ' : 'EMERGENCY MEDICAL CARD: ') + p.name + (a != null ? ' (' + a + ')' : ''));
  if (p.blood) L.push(t('blood') + ': ' + p.blood);
  if (p.allergies.length) L.push(t('allergies') + ': ' + p.allergies.map((x) => x.name + (x.reaction ? ' (' + x.reaction + ')' : '')).join('، '));
  if (p.conditions.length) L.push(t('conds') + ': ' + p.conditions.map((x) => x.name).join('، '));
  if (withMeds && activeMeds(p).length) L.push(t('currentMeds') + ': ' + activeMeds(p).map((m) => m.name + (m.dose ? ' ' + m.dose : '')).join('، '));
  if (p.cName || p.cPhone) L.push(t('contact') + ': ' + p.cName + ' ' + p.cPhone);
  if (p.notes) L.push(p.notes);
  return L.join('\n');
}
function emergencySheet(limited) {
  const p = P(); const a = ageOf(p);
  sheet('<div style="text-align:center">' + avatar(p, true) + '<h2 style="margin-top:8px">' + esc(p.name) + '</h2><div class="s">' + (a != null ? a + ' ' + t('years') : '') + '</div></div><div class="card emg" style="margin-top:12px">' +
    '<div class="kv"><span>' + t('blood') + '</span><b style="font-size:20px;color:var(--rd)"><bdi>' + esc(p.blood || '-') + '</bdi></b></div>' +
    '<div class="kv"><span>' + t('allergies') + '</span><b>' + (p.allergies.map((x) => esc(x.name)).join('، ') || t('none')) + '</b></div>' +
    '<div class="kv"><span>' + t('conds') + '</span><b>' + (p.conditions.map((x) => esc(x.name)).join('، ') || t('none')) + '</b></div>' +
    '<div class="kv"><span>' + t('currentMeds') + '</span><b>' + (activeMeds(p).map((m) => esc(m.name + ' ' + (m.dose || ''))).join('<br>') || t('none')) + '</b></div>' +
    (p.cName || p.cPhone ? '<div class="kv"><span>' + t('contact') + '</span><b>' + esc(p.cName) + '<br><a href="tel:' + esc(p.cPhone) + '" dir="ltr">' + esc(p.cPhone) + '</a></b></div>' : '') +
    (p.notes ? '<div class="kv"><span>' + t('notes') + '</span><b>' + esc(p.notes) + '</b></div>' : '') + '</div>' +
    '<div class="acts">' + (limited ? '' : '<button class="btn ghost" id="eq">' + ico('qr', 18) + ' ' + t('qr') + '</button><button class="btn ghost" id="es">' + ico('share', 18) + '</button>') + '<button class="btn" data-act="closeSheet">' + t('close') + '</button></div>',
    (bg) => { if (limited) return; $('#eq', bg).onclick = () => qrSheet(emergencyText(p, true)); $('#es', bg).onclick = () => shareOut(emergencyText(p, true)); });
}
function qrSheet(text) {
  let svg = '';
  try { qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; const q = qrcode(0, 'L'); q.addData(text); q.make(); svg = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
  catch (e) { try { const q = qrcode(0, 'L'); q.addData(emergencyText(P(), false)); q.make(); svg = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e2) { svg = '<div>QR: text too long</div>'; } }
  sheet('<h2>' + t('qr') + '</h2><div class="qr">' + svg + '</div><p class="s" style="text-align:center">' + t('qrN') + '</p><div class="acts"><button class="btn" data-act="closeSheet">' + t('close') + '</button></div>');
}
function shareOut(text) { window.__ext = Date.now(); if (NB) { try { NB.shareText(text, t('share')); } catch (e) {} } else if (navigator.share) navigator.share({ text }); else toast('share: n/a'); }
function reportText() {
  const p = P(), a = ageOf(p), L = [];
  L.push(t('reportTitle') + ': ' + p.name + (a != null ? ' (' + a + ')' : '') + ' · ' + todayStr());
  if (p.blood) L.push(t('blood') + ': ' + p.blood);
  if (p.conditions.length) L.push('\n' + t('conds') + ':\n' + p.conditions.map((x) => '- ' + x.name + (x.since ? ' (' + x.since + ')' : '')).join('\n'));
  if (p.allergies.length) L.push('\n' + t('allergies') + ':\n' + p.allergies.map((x) => '- ' + x.name + (x.reaction ? ' (' + x.reaction + ')' : '')).join('\n'));
  if (activeMeds(p).length) L.push('\n' + t('currentMeds') + ':\n' + activeMeds(p).map((m) => '- ' + m.name + ' ' + (m.dose || '') + ' ' + (m.times || []).join(' ')).join('\n'));
  if (p.surgeries.length) L.push('\n' + t('surgeries') + ':\n' + p.surgeries.map((x) => '- ' + x.name + ' ' + (x.date || '')).join('\n'));
  const vs = ['bp', 'glucose', 'hr', 'weight', 'spo2'].map((k) => { const v = lastVital(p, k); return v ? '- ' + t(k) + ': ' + (k === 'bp' ? v.v1 + '/' + v.v2 : v.v1) + ' ' + t('unit_' + k) + ' (' + v.ts.slice(0, 10) + ')' : null; }).filter(Boolean);
  if (vs.length) L.push('\n' + t('latestVitals') + ':\n' + vs.join('\n'));
  const rs = p.records.slice().sort((x, y) => (y.date || '').localeCompare(x.date || '')).slice(0, 8);
  if (rs.length) L.push('\n' + t('latestTests') + ':\n' + rs.map((r) => '- ' + (r.title || t(r.type)) + ' (' + t(r.type) + ' ' + (r.date || '') + ')').join('\n'));
  L.push('\n' + t('discShort'));
  return L.join('\n');
}
function switchSheet() {
  const list = ST.profiles.map((p) => '<div class="card" style="display:flex;gap:12px;align-items:center;margin:8px 0;' + (p.id === ST.active ? 'border-color:var(--g)' : '') + '" data-pick="' + p.id + '">' + avatar(p) + '<div class="grow t">' + esc(p.name) + '</div>' + (p.id === ST.active ? '<span class="chip">✓</span>' : '') + '</div>').join('');
  sheet('<h2>' + t('switchP') + '</h2>' + list + '<div class="acts"><button class="btn ghost" data-act="closeSheet">' + t('close') + '</button><button class="btn" id="np">' + ico('plus', 18) + ' ' + t('addProfile') + '</button></div>',
    (bg) => {
      bg.querySelectorAll('[data-pick]').forEach((e) => { e.onclick = () => { ST.active = e.dataset.pick; persist(); closeSheet(bg); ui.stack = []; render(); }; });
      $('#np', bg).onclick = () => { if (ST.profiles.length >= 5) { toast(t('max5')); return; } closeSheet(bg); profileForm(newProfile(''), true); };
    });
}

/* ---------- lock ---------- */
let pinBuf = '', fails = 0, lockedUntil = 0;
function tryBio() { if (ST.settings.bio && NB && NB.biometricAvailable()) setTimeout(() => NB.authenticate(t('bioPrompt'), t('usePin')), 350); }
function showLock() {
  if (!ST || !ST.settings.lock || !ST.settings.pinHash) return;
  ui.locked = true; document.querySelectorAll('.sheet-bg').forEach((e) => e.remove()); pinBuf = ''; drawLock(); render(); tryBio();
}
function drawLock(err) {
  let el = $('#lock'); if (!el) { el = document.createElement('div'); el.id = 'lock'; el.className = 'lock'; document.body.appendChild(el); }
  const bioOn = ST.settings.bio && NB && NB.biometricAvailable();
  el.innerHTML = '<div class="avatar big" style="background:rgba(255,255,255,.18)">' + ico('lock', 38) + '</div><h1>' + t('app') + '</h1><div>' + t('enterPin') + '</div><div class="dots">' + [0, 1, 2, 3].map((i) => '<i class="' + (i < pinBuf.length ? 'f' : '') + '"></i>').join('') + '</div><div class="err">' + (err || '') + '</div><div class="pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map((k) => k === '' ? '<span></span>' : '<button data-k="' + k + '">' + k + '</button>').join('') + '</div>' +
    (bioOn ? '<button class="lnk" id="bioBtn">' + t('bio') + '</button>' : '') + (ST.settings.emgOnLock ? '<button class="lnk" id="emgBtn">' + t('emgCard') + '</button>' : '');
  el.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => pinKey(b.dataset.k); });
  const bb = $('#bioBtn', el); if (bb) bb.onclick = () => NB.authenticate(t('bioPrompt'), t('usePin'));
  const eb = $('#emgBtn', el); if (eb) eb.onclick = () => emergencySheet(true);
}
async function pinKey(k) {
  if (Date.now() < lockedUntil) return drawLock(Math.ceil((lockedUntil - Date.now()) / 1000) + 's');
  if (k === '⌫') pinBuf = pinBuf.slice(0, -1); else if (pinBuf.length < 4) pinBuf += k;
  drawLock();
  if (pinBuf.length === 4) {
    const h = await pinHash(pinBuf, ST.settings.pinSalt);
    if (h === ST.settings.pinHash) unlock(); else { fails++; pinBuf = ''; if (fails >= 5) { lockedUntil = Date.now() + 30000; fails = 0; } drawLock(t('wrongPin')); }
  }
}
function unlock() { ui.locked = false; fails = 0; const el = $('#lock'); if (el) el.remove(); document.querySelectorAll('.sheet-bg').forEach((e) => e.remove()); render(); }
window.onBioResult = (ok) => { if (ok && ui.locked) unlock(); };
document.addEventListener('visibilitychange', () => {
  if (NB) return;
  if (document.visibilityState === 'hidden') { if (!window.__ext) window.onAppBackground(); }
  else setTimeout(() => { window.__ext = 0; }, 1200);
});
window.onAppBackground = () => { if (ST && ST.settings.lock && ST.settings.pinHash && !ui.locked) showLock(); };
function pinSetup(done) {
  let first = '';
  sheet('<h2 id="pt">' + t('setPin') + '</h2><input id="pi" type="password" inputmode="numeric" maxlength="4" autocomplete="off" style="font-size:26px;text-align:center;letter-spacing:12px"><div class="acts"><button class="btn ghost" data-act="closeSheet">' + t('cancel') + '</button><button class="btn" id="pn">' + t('ok') + '</button></div>',
    (bg) => {
      $('#pn', bg).onclick = async () => {
        const v = $('#pi', bg).value; if (!/^\d{4}$/.test(v)) return;
        if (!first) { first = v; $('#pi', bg).value = ''; $('#pt', bg).textContent = t('confirmPin'); return; }
        if (v !== first) { first = ''; $('#pi', bg).value = ''; $('#pt', bg).textContent = t('setPin'); toast(t('pinMismatch')); return; }
        const salt = await b64(crypto.getRandomValues(new Uint8Array(16)));
        ST.settings.pinSalt = salt; ST.settings.pinHash = await pinHash(v, salt); ST.settings.lock = true; persist(); closeSheet(bg); if (done) done();
      };
      setTimeout(() => $('#pi', bg).focus(), 100);
    });
}

/* ---------- actions ---------- */
const A = {
  nudge: () => { ui.tab = 'more'; ui.stack = [{ v: 'backup' }]; render(); },
  installApp: async () => { if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; render(); } },
  tab: (e) => { ui.tab = e.dataset.v; ui.stack = []; render(); },
  pop: () => { ui.stack.pop(); render(); },
  push: (e) => { ui.stack.push({ v: e.dataset.v }); render(); },
  openSection: (e) => { if (ui.tab === 'home') ui.tab = 'files'; ui.stack = [{ v: 'section', k: e.dataset.v }]; render(); },
  closeSheet: () => closeSheet(),
  agree: () => { ST.agreed = true; persist(); render(); },
  toggleLang: () => { LANG = LANG === 'ar' ? 'en' : 'ar'; ST.lang = LANG; persist(); syncReminders(); render(); },
  createFirst: () => { const n = ($('#fp-name').value || '').trim(); if (!n) return; const p = newProfile(n); ST.profiles.push(p); ST.active = p.id; persist(); render(); },
  switchSheet: () => switchSheet(),
  emergency: () => emergencySheet(false),
  shareReport: () => {
    const txt = reportText();
    sheet('<h2>' + t('share') + '</h2><div class="card" style="white-space:pre-wrap;font-size:13px;line-height:1.7;max-height:45vh;overflow:auto">' + esc(txt) + '</div><div class="acts"><button class="btn ghost" id="qq">' + ico('qr', 18) + ' QR</button><button class="btn" id="ss">' + t('shareWA') + '</button></div><div class="acts"><button class="btn ghost" data-act="closeSheet">' + t('close') + '</button></div>',
      (bg) => { $('#ss', bg).onclick = () => shareOut(txt); $('#qq', bg).onclick = () => qrSheet(emergencyText(P(), true)); });
  },
  takeDose: (e) => {
    const p = P(), k = logKey(todayStr(), e.dataset.id, e.dataset.tm), m = p.meds.find((x) => x.id === e.dataset.id);
    const hasSup = m && m.supply !== '' && m.supply != null;
    if (p.medLog[k]) { delete p.medLog[k]; if (hasSup) m.supply = +m.supply + 1; } else { p.medLog[k] = 1; if (hasSup && +m.supply > 0) m.supply = +m.supply - 1; }
    persist(); render();
  },
  addMed: () => medForm(), editMed: (e) => medForm(P().meds.find((m) => m.id === e.dataset.id)),
  addRec: (e) => recForm(e.dataset.v), viewRec: (e) => viewRec(e.dataset.id),
  addVital: (e) => vitalForm(e.dataset.v), editVital: (e) => vitalForm(null, P().vitals.find((v) => v.id === e.dataset.id)),
  vitalHist: (e) => { ui.stack.push({ v: 'vitalHist', k: e.dataset.v }); render(); },
  addCond: () => condForm(), editCond: (e) => condForm(P().conditions.find((x) => x.id === e.dataset.id)),
  addAllergy: () => allergyForm(), editAllergy: (e) => allergyForm(P().allergies.find((x) => x.id === e.dataset.id)),
  addSurg: () => surgForm(), editSurg: (e) => surgForm(P().surgeries.find((x) => x.id === e.dataset.id)),
  editProfile: () => profileForm(P(), false),
  calc: (e) => { ui.stack.push({ v: 'calc', k: e.dataset.v }); render(); }, runCalc: (e) => runCalc(e.dataset.v),
  tglReminders: () => { ST.settings.reminders = !ST.settings.reminders; persist(); syncReminders(); if (ST.settings.reminders && NB) NB.requestNotifPermission(); render(); },
  askNotif: () => { if (NB) NB.requestNotifPermission(); toast(t('notifNeeded')); },
  tglLock: () => { if (ST.settings.lock) confirmSheet(t('lockOn') + '؟', () => { ST.settings.lock = false; ST.settings.bio = false; ST.settings.pinHash = null; persist(); render(); }); else pinSetup(render); },
  changePin: () => pinSetup(() => toast(t('ok'))),
  tglBio: () => { if (!NB || !NB.biometricAvailable()) { toast(t('bioNA')); return; } ST.settings.bio = !ST.settings.bio; persist(); render(); },
  tglEmgLock: () => { ST.settings.emgOnLock = !ST.settings.emgOnLock; persist(); render(); },
  tglSecure: () => { ST.settings.secure = !ST.settings.secure; persist(); if (NB) NB.setSecure(ST.settings.secure); render(); },
  doBackup: () => {
    sheet('<h2>' + t('backup') + '</h2><p class="s">' + t('backupWarn') + '</p>' + fld('bk-p', t('backupPwd'), '', 'password') + '<div class="acts"><button class="btn ghost" data-act="closeSheet">' + t('cancel') + '</button><button class="btn" id="bk">' + t('backupDo') + '</button></div>',
      (bg) => { $('#bk', bg).onclick = async () => { const pw = $('#bk-p', bg).value; if (pw.length < 6) return; closeSheet(bg); const txt = await makeBackup(pw); const ok = await saveOut('medfile-backup-' + todayStr() + '.mfbak', 'application/octet-stream', txt); if (ok) { ST.settings.lastBackup = todayStr(); persist(); } toast(ok ? t('backupSaved') : t('backupFail')); }; });
  },
  doRestore: () => {
    sheet('<h2>' + t('restoreDo') + '</h2><p class="s">' + t('restoreWarn') + '</p>' + fld('rs-p', t('backupPwd'), '', 'password') + '<div class="acts"><button class="btn ghost" data-act="closeSheet">' + t('cancel') + '</button><button class="btn" id="rs">' + t('restoreDo') + '</button></div>',
      (bg) => {
        $('#rs', bg).onclick = async () => {
          const pw = $('#rs-p', bg).value; const fs = await pickFiles('*/*', false); if (!fs.length) return;
          try {
            const txt = await fs[0].text(); const d = await readBackup(txt, pw);
            await tx('files', 'readwrite', (s) => s.clear()); for (const f of d.files) await fPut(f);
            ST = d.state; LANG = ST.lang || 'ar'; await kvSet('state', ST); closeSheet(bg); ui.stack = []; ui.tab = 'home';
            syncReminders(); if (NB) NB.setSecure(!!ST.settings.secure); render(); toast(t('restoreOk'));
          } catch (e) { toast(t('restoreBad')); }
        };
      });
  },
  wipe: () => confirmSheet(t('wipeQ'), async () => { await tx('files', 'readwrite', (s) => s.clear()); ST = newState(); ST.lang = LANG; await kvSet('state', ST); syncReminders(); ui.stack = []; ui.tab = 'home'; render(); }, true)
};
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const a = A[el.dataset.act]; if (a) a(el, ev);
});

/* ---------- boot ---------- */
(async function () {
  try { DB = await idb(); ST = (await kvGet('state')) || newState(); } catch (e) { ST = newState(); }
  if (!ST.settings) ST.settings = newState().settings;
  LANG = ST.lang || 'ar';
  if (NB && ST.settings.secure) NB.setSecure(true);
  if (ST.settings.lock && ST.settings.pinHash) { ui.locked = true; pinBuf = ''; render(); drawLock(); tryBio(); } else render();
  syncReminders();
  if (!NB && navigator.storage && navigator.storage.persist) { try { await navigator.storage.persist(); } catch (e) {} }
  window.__ready = true;
})();
