'use strict';
/* ============================================================
   a17 · الإصدار 2.6 (11 ديسمبر 2026)
   تسجيل التسميع بالميكروفون. التسجيلات تُحفظ على جهاز من سجّلها فقط
   (قاعدة IndexedDB منفصلة اسمها masjid-rec)، ولا شيء في جدول Google ولا في قاعدة المنصة.
   - المعلم: 🎙 بجانب كل طالب في «التسميع»، وقائمة «تسجيلات التسميع» في ملف الطالب (استماع، تنزيل، إرسال، حذف، إضافة من ملف).
   - الولي: «🎙 سجّل تسميع ابنك» في بوابة الأولياء، ثم إرساله للمعلم (واتساب) أو تنزيله.
   - الإعدادات: التسجيلات على هذا الجهاز، المساحة، حذف القديم.
   ============================================================ */
const APPV8 = '2.6', APPD8 = '2026-12-11';
if (typeof CHANGES != 'undefined') CHANGES.unshift([APPV8, APPD8, [
  '🎙 تسجيل التسميع: زر بجانب كل طالب في «التسميع»، يسجّل قراءته ويعيدها ويحفظها على جهاز المعلم.',
  'في ملف الطالب «تسجيلات التسميع»: استماع، تنزيل، إرسال بواتساب، حذف، وإضافة تسجيل وصل من الولي.',
  'في بوابة الأولياء «🎙 سجّل تسميع ابنك»: يقرأ الطالب في البيت ويرسل الولي التسجيل إلى المعلم.',
  'التسجيلات تبقى على جهاز من سجّلها فقط، ولا تُرفع إلى أي مكان إلا بإرساله هو. إدارة المساحة من الإعدادات.']]);

document.head.insertAdjacentHTML('beforeend', `<style>
#rd17{max-width:520px;width:94vw}#rd17 .rdb{text-align:center}#rd17 .tm{font-size:40px;font-weight:700;font-variant-numeric:tabular-nums;margin:6px 0}
#rd17 .lv{height:14px;border-radius:9px;background:var(--line);overflow:hidden;margin:8px 0}#rd17 .lv i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--emerald),#E8C468,var(--red));transition:width .08s}
#rd17 .big{font-size:20px;padding:16px 22px;justify-content:center}#rd17 .dot{display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--red);animation:bl 1s infinite;vertical-align:middle;margin-inline-end:6px}
@keyframes bl{50%{opacity:.2}}#rd17 audio,.rl17 audio{width:100%;margin:8px 0}
.rl17 .it{border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:8px 0;background:var(--paper)}.rl17 .it .mt{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:13.5px}
.rec .mic17{margin-inline-end:6px}.prr17{border:2px dashed var(--gold)}
</style>`);

/* ---------- التخزين على الجهاز (قاعدة منفصلة) ---------- */
const RDB = {
  db: null,
  open() { if (this.db) return Promise.resolve(this.db); return new Promise((ok, no) => { const r = indexedDB.open('masjid-rec', 1); r.onupgradeneeded = () => { const s = r.result.createObjectStore('r', { keyPath: 'id' }); s.createIndex('num', 'num'); }; r.onsuccess = () => { this.db = r.result; ok(this.db); }; r.onerror = () => no(r.error); }); },
  async tx(mode, fn) { const db = await this.open(); return new Promise((ok, no) => { const t = db.transaction('r', mode), st = t.objectStore('r'); let out; const q = fn(st); if (q) q.onsuccess = () => { out = q.result; }; t.oncomplete = () => ok(out); t.onerror = () => no(t.error); }); },
  put(o) { return this.tx('readwrite', s => s.put(o)); },
  del(id) { return this.tx('readwrite', s => s.delete(id)); },
  get(id) { return this.tx('readonly', s => s.get(id)); },
  byNum(n) { return this.tx('readonly', s => s.index('num').getAll(n)).then(L => (L || []).sort((a, b) => b.ts - a.ts)); },
  all() { return this.tx('readonly', s => s.getAll()).then(L => (L || []).sort((a, b) => b.ts - a.ts)); }
};
const persist17 = () => { try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {} };
const fmtSz = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' م.ب' : Math.max(1, Math.round(b / 1024)) + ' ك.ب';
const fmtDur = s => { s = Math.round(s || 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const recMime = () => { if (!window.MediaRecorder) return ''; for (const m of ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm']) try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) {} return ''; };
const extOf = m => /mp4|aac|m4a/.test(m) ? 'm4a' : /ogg/.test(m) ? 'ogg' : /mpeg|mp3/.test(m) ? 'mp3' : /wav/.test(m) ? 'wav' : 'webm';
const fileName17 = r => `تسميع-${(r.name || r.num || '').replace(/\s+/g, '-')}-${dstr(new Date(r.ts))}.${extOf(r.mime)}`;

/* ---------- المسجّل ---------- */
const RD = { st: null, mr: null, chunks: [], t0: 0, el: 0, tick: 0, ac: null, an: null, raf: 0, blob: null, url: '', ctx: null };
function rdStopStream() { try { RD.st && RD.st.getTracks().forEach(t => t.stop()); } catch (e) {} RD.st = null; try { RD.ac && RD.ac.close(); } catch (e) {} RD.ac = null; cancelAnimationFrame(RD.raf); clearInterval(RD.tick); }
function rdOpen(ctx) { // ctx: {num, name, sub, who, kind, from}
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !recMime()) return toast('هذا المتصفح لا يدعم التسجيل الصوتي. جرّبوا Chrome');
  Object.assign(RD, { ctx, chunks: [], blob: null, el: 0 }); if (RD.url) { URL.revokeObjectURL(RD.url); RD.url = ''; }
  let D = $('#rd17'); if (!D) { D = document.createElement('dialog'); D.id = 'rd17'; document.body.append(D); D.addEventListener('close', () => { try { RD.mr && RD.mr.state != 'inactive' && RD.mr.stop(); } catch (e) {} rdStopStream(); }); }
  rdDraw('ready'); if (!D.open) D.showModal();
}
function rdDraw(state) {
  const D = $('#rd17'), c = RD.ctx; if (!D) return;
  const top = `<div class="head" style="margin-bottom:4px"><div style="text-align:start"><h2 style="margin:0">🎙 ${esc(c.name)}</h2><p class="mut" style="margin:2px 0">${esc(c.sub || '')}</p></div><button class="btn ghost sm" data-d="x">✖</button></div>`;
  let body = '';
  if (state == 'ready') body = `<p class="mut">اضغط «ابدأ التسجيل» ثم يقرأ الطالب. يُحفظ التسجيل على هذا الجهاز فقط.</p><div class="tm">0:00</div><button class="btn big" data-d="go">⏺ ابدأ التسجيل</button>`;
  else if (state == 'rec') body = `<p><span class="dot"></span><b>جارٍ التسجيل…</b></p><div class="tm" id="rdtm">0:00</div><div class="lv"><i id="rdlv"></i></div><div class="tools" style="justify-content:center"><button class="btn danger big" data-d="stop">⏹ إيقاف</button><button class="btn ghost" data-d="pause" id="rdps">⏸ إيقاف مؤقت</button></div>`;
  else if (state == 'done') body = `<p><b>✔ انتهى التسجيل</b> · ${fmtDur(RD.el)} · ${fmtSz(RD.blob.size)}</p><audio controls src="${RD.url}"></audio>
    <label class="form" style="text-align:start"><span class="mut">ملاحظة (اختيارية)</span><input id="rdnote" maxlength="120" placeholder="مثل: سورة الملك، من الآية 1 إلى 10"></label>
    <div class="tools" style="justify-content:center"><button class="btn big" data-d="save">💾 احفظ على هذا الجهاز</button>${c.from == 'parent' ? '<button class="btn gold big" data-d="send">📤 احفظ وأرسل للمعلم</button>' : ''}<button class="btn ghost" data-d="redo">↺ أعد التسجيل</button></div>`;
  else if (state == 'err') body = `<p class="bad">تعذّر فتح الميكروفون.</p><p class="mut" style="font-size:13.5px">اسمحوا للمتصفح باستعمال الميكروفون: اضغطوا رمز القفل بجانب عنوان الموقع ← الميكروفون ← سماح، ثم أعيدوا المحاولة.</p><button class="btn" data-d="go">↺ أعد المحاولة</button>`;
  D.innerHTML = `<div class="dl rdb">${top}${body}</div>`;
  D.onclick = e => { const b = e.target.closest('[data-d]'); if (b) rdAct(b.dataset.d); };
}
async function rdAct(k) {
  const D = $('#rd17');
  if (k == 'x') return D.close();
  if (k == 'go' || k == 'redo') {
    rdStopStream(); if (RD.url) { URL.revokeObjectURL(RD.url); RD.url = ''; } RD.chunks = []; RD.blob = null;
    try { RD.st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { return rdDraw('err'); }
    const m = recMime(); try { RD.mr = new MediaRecorder(RD.st, { mimeType: m, audioBitsPerSecond: 32000 }); } catch (e) { RD.mr = new MediaRecorder(RD.st); }
    RD.mr.ondataavailable = e => { if (e.data && e.data.size) RD.chunks.push(e.data); };
    RD.mr.onstop = () => { RD.blob = new Blob(RD.chunks, { type: (RD.mr.mimeType || m || 'audio/webm').split(';')[0] }); RD.url = URL.createObjectURL(RD.blob); rdStopStream(); rdDraw('done'); };
    RD.mr.start(1000); RD.t0 = Date.now(); RD.el = 0; rdDraw('rec'); persist17();
    RD.tick = setInterval(() => { if (RD.mr.state == 'recording') RD.el = (Date.now() - RD.t0) / 1000; const t = $('#rdtm'); if (t) t.textContent = fmtDur(RD.el); if (RD.el >= 900) rdAct('stop'); }, 250);
    try { RD.ac = new (window.AudioContext || window.webkitAudioContext)(); const src = RD.ac.createMediaStreamSource(RD.st); RD.an = RD.ac.createAnalyser(); RD.an.fftSize = 512; src.connect(RD.an); const buf = new Uint8Array(RD.an.fftSize);
      const loop = () => { if (!RD.an || !RD.st) return; RD.an.getByteTimeDomainData(buf); let mx = 0; for (const v of buf) mx = Math.max(mx, Math.abs(v - 128)); const lv = $('#rdlv'); if (lv) lv.style.width = Math.min(100, mx * 1.6) + '%'; RD.raf = requestAnimationFrame(loop); }; loop(); } catch (e) {}
    return;
  }
  if (k == 'pause') { const b = $('#rdps'); if (RD.mr.state == 'recording') { RD.mr.pause(); RD.el = (Date.now() - RD.t0) / 1000; b.textContent = '▶ متابعة'; } else if (RD.mr.state == 'paused') { RD.t0 = Date.now() - RD.el * 1000; RD.mr.resume(); b.textContent = '⏸ إيقاف مؤقت'; } return; }
  if (k == 'stop') { clearInterval(RD.tick); if (RD.mr && RD.mr.state != 'inactive') { if (RD.mr.state == 'recording') RD.el = (Date.now() - RD.t0) / 1000; RD.mr.stop(); } return; }
  if (k == 'save' || k == 'send') {
    const c = RD.ctx, note = ($('#rdnote') || {}).value || '';
    const r = { id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), num: c.num, name: c.name, ts: Date.now(), dur: Math.round(RD.el), mime: RD.blob.type, size: RD.blob.size, kind: c.kind || '', sub: c.sub || '', who: c.who || '', from: c.from || 'staff', note: note.trim(), blob: RD.blob };
    try { await RDB.put(r); } catch (e) { return toast('تعذّر الحفظ: مساحة الجهاز ممتلئة؟'); }
    D.close(); toast('💾 حُفظ التسجيل على هذا الجهاز');
    if (k == 'send') shareRec(r); refreshRecLists(c.num);
  }
}
async function shareRec(r) {
  const f = new File([r.blob], fileName17(r), { type: r.mime }), txt = `🎙 تسميع ${r.name}${r.note ? ' · ' + r.note : ''} · ${fmtD(dstr(new Date(r.ts)))}`;
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: txt, title: txt }); return; } } catch (e) { if (e && e.name == 'AbortError') return; }
  dlFile(r); toast('نُزّل الملف. أرسلوه بواتساب كمرفق (📎 ← مستند أو صوت)');
}
function dlFile(r) { const a = document.createElement('a'), u = URL.createObjectURL(r.blob); a.href = u; a.download = fileName17(r); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }

/* ---------- قائمة التسجيلات ---------- */
async function recListHTML(num, canStaff) {
  let L = []; try { L = await RDB.byNum(num); } catch (e) {}
  const urls = L.map(r => URL.createObjectURL(r.blob)); setTimeout(() => urls.forEach(u => URL.revokeObjectURL(u)), 600000);
  return `<div class="rl17">${L.length ? L.map((r, i) => `<div class="it"><div class="mt"><span>${r.from == 'parent' ? '🏠' : r.from == 'file' ? '📎' : '🎙'} ${esc(fmtD(dstr(new Date(r.ts))))} ${esc(hm(new Date(r.ts)))} · ${fmtDur(r.dur)}${r.sub ? ' · ' + esc(r.sub) : ''}</span><span class="mut">${fmtSz(r.size)}</span></div>${r.note ? `<div style="font-size:14px">📝 ${esc(r.note)}</div>` : ''}<audio controls preload="none" src="${urls[i]}"></audio>
    <div class="tools"><button class="btn ghost sm" data-a="rlSend" data-r="${r.id}">📤 أرسل</button><button class="btn ghost sm" data-a="rlDl" data-r="${r.id}">⬇ نزّل</button><button class="btn ghost sm" data-a="rlDel" data-r="${r.id}" data-n="${esc(num)}">🗑 احذف</button></div></div>`).join('') : '<p class="mut" style="font-size:14px">لا تسجيلات لهذا الطالب على هذا الجهاز.</p>'}
    ${canStaff ? `<div class="tools"><button class="btn sm" data-a="rdNew" data-n="${esc(num)}">🎙 سجّل الآن</button><label class="btn ghost sm">📎 أضف تسجيلًا من ملف (مثل تسجيل وصل من الولي)<input type="file" accept="audio/*,video/*,.ogg,.opus,.m4a,.mp3,.aac,.wav,.webm" hidden data-addrec="${esc(num)}"></label></div>` : ''}</div>`;
}
async function refreshRecLists(num) {
  for (const box of document.querySelectorAll(`[data-rlbox="${CSS.escape(num)}"]`)) box.innerHTML = await recListHTML(num, box.dataset.staff == '1');
}
document.addEventListener('change', async e => {
  const t = e.target; if (!t || !t.dataset || !t.dataset.addrec) return; const f = t.files && t.files[0]; t.value = ''; if (!f) return; const s = S.stu[t.dataset.addrec]; if (!s) return;
  if (f.size > 60 * 1048576) return toast('الملف كبير جدًا (أكثر من 60 م.ب)');
  let dur = 0; try { dur = await new Promise(ok => { const a = new Audio(), u = URL.createObjectURL(f); a.preload = 'metadata'; a.onloadedmetadata = () => { ok(isFinite(a.duration) ? a.duration : 0); URL.revokeObjectURL(u); }; a.onerror = () => ok(0); a.src = u; setTimeout(() => ok(0), 4000); }); } catch (x) {}
  await RDB.put({ id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), num: s.num, name: fullName(s), ts: Date.now(), dur: Math.round(dur), mime: f.type || 'audio/ogg', size: f.size, kind: '', sub: 'ملف: ' + f.name.slice(0, 40), who: (ME() || {}).name || '', from: 'file', note: '', blob: f });
  persist17(); toast('أُضيف التسجيل'); refreshRecLists(s.num);
});
{ const _sh = studentHTML; studentHTML = function (s) {
  const h = _sh(s); if (!ME() || !canEdit(s)) return h;
  setTimeout(() => refreshRecLists(s.num), 0);
  const box = `<div class="panel" style="margin-top:12px"><h3>🎙 تسجيلات التسميع <span class="mut" style="font-size:13px">(على هذا الجهاز فقط)</span></h3><div data-rlbox="${esc(s.num)}" data-staff="1"><p class="mut">…</p></div></div>`;
  return /<\/div>\s*$/.test(h) ? h.replace(/<\/div>\s*$/, box + '</div>') : h + box;
}; }

/* ---------- التسميع: زر 🎙 لكل طالب ---------- */
wrapV('recite', o => {
  o(); main.querySelectorAll('.rec').forEach(r => { const b = r.querySelector('[data-s]'), s = b && S.stu[b.dataset.s]; if (!s || r.querySelector('.mic17')) return; const g = r.querySelector('.gr');
    if (g) g.insertAdjacentHTML('afterbegin', `<button class="btn ghost sm mic17" data-a="rdNew" data-n="${esc(s.num)}" title="سجّل تسميع ${esc(fullName(s))}">🎙</button>`); });
});

/* ---------- بوابة الأولياء ---------- */
wrapV('parent', o => {
  o(); if (!V.parent.html || $('#prr17')) return; const c = main.querySelector('.pcard .code'), num = c && c.textContent.trim(), nm = (main.querySelector('.pcard h2') || {}).textContent || ''; if (!num) return;
  const at = main.querySelector('.pcard'); if (!at) return;
  at.insertAdjacentHTML('afterend', `<div class="panel prr17" id="prr17"><h3>🎙 سجّل تسميع ${esc(nm)}</h3><p class="mut" style="font-size:14px">يقرأ ابنكم ما حفظه، ثم أرسلوا التسجيل إلى معلم الحلقة بواتساب. التسجيل يبقى على هاتفكم ولا يُرفع إلى المنصة.</p>
  <div class="tools"><button class="btn gold" data-a="prRec" data-n="${esc(num)}" data-nm="${esc(nm)}">🎙 ابدأ تسجيل التسميع</button></div><div data-rlbox="${esc(num)}" data-staff="0"></div></div>`);
  refreshRecLists(num);
});

/* ---------- الإعدادات: التسجيلات على هذا الجهاز ---------- */
async function recStorePanel() {
  if ($('#rsp17')) return; const p = document.createElement('div'); p.className = 'panel'; p.id = 'rsp17'; p.innerHTML = '<h3>🎙 تسجيلات التسميع على هذا الجهاز</h3><p class="mut">…</p>'; const dp = $('#adhp') || $('#awp') || $('#devp'); dp ? dp.before(p) : main.append(p);
  let L = []; try { L = await RDB.all(); } catch (e) {} const tot = L.reduce((a, r) => a + (r.size || 0), 0); let est = '';
  try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); est = ` · المتاح للمتصفح نحو ${fmtSz(Math.max(0, (e.quota || 0) - (e.usage || 0)))}`; } } catch (e) {}
  const old = L.filter(r => r.ts < Date.now() - 30 * 864e5);
  p.innerHTML = `<h3>🎙 تسجيلات التسميع على هذا الجهاز</h3><p>${L.length} تسجيلًا · ${fmtSz(tot)}${est}</p>
  <p class="mut" style="font-size:13px">تبقى على هذا الجهاز وحده. مسح بيانات المتصفح أو تغيير الهاتف يحذفها، فنزّلوا ما تريدون الاحتفاظ به.</p>
  <div class="tools">${old.length ? `<button class="btn ghost sm" data-a="rsOld">🗑 احذف الأقدم من 30 يومًا (${old.length})</button>` : ''}${L.length ? '<button class="btn danger sm" data-a="rsAll">🗑 احذف كل التسجيلات</button>' : ''}</div>`;
}

/* ---------- الأفعال ---------- */
Object.assign(A5, {
  rdNew(el) { const s = S.stu[el.dataset.n]; if (!s) return; const rv = V.recite.k == 'r' && VIEW == 'recite';
    rdOpen({ num: s.num, name: fullName(s), sub: (rv ? 'مراجعة' : 'حفظ') + ' · ' + (typeof posX == 'function' ? posX(s) : pos(s)).replace(/ /g, ' '), who: (ME() || {}).name || '', kind: rv ? 'r' : 'n', from: 'staff' }); },
  prRec(el) { rdOpen({ num: el.dataset.n, name: el.dataset.nm || el.dataset.n, sub: 'تسميع من البيت', who: 'الولي', kind: 'h', from: 'parent' }); },
  async rlSend(el) { const r = await RDB.get(el.dataset.r); if (r) shareRec(r); },
  async rlDl(el) { const r = await RDB.get(el.dataset.r); if (r) dlFile(r); },
  async rlDel(el) { const a = await ask2('<h2>🗑 حذف التسجيل</h2><p>يُحذف من هذا الجهاز نهائيًا.</p>', [['ok', 'احذف', 'danger'], ['', 'إلغاء', 'ghost']]); if (a.k != 'ok') return; await RDB.del(el.dataset.r); toast('حُذف التسجيل'); refreshRecLists(el.dataset.n); },
  async rsOld() { const L = (await RDB.all()).filter(r => r.ts < Date.now() - 30 * 864e5); const a = await ask2(`<h2>🗑 حذف ${L.length} تسجيلًا أقدم من 30 يومًا</h2><p class="mut">من هذا الجهاز فقط.</p>`, [['ok', 'احذف', 'danger'], ['', 'إلغاء', 'ghost']]); if (a.k != 'ok') return; for (const r of L) await RDB.del(r.id); toast('حُذفت'); $('#rsp17') && $('#rsp17').remove(); recStorePanel(); },
  async rsAll() { const a = await ask2('<h2>🗑 حذف كل تسجيلات التسميع</h2><p>من هذا الجهاز فقط، نهائيًا. نزّلوا ما تريدون الاحتفاظ به أولًا.</p>', [['ok', 'احذف الكل', 'danger'], ['', 'إلغاء', 'ghost']]); if (a.k != 'ok') return; for (const r of await RDB.all()) await RDB.del(r.id); toast('حُذفت كل التسجيلات'); $('#rsp17') && $('#rsp17').remove(); recStorePanel(); }
});

/* ---------- الإصدار والخصوصية والدليل ---------- */
{ const _s = V.settings; V.settings = function () {
  _s(); recStorePanel().catch(() => {});
  const dp = $('#devp'); if (!dp) return; const v = dp.querySelector('h3 b'); if (v) v.textContent = APPV8; const h3 = dp.querySelector('h3'); if (h3) h3.innerHTML = h3.innerHTML.replace(/\(\d+ [^)]*2026\)/, '(' + fmtD(APPD8) + ')');
  dp.querySelectorAll('.devt .pill').forEach(x => { const t = x.textContent.replace(' · يحتاج تحديثًا', '').trim(); if (!/^\d/.test(t)) return; if (t == APPV8) { x.className = 'pill ok'; x.textContent = t; } else { x.className = 'pill warn'; x.textContent = t + ' · يحتاج تحديثًا'; } });
}; }
{ const _p = V.privacy; if (_p) V.privacy = function () { _p(); const ul = main.querySelectorAll('.legal ul')[1]; if (ul) ul.insertAdjacentHTML('beforeend', '<li>تسجيلات التسميع الصوتية تبقى على جهاز من سجّلها (المعلم أو الولي) فقط، ولا تُرفع إلى المنصة ولا إلى جدول Google، ولا تصل إلى أحد إلا إذا أرسلها صاحبها بنفسه.</li>'); }; }
credit = function () { document.querySelectorAll('.foot .credit').forEach(c => { c.innerHTML = `تطوير donialabstech · <span class="vlink" data-v="changes">الإصدار ${APPV8}</span>`; }); };
{ const _c = V.changes; V.changes = function () { _c(); const p = main.querySelector('.head p'); if (p) p.textContent = `الإصدار الحالي ${APPV8} · ${fmtD(APPD8)}`; }; }
whatsNew = function () {
  if (window.QS_DEMO || !META.me || !ME() || VIEW == 'scr' || VIEW == 'tv' || dlg.open) return; let seen = ''; try { seen = localStorage.getItem('seenv') || ''; } catch (e) {}
  if (seen == APPV8) return; try { localStorage.setItem('seenv', APPV8); } catch (e) {}
  const L = CHANGES.filter(c => c[0] == APPV8 || c[0] == '2.5').flatMap(c => c[2]);
  dlg.innerHTML = `<div class="dl"><h2>🆕 تحدّثت المنصة إلى الإصدار ${APPV8}</h2><ul style="margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:6px">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="tools"><button class="btn" data-a="close">حسنًا</button><button class="btn ghost" data-v="changes">سجل التحديثات</button></div></div>`; dlg.showModal();
};
regDev = function () {
  if (window.QS_DEMO || !S || !META.me || !ME()) return; const c = S.devs[META.dev] || {};
  if (c.ver != APPV8 || c.u != META.me || c.ua != uaShort() || !!c.gs != !!META.gs) emit('dev', { id: META.dev, ver: APPV8, u: META.me, ua: uaShort(), gs: META.gs ? 1 : 0 });
};
GUIDE.push(['🎙', 'تسجيل التسميع', [
  'في «التسميع» زر 🎙 بجانب كل طالب: «ابدأ التسجيل» ثم يقرأ الطالب، ثم «إيقاف». استمع وأعد التسجيل إن شئت، ثم «احفظ على هذا الجهاز». التقدير يبقى بأزرار التسميع المعتادة.',
  'في ملف الطالب «🎙 تسجيلات التسميع»: استماع، «📤 أرسل» (واتساب في الهاتف)، «⬇ نزّل»، «🗑 احذف»، و«📎 أضف تسجيلًا من ملف» لتسجيل وصل من الولي.',
  'الولي: في بوابة الأولياء «🎙 ابدأ تسجيل التسميع»، يقرأ الابن في البيت، ثم «احفظ وأرسل للمعلم» فيُفتح واتساب لاختيار المعلم.',
  'التسجيلات على الجهاز الذي سُجّلت فيه فقط، ولا شيء في جدول Google. مسح بيانات المتصفح يحذفها: نزّلوا المهم. المساحة والحذف من الإعدادات ← «تسجيلات التسميع على هذا الجهاز».',
  'إن لم يعمل الميكروفون: اسمحوا له من رمز القفل بجانب عنوان الموقع ← الميكروفون ← سماح.']]);
