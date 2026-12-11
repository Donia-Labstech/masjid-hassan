'use strict';
/* ============================================================
   a16 · الإصدار 2.5 (11 ديسمبر 2026)
   حقن إضافي: لا نوع سجل جديد، ولا تعديل لجدول Google ولا للسكربت.
   1) «📢 المناداة»: الجهاز ينطق أسماء الطلاب، والمعلم يضغط حاضر/غائب (نفس سجلات att/abs الحالية).
      اختياريًا: الاستماع لكلمة «حاضر/نعم/موجود».
   2) «🕌 الأذان»: إعداد خاص بكل جهاز (localStorage)، يرفع الأذان عند دخول الوقت والمنصة مفتوحة.
      الصوتان اختارهما المسجد: audio/adhan.mp3 (الصلوات) وaudio/adhan-fajr.mp3 (الفجر). لتغييرهما استبدل الملفين بالاسمين نفسيهما.
   ============================================================ */
const APPV7 = '2.5', APPD7 = '2026-12-11';
if (typeof CHANGES != 'undefined') CHANGES.unshift([APPV7, APPD7, [
  '«📢 المناداة» في صفحة الحضور: ينطق الجهاز اسم كل طالب ويُظهر صورته، والمعلم يضغط «حاضر» أو «غائب». ويمكن تفعيل الاستماع لكلمة «حاضر» أو «نعم».',
  '«🕌 الأذان» في الإعدادات لكل جهاز: يرفع الأذان عند دخول وقت كل صلاة والمنصة مفتوحة (مناسب لشاشة المسجد وحاسوبه)، مع أذان خاص للفجر واختيار الصلوات ومستوى الصوت.']]);

document.head.insertAdjacentHTML('beforeend', `<style>
#rc16{max-width:560px;width:94vw}#rc16 .rcb{text-align:center}#rc16 .rcph{width:150px;height:150px;font-size:64px;border-radius:24px;margin:6px auto;object-fit:cover}
#rc16 .rcn{font-size:30px;font-weight:700;margin:6px 0 2px}#rc16 .rcg{color:var(--muted)}#rc16 .rcc{font-size:14px;color:var(--muted)}
#rc16 .rcbtn{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0 8px}#rc16 .rcbtn .btn{font-size:20px;padding:16px;justify-content:center}
#rc16 .rcbar{height:8px;border-radius:9px;background:var(--line);overflow:hidden}#rc16 .rcbar i{display:block;height:100%;background:var(--emerald);transition:width .3s}
#rc16 .rcst{display:inline-block;margin-top:6px;font-size:14px;padding:3px 10px;border-radius:99px;background:var(--paper);border:1px solid var(--line)}
#rc16 .rcst.p{border-color:var(--ok);color:var(--ok)}#rc16 .rcst.a{border-color:var(--red);color:var(--red)}#rc16 .lsn{color:var(--blue);font-size:14px;min-height:20px}
#adhbar{position:fixed;inset-inline:0;bottom:0;z-index:999;background:linear-gradient(90deg,#0d3b26,#1b5e3b);color:#fff;padding:12px 16px;display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;box-shadow:0 -4px 18px #0004;font-size:18px}
#adhbar .btn{background:#E8C468;color:#1d1d1d}
#adharm{position:fixed;bottom:14px;inset-inline-start:14px;z-index:998;background:#E8C468;color:#1d1d1d;border:0;border-radius:99px;padding:10px 16px;font:inherit;font-weight:700;box-shadow:0 4px 14px #0003;cursor:pointer}
.adhp .tools label{display:inline-flex;gap:5px;align-items:center}
</style>`);

/* ---------- الصوت المنطوق ---------- */
const TTS = {
  ok: 'speechSynthesis' in window, v: null,
  voice() { if (!this.ok) return null; if (this.v) return this.v; const L = speechSynthesis.getVoices().filter(x => /^ar/i.test(x.lang)); this.v = L.find(x => /ar-(DZ|MA|TN)/i.test(x.lang)) || L.find(x => /google/i.test(x.name)) || L[0] || null; return this.v; },
  say(t, rate) { return new Promise(res => { if (!this.ok) return res(); try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t), v = this.voice(); u.lang = v ? v.lang : 'ar-SA'; if (v) u.voice = v; u.rate = rate || .9; u.onend = u.onerror = () => res(); speechSynthesis.speak(u); setTimeout(res, 9000); } catch (e) { res(); } }); }
};
if (TTS.ok) { try { speechSynthesis.onvoiceschanged = () => { TTS.v = null; }; speechSynthesis.getVoices(); } catch (e) {} }
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen(ms) {
  return new Promise(res => { if (!SR) return res(''); let done = false, r; const fin = t => { if (done) return; done = true; try { r.abort(); } catch (e) {} res(t || ''); };
    try { r = new SR(); r.lang = 'ar-DZ'; r.interimResults = false; r.maxAlternatives = 3; r.onresult = e => fin([...e.results[0]].map(x => x.transcript).join(' ')); r.onerror = () => fin(''); r.onend = () => fin(''); r.start(); } catch (e) { return fin(''); }
    setTimeout(() => fin(''), ms || 4500); });
}
const YES16 = /(حاضر|حاضره|حاضرة|نعم|موجود|انا|أنا|present|oui|yes)/i;

/* ---------- 1) المناداة ---------- */
const RC = { on: false, L: [], i: 0, d: '', lsn: false, stop: false };
let RCPREF = {}; try { RCPREF = JSON.parse(localStorage.getItem('rc16') || '{}'); } catch (e) {}
const rcSave = () => { try { localStorage.setItem('rc16', JSON.stringify(RCPREF)); } catch (e) {} };
function rcList() {
  const d = V.attend.d || today(), sel = (V.attend.gs || []).length ? V.attend.gs : V.attend.g ? [V.attend.g] : myGroups();
  return myStudents().filter(s => sel.includes(s.g) && ctOf(s) != 'f').sort((a, b) => (sel.indexOf(a.g) - sel.indexOf(b.g)) || fullName(a).localeCompare(fullName(b), 'ar'));
}
const rcSt = (n, d) => S.att[n] && S.att[n].has(d) ? 'p' : S.abs[n] && S.abs[n].has(d) ? 'a' : '';
function rcStart() {
  const d = V.attend.d || today(); let L = rcList(); if (!L.length) return toast('لا طلاب في الفوج المختار');
  const skip = RCPREF.skip !== false; if (skip) { const U = L.filter(s => !rcSt(s.num, d)); if (U.length) L = U; }
  Object.assign(RC, { on: true, L, i: 0, d, lsn: !!RCPREF.lsn && !!SR, stop: false }); rcDraw(true);
}
function rcDraw(speak) {
  let D = $('#rc16'); if (!D) { D = document.createElement('dialog'); D.id = 'rc16'; document.body.append(D); D.addEventListener('close', () => { RC.on = false; RC.stop = true; try { speechSynthesis.cancel(); } catch (e) {} if (VIEW == 'attend') V.attend(); }); }
  const N = RC.L.length;
  if (RC.i >= N) { const P = RC.L.filter(s => rcSt(s.num, RC.d) == 'p'), A = RC.L.filter(s => rcSt(s.num, RC.d) == 'a'), U = RC.L.filter(s => !rcSt(s.num, RC.d));
    D.innerHTML = `<div class="dl rcb"><h2>✔ انتهت المناداة</h2><p class="mut">${esc(fmtD(RC.d))}</p><div class="sst"><div class="c"><b>${N}</b>نُودي عليهم</div><div class="c ok"><b>${P.length}</b>حاضر</div><div class="c bad"><b>${A.length}</b>غائب</div>${U.length ? `<div class="c"><b>${U.length}</b>بلا تسجيل</div>` : ''}</div>
    ${A.length ? `<p style="text-align:start;margin-top:10px"><b>الغائبون:</b> ${A.map(s => esc(fullName(s))).join('، ')}</p>` : ''}${U.length ? `<p style="text-align:start" class="mut"><b>بلا تسجيل:</b> ${U.map(s => esc(fullName(s))).join('، ')}</p>` : ''}
    <div class="tools" style="justify-content:center">${U.length ? '<button class="btn ghost" data-r="again">↺ نادِ من بقي</button>' : ''}<button class="btn" data-r="x">إغلاق</button></div></div>`;
    if (!D.open) D.showModal(); TTS.say('انتهت المناداة. الحاضرون ' + P.length + '، والغائبون ' + A.length); return; }
  const s = RC.L[RC.i], st = rcSt(s.num, RC.d);
  D.innerHTML = `<div class="dl rcb"><div class="head" style="margin-bottom:4px"><span class="rcc">${RC.i + 1} من ${N} · ${esc(gName(s.g))}</span><button class="btn ghost sm" data-r="x">✖ إنهاء</button></div>
  <div class="rcbar"><i style="width:${Math.round(RC.i * 100 / N)}%"></i></div>${photo(s, 1).replace('class="ph', 'class="rcph ph')}<div class="rcn">${esc(fullName(s))}</div><div class="rcg">${esc(s.num)}</div>
  ${st ? `<span class="rcst ${st}">${st == 'p' ? '✔ مسجّل حاضرًا' : '✖ مسجّل غائبًا'}</span>` : ''}<div class="lsn" id="rclsn"></div>
  <div class="rcbtn"><button class="btn" data-r="p">✔ حاضر</button><button class="btn danger" data-r="a">✖ غائب</button></div>
  <div class="tools" style="justify-content:center"><button class="btn ghost sm" data-r="say">🔁 أعد النطق</button><button class="btn ghost sm" data-r="prev"${RC.i ? '' : ' disabled'}>→ السابق</button><button class="btn ghost sm" data-r="next">تخطَّ ←</button>${SR ? `<label class="btn ghost sm"><input type="checkbox" id="rclsnon"${RC.lsn ? ' checked' : ''}> 👂 الاستماع لكلمة «حاضر»</label>` : ''}</div>
  ${TTS.ok ? (TTS.voice() ? '' : '<p class="mut" style="font-size:12.5px">لا صوت عربي في هذا الجهاز: يظهر الاسم دون نطق. على Windows: الإعدادات ← الوقت واللغة ← الكلام ← أضف «العربية».</p>') : '<p class="mut" style="font-size:12.5px">هذا المتصفح لا ينطق الأسماء.</p>'}</div>`;
  D.onclick = e => { const b = e.target.closest('[data-r]'); if (b && !b.disabled) rcAct(b.dataset.r); };
  const cb = $('#rclsnon'); if (cb) cb.onchange = () => { RC.lsn = cb.checked; RCPREF.lsn = cb.checked; rcSave(); if (RC.lsn) rcHear(s.num); };
  if (!D.open) D.showModal();
  if (speak) { const my = RC.i; TTS.say(fullName(s)).then(() => { if (RC.on && RC.i == my && RC.lsn) rcHear(s.num); }); }
}
async function rcHear(num) {
  const el = $('#rclsn'); if (!el || !RC.on) return; el.textContent = '👂 أستمع…'; const t = await listen(4500); if (!RC.on || RC.L[RC.i] && RC.L[RC.i].num != num) return;
  const e2 = $('#rclsn'); if (YES16.test(t)) { if (e2) e2.textContent = '«' + t + '» ✔'; rcAct('p'); } else if (e2) e2.textContent = t ? '«' + t + '» · اضغط حاضر أو غائب' : 'لم أسمع جوابًا · اضغط حاضر أو غائب';
}
async function rcAct(k) {
  if (k == 'x') return $('#rc16').close();
  if (k == 'again') { const U = RC.L.filter(s => !rcSt(s.num, RC.d)); Object.assign(RC, { L: U, i: 0 }); return rcDraw(true); }
  if (k == 'say') return rcDraw(true);
  if (k == 'prev') { RC.i = Math.max(0, RC.i - 1); return rcDraw(false); }
  if (k == 'next') { RC.i++; return rcDraw(true); }
  const s = RC.L[RC.i]; if (!s) return; const n = s.num, d = RC.d;
  if (k == 'p') { if (S.abs[n] && S.abs[n].has(d)) await emit('abs', { num: n, d, x: 1 }); if (!(S.att[n] && S.att[n].has(d))) await emit('att', { num: n, d, name: fullName(s), g: s.g }); }
  if (k == 'a') { if (S.att[n] && S.att[n].has(d)) await emit('att', { num: n, d, x: 1 }); if (!(S.abs[n] && S.abs[n].has(d))) await emit('abs', { num: n, d, why: '' }); }
  RC.i++; rcDraw(true);
}
wrapV('attend', o => {
  o(); const t = main.querySelector('.head .tools') || main.querySelector('.head'); if (!t || $('#rcgo')) return;
  t.insertAdjacentHTML('beforeend', `<button class="btn gold" id="rcgo" data-a="rcGo">📢 المناداة</button>`);
});

/* ---------- 2) الأذان ---------- */
const ADH_F = { all: 'audio/adhan.mp3', fajr: 'audio/adhan-fajr.mp3' };
const ADH_D = { on: false, vol: .9, fajr: 1, dhuhr: 1, asr: 1, maghrib: 1, isha: 1 };
let ADH = Object.assign({}, ADH_D); try { Object.assign(ADH, JSON.parse(localStorage.getItem('adh16') || '{}')); } catch (e) {}
const adhSave = () => { try { localStorage.setItem('adh16', JSON.stringify(ADH)); } catch (e) {} };
const AU = { el: null, unlocked: false, urls: {}, playing: null };
async function adhLoad() { // تحميل كامل (fetch) فيُحفظ في ذاكرة التطبيق ويعمل دون إنترنت بعد أول مرة
  for (const [k, u] of Object.entries(ADH_F)) if (!AU.urls[k]) { try { const r = await fetch(u); if (r.ok) AU.urls[k] = URL.createObjectURL(await r.blob()); } catch (e) {} }
}
function adhUnlock() {
  if (AU.unlocked) return; if (!AU.el) { AU.el = new Audio(); AU.el.preload = 'auto'; }
  const a = AU.el; a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; a.volume = 0;
  const p = a.play(); if (p && p.then) p.then(() => { AU.unlocked = true; a.pause(); adhArm(); }).catch(() => {}); else { AU.unlocked = true; adhArm(); }
}
document.addEventListener('pointerdown', () => { if (ADH.on) adhUnlock(); }, true);
document.addEventListener('keydown', () => { if (ADH.on) adhUnlock(); }, true);
function adhArm() { const b = $('#adharm'); if (ADH.on && !AU.unlocked && !window.QS_DEMO) { if (!b) document.body.insertAdjacentHTML('beforeend', '<button id="adharm" type="button">🔊 اضغط لتفعيل صوت الأذان</button>'); } else if (b) b.remove(); }
async function adhPlay(p, test) {
  if (!AU.el) AU.el = new Audio(); await adhLoad(); const k = p.k == 'fajr' ? 'fajr' : 'all', src = AU.urls[k] || ADH_F[k];
  const a = AU.el; a.src = src; a.volume = Math.max(0, Math.min(1, +ADH.vol || .9)); a.currentTime = 0;
  try { await a.play(); AU.playing = p; } catch (e) { AU.unlocked = false; adhArm(); return; }
  let bar = $('#adhbar'); if (!bar) { document.body.insertAdjacentHTML('beforeend', '<div id="adhbar"></div>'); bar = $('#adhbar'); }
  bar.innerHTML = `<span>🕌 ${test ? 'تجربة صوت الأذان' : 'حان الآن وقت صلاة ' + esc(p.n)}</span><button class="btn sm" type="button" id="adhstop">⏹ إيقاف</button>`;
  $('#adhstop').onclick = adhStop; a.onended = adhStop;
}
function adhStop() { if (AU.el) { try { AU.el.pause(); } catch (e) {} } AU.playing = null; const b = $('#adhbar'); if (b) b.remove(); }
function adhTick() {
  adhArm(); if (!ADH.on || window.QS_DEMO || AU.playing || typeof prayList != 'function') return; let L; try { L = prayList(); } catch (e) { return; }
  const now = Date.now();
  for (const p of L) { if (p.k == 'sunrise' || !ADH[p.k] || !p.t) continue; const t = p.t.getTime(); if (now < t || now > t + 90000) continue;
    const key = 'adh16:' + dstr(p.t) + ':' + p.k; let done = false; try { done = !!localStorage.getItem(key); localStorage.setItem(key, '1'); } catch (e) {}
    if (!done) { adhPlay(p); break; } }
}
setInterval(adhTick, 15000); setTimeout(() => { if (ADH.on) adhLoad(); adhTick(); }, 3000);
document.addEventListener('click', e => { if (e.target && e.target.id == 'adharm') { adhUnlock(); toast('تفعّل صوت الأذان على هذا الجهاز'); } });

/* الإعدادات: الأذان (لهذا الجهاز) */
function adhPanel() {
  if ($('#adhp')) return; const P = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
  let nx = ''; try { const n = typeof nextPrayer == 'function' && nextPrayer(); if (n) nx = `الصلاة القادمة: ${n.n} ${hm(n.t)}`; } catch (e) {}
  const p = document.createElement('div'); p.className = 'panel adhp'; p.id = 'adhp';
  p.innerHTML = `<h3>🕌 الأذان على هذا الجهاز</h3><p class="mut" style="font-size:13.5px">يرفع الأذان عند دخول وقت كل صلاة <b>والمنصة مفتوحة</b> على هذا الجهاز، فهو مناسب لشاشة المسجد وحاسوبه. الهاتف المغلق أو المنصة في الخلفية لا يرفع الأذان. هذا الإعداد لهذا الجهاز وحده ولا يُحفظ في جدول المسجد.</p>
  <div class="tools"><label><input type="checkbox" id="adh-on"${ADH.on ? ' checked' : ''}> <b>تفعيل الأذان</b></label>${P.map(([k, n]) => `<label><input type="checkbox" data-adh="${k}"${ADH[k] ? ' checked' : ''}> ${n}</label>`).join('')}</div>
  <div class="tools"><label>🔉 الصوت <input type="range" id="adh-vol" min="0" max="1" step=".05" value="${ADH.vol}" style="width:160px"></label><button class="btn ghost sm" type="button" id="adh-t1">▶ جرّب أذان الصلوات</button><button class="btn ghost sm" type="button" id="adh-t2">▶ جرّب أذان الفجر</button><button class="btn ghost sm" type="button" id="adh-st">⏹</button></div>
  <p class="mut" style="font-size:12.5px">${esc(nx)}${nx ? ' · ' : ''}أذان للصلوات وأذان خاص للفجر.</p>`;
  const dp = $('#awp') || $('#devp'); dp ? dp.before(p) : main.append(p);
  const save = () => { ADH.on = $('#adh-on').checked; ADH.vol = +$('#adh-vol').value; p.querySelectorAll('[data-adh]').forEach(c => { ADH[c.dataset.adh] = c.checked ? 1 : 0; }); adhSave(); if (ADH.on) { adhUnlock(); adhLoad(); } adhArm(); };
  p.querySelectorAll('input').forEach(i => i.addEventListener('change', save));
  $('#adh-vol').oninput = () => { ADH.vol = +$('#adh-vol').value; if (AU.el) AU.el.volume = ADH.vol; adhSave(); };
  $('#adh-t1').onclick = () => { adhUnlock(); adhPlay({ k: 'dhuhr', n: 'الظهر' }, true); };
  $('#adh-t2').onclick = () => { adhUnlock(); adhPlay({ k: 'fajr', n: 'الفجر' }, true); };
  $('#adh-st').onclick = adhStop;
}

/* ---------- الإعدادات والإصدار ---------- */
Object.assign(A5, { rcGo() { rcStart(); } });
{ const _s = V.settings; V.settings = function () {
  _s(); try { adhPanel(); } catch (e) { console.error(e); }
  const dp = $('#devp'); if (!dp) return; const v = dp.querySelector('h3 b'); if (v) v.textContent = APPV7; const h3 = dp.querySelector('h3'); if (h3) h3.innerHTML = h3.innerHTML.replace(/\(\d+ [^)]*2026\)/, '(' + fmtD(APPD7) + ')');
  dp.querySelectorAll('.devt .pill').forEach(x => { const t = x.textContent.replace(' · يحتاج تحديثًا', '').trim(); if (!/^\d/.test(t)) return; if (t == APPV7) { x.className = 'pill ok'; x.textContent = t; } else { x.className = 'pill warn'; x.textContent = t + ' · يحتاج تحديثًا'; } });
}; }
credit = function () { document.querySelectorAll('.foot .credit').forEach(c => { c.innerHTML = `تطوير donialabstech · <span class="vlink" data-v="changes">الإصدار ${APPV7}</span>`; }); };
{ const _c = V.changes; V.changes = function () { _c(); const p = main.querySelector('.head p'); if (p) p.textContent = `الإصدار الحالي ${APPV7} · ${fmtD(APPD7)}`; }; }
whatsNew = function () {
  if (window.QS_DEMO || !META.me || !ME() || VIEW == 'scr' || VIEW == 'tv' || dlg.open) return; let seen = ''; try { seen = localStorage.getItem('seenv') || ''; } catch (e) {}
  if (seen == APPV7) return; try { localStorage.setItem('seenv', APPV7); } catch (e) {}
  const c = CHANGES[0]; dlg.innerHTML = `<div class="dl"><h2>🆕 تحدّثت المنصة إلى الإصدار ${APPV7}</h2><ul style="margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:6px">${c[2].map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="tools"><button class="btn" data-a="close">حسنًا</button><button class="btn ghost" data-v="changes">سجل التحديثات</button></div></div>`; dlg.showModal();
};
regDev = function () {
  if (window.QS_DEMO || !S || !META.me || !ME()) return; const c = S.devs[META.dev] || {};
  if (c.ver != APPV7 || c.u != META.me || c.ua != uaShort() || !!c.gs != !!META.gs) emit('dev', { id: META.dev, ver: APPV7, u: META.me, ua: uaShort(), gs: META.gs ? 1 : 0 });
};
GUIDE.push(['📢', 'المناداة والأذان', [
  'في «الحضور» اختر الفوج (أو عدة أفواج) ثم «📢 المناداة»: ينطق الجهاز اسم كل طالب ويُظهر صورته، فاضغط «✔ حاضر» أو «✖ غائب» وينتقل وحده للتالي. «تخطَّ» يؤجّل الطالب، و«أعد النطق» يكرر الاسم. في النهاية ملخص بالحاضرين والغائبين.',
  'المناداة تبدأ بمن لم يُسجَّل بعد في ذلك اليوم، وتسجّل الحضور كما يسجّله زر الحضور العادي.',
  '👂 «الاستماع لكلمة حاضر» (اختياري، Chrome مع إنترنت): بعد نطق الاسم يستمع الجهاز، فإن قال الطالب «حاضر» أو «نعم» أو «موجود» سُجّل وحده.',
  'إن لم ينطق الجهاز: على Windows أضف اللغة العربية من الإعدادات ← الوقت واللغة ← الكلام. على أندرويد يعمل صوت Google العربي.',
  'الأذان: الإعدادات ← «🕌 الأذان على هذا الجهاز» ← فعّل واختر الصلوات والصوت، وجرّبه. يعمل والمنصة مفتوحة (شاشة المسجد أو حاسوبه)، ويحتاج ضغطة واحدة على الشاشة بعد فتح المنصة لتفعيل الصوت (زر «🔊 اضغط لتفعيل صوت الأذان»). زر «⏹ إيقاف» يوقفه.']]);
