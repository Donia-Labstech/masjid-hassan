'use strict';
/* ============================================================
   a15 · الإصدار 2.4 (5 ديسمبر 2026)
   حقن إضافي: لا يُعدّل أي سجل قديم ولا جدول Google ولا السكربت.
   1) قراءة البطاقة مهما كانت لغة لوحة المفاتيح (AZERTY/عربية): ASMHN°0002 ← HN-0002.
   2) منع المسح المكرر، واسم الطالب وصورته عند المسح، ووقت التسجيل الأول.
   3) لوحة إحصاء فورية بعد كل مسح (المسجَّلون، الحاضرون، الغائبون).
   4) مسح حضور الحلقات حسب أيام كل فوج ووقته (نافذة قابلة للتعديل). الفجر كما هو.
   5) مسح سجل التجربة للطاقم: التسميع، موضع الحفظ، الحضور، الفجر، الشهادات.
   6) صفحة «📊 الإحصاء».
   ============================================================ */
const APPV6 = '2.4', APPD6 = '2026-12-05';
if (typeof CHANGES != 'undefined') CHANGES.unshift([APPV6, APPD6, [
  'قراءة بطاقات الطلاب بقارئ الرموز مهما كانت لغة لوحة مفاتيح الحاسوب (فرنسية أو عربية أو إنجليزية).',
  'عند المسح: اسم الطالب وصورته وفوجه، ولا تُسجَّل المسحة المكررة، مع لوحة فورية: المسجَّلون، الحاضرون، الغائبون.',
  'مسح حضور الحلقات يُقبل في أيام الفوج ووقته فقط (من 30 دقيقة قبل البداية إلى 15 دقيقة بعد النهاية، قابل للتعديل). رجال الفجر كما هو.',
  'مسح سجل التجربة للطاقم من ملف الطالب: التسميع، موضع الحفظ، الحضور، الفجر، الشهادات.',
  'صفحة «📊 الإحصاء»: لكل فوج عدد الطلاب، والحضور اليوم وهذا الشهر، والغائبون أكثر من مرتين، ورجال الفجر، والأحزاب المحفوظة.']]);

document.head.insertAdjacentHTML('beforeend', `<style>
.flash .fl15{display:flex;gap:12px;align-items:center;justify-content:center}.flash .fl15 .ph{width:64px;height:64px;font-size:28px;border-radius:14px;object-fit:cover}
.flash.dupe{background:color-mix(in srgb,var(--warn) 16%,var(--paper));border-color:var(--warn);color:var(--ink)}
.sst{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}
.sst .c{border:1px solid var(--line);border-radius:12px;padding:6px 12px;background:var(--paper);min-width:96px;text-align:center}.sst .c b{display:block;font-size:22px}
.sst .c.ok b{color:var(--ok)}.sst .c.bad b{color:var(--red)}.sst .c.g{flex-basis:100%;min-width:0;font-weight:600}
.stg{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.stg .panel h3{margin:0 0 8px}.kv{display:grid;grid-template-columns:1fr auto;gap:4px 10px;font-size:14.5px}.kv b{text-align:end}
.bar15{height:8px;border-radius:9px;background:var(--line);overflow:hidden;margin:2px 0 8px}.bar15 i{display:block;height:100%;background:var(--emerald)}
.tot15{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-bottom:12px}.tot15 .panel{text-align:center;padding:12px}.tot15 b{display:block;font-size:26px}
.absl{font-size:13px;color:var(--red);margin-top:6px;line-height:1.8}
@media print{.stg{grid-template-columns:1fr 1fr}}
</style>`);

/* ---------- 1) قراءة البطاقة مهما كانت لغة لوحة المفاتيح ---------- */
const AZ15 = { '&': '1', 'é': '2', '"': '3', "'": '4', '(': '5', '-': '6', 'è': '7', '_': '8', 'ç': '9', 'à': '0' };
const dig15 = x => String(x).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
parseCode = function (raw) {
  const s = dig15(String(raw || '').trim()); if (!s) return '';
  const U = s.toUpperCase(), direct = U.replace(/^QS:/, ''); if (S.stu[direct]) return direct;
  const P = String(CFG.prefix || 'Q').toUpperCase(), pad = d => P + '-' + d.slice(-4).padStart(4, '0');
  const m = U.match(new RegExp(P.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^0-9A-Z]*?(\\d{1,6})'));
  if (m) return pad(m[1]);
  let d = (U.match(/\d+/g) || []).pop();
  if (!d) d = (s.replace(/[&é"'(\-è_çà]/g, c => AZ15[c]).match(/\d+/g) || []).pop();
  return d ? pad(d) : direct;
};

/* ---------- 4) نافذة مسح الحلقات ---------- */
const winCfg = () => Object.assign({ on: true, b: 30, a: 15 }, S.cfg.attWin || {});
const hm2min = t => { const m = String(t || '').match(/(\d{1,2})\s*[:h.]\s*(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
const min2hm = x => String(Math.floor(((x % 1440) + 1440) % 1440 / 60)).padStart(2, '0') + ':' + String(((x % 60) + 60) % 60).padStart(2, '0');
const wdIdx = (dt) => ((dt || new Date()).getDay() + 1) % 7; // WD: 0 = السبت
function grpWin(gid) {
  const g = S.groups[gid]; if (!g) return null; const t = dig15(g.time || ''), all = [...t.matchAll(/(\d{1,2})\s*[:h.]\s*(\d{2})/g)].map(m => +m[1] * 60 + +m[2]);
  if (!all.length) return null; const st = all[0], en = all.length > 1 && all[1] > st ? all[1] : st + 90, days = gDays(g);
  const w = winCfg(); return { st, en, from: st - w.b, to: en + w.a, days };
}
function winCheck(s) {
  const w = winCfg(); if (!w.on) return { ok: true }; const G = grpWin(s.g); if (!G) return { ok: true };
  const now = new Date(), wd = wdIdx(now), mn = now.getHours() * 60 + now.getMinutes();
  if (G.days.length && !G.days.includes(wd)) return { ok: false, t: 'لا حلقة لـ' + gName(s.g) + ' اليوم', sub: 'أيام الفوج: ' + G.days.map(i => WD[i]).join('، ') };
  if (mn < G.from || mn > G.to) return { ok: false, t: 'خارج وقت حلقة ' + gName(s.g), sub: 'يُقبل المسح من ' + min2hm(G.from) + ' إلى ' + min2hm(G.to) };
  return { ok: true };
}

/* ---------- 2) و3) المسح: منع التكرار، الصورة، اللوحة الفورية ---------- */
let SCAN15 = false, LAST15 = { n: '', t: 0 };
{ const _os = onScan; onScan = function (raw) {
  const n = parseCode(raw); if (!n) return;
  if (LAST15.n == n && Date.now() - LAST15.t < 4000) return; LAST15 = { n, t: Date.now() };
  SCAN15 = true; try { return _os('QS:' + n); } finally { setTimeout(() => { SCAN15 = false; }, 0); }
}; }
const evTime = (type, num, d) => { for (let i = EV.length - 1; i >= 0; i--) { const e = EV[i]; if (e.type == type && e.d && e.d.num == num && e.d.d == d && !e.d.x) return e.d.t || hm(new Date(e.ts)); } return ''; };
const quranOf = g => myStudents().filter(s => s.g == g && ctOf(s) != 'f');
function grpToday(g, d) { const L = quranOf(g), p = L.filter(s => S.att[s.num] && S.att[s.num].has(d)).length; return { n: L.length, p, a: L.length - p }; }
function scanStats(s, kind) {
  const d = today();
  if (kind == 'f') { const L = Object.values(S.stu).filter(x => !x.off && ctOf(x) != 'q' && (isAdmin() || myGroups().includes(x.g))), p = L.filter(x => S.fajr[x.num] && S.fajr[x.num].has(d)).length;
    return `<div class="sst"><div class="c g">🌙 رجال الفجر اليوم</div><div class="c"><b>${L.length}</b>المسجَّلون</div><div class="c ok"><b>${p}</b>الحاضرون</div><div class="c bad"><b>${L.length - p}</b>لم يحضروا</div></div>`; }
  if (!s || !s.g || !S.groups[s.g]) return ''; const r = grpToday(s.g, d);
  return `<div class="sst"><div class="c g">📖 ${esc(gName(s.g))} · اليوم</div><div class="c"><b>${r.n}</b>المسجَّلون</div><div class="c ok"><b>${r.p}</b>الحاضرون</div><div class="c bad"><b>${r.a}</b>الغائبون</div></div>`;
}
function decoFlash(s, kind, dup) {
  const f = $('#flash .flash'); if (!f || !s) return;
  if (dup) f.classList.add('dupe');
  if (!f.querySelector('.fl15')) { const w = document.createElement('div'); w.className = 'fl15'; w.innerHTML = photo(s, 1); const t = document.createElement('div'); while (f.firstChild) t.append(f.firstChild); w.append(t); f.append(w); }
  f.insertAdjacentHTML('afterend', scanStats(s, kind));
}
{ const _am = attMark; attMark = async function (num, day) {
  const s = S.stu[num], d = day || today();
  if (s && !s.off && !day && SCAN15 && ctOf(s) != 'f') {
    if (!isAdmin() && !myGroups().includes(s.g)) return _am(num, day);
    if (S.att[num] && S.att[num].has(d)) { const t = evTime('att', num, d); flash(true, esc(fullName(s)), 'حضوره مسجّل من قبل' + (t ? ' على الساعة ' + t : '') + ' · لا يُسجَّل مرتين'); return decoFlash(s, 'q', true); }
    const w = winCheck(s); if (!w.ok) { flash(false, esc(fullName(s)) + ' · ' + esc(w.t), esc(w.sub)); return decoFlash(s, 'q'); }
  }
  const r = await _am(num, day); if (s && !s.off) decoFlash(S.stu[num], 'q', false); return r;
}; }
{ const _fm = fajrMark; fajrMark = function (num, man, day) {
  const s = S.stu[num], d = day || today();
  if (s && !s.off && SCAN15 && S.fajr[num] && S.fajr[num].has(d)) { const t = evTime('fajr', num, d); flash(true, esc(fullName(s)), 'حضوره للفجر مسجّل اليوم' + (t ? ' على الساعة ' + t : '') + ' · لا يُسجَّل مرتين'); decoFlash(s, 'f', true); return; }
  const prev = $('#flash .flash'), r = _fm(num, man, day); if (!s || s.off) return r;
  let k = 0; const tick = () => { const f = $('#flash .flash'); if (f && f !== prev && !f.querySelector('.fl15')) return decoFlash(S.stu[num], 'f', false); if (++k < 40) setTimeout(tick, 75); }; tick();
  return r;
}; }
/* لوحة اليوم في صفحة الحضور */
wrapV('attend', o => {
  o(); const sb = main.querySelector('.scanbox'); if (!sb || $('#todst')) return; const d = V.attend.d || today(), wd = wdIdx(new Date(d + 'T12:00')), w = winCfg();
  const gs = myGroups().filter(g => { const G = grpWin(g); return !G || !G.days.length || G.days.includes(wd); });
  if (!gs.length) return; const R = gs.map(g => [g, grpToday(g, d)]), N = R.reduce((a, [, r]) => a + r.n, 0), P = R.reduce((a, [, r]) => a + r.p, 0);
  sb.insertAdjacentHTML('afterend', `<div class="panel" id="todst"><b>📊 حضور حلقات القرآن · ${esc(fmtD(d))}</b>
  <div class="sst"><div class="c"><b>${N}</b>المسجَّلون</div><div class="c ok"><b>${P}</b>الحاضرون</div><div class="c bad"><b>${N - P}</b>الغائبون</div></div>
  <div class="scroll" style="margin-top:8px"><table><tr><th>الفوج</th><th>الوقت</th><th>المسجَّلون</th><th>الحاضرون</th><th>الغائبون</th></tr>${R.map(([g, r]) => { const G = grpWin(g); return `<tr><td>${esc(gName(g))}</td><td class="nowrap" dir="ltr">${G ? min2hm(G.st) + ' – ' + min2hm(G.en) : '—'}</td><td>${r.n}</td><td><b style="color:var(--ok)">${r.p}</b></td><td><b style="color:var(--red)">${r.a}</b></td></tr>`; }).join('')}</table></div>
  <p class="mut" style="font-size:12.5px;margin:6px 0 0">${w.on ? `يُقبل المسح في أيام الفوج، من ${w.b} دقيقة قبل بدايته إلى ${w.a} دقيقة بعد نهايته.` : 'نافذة وقت المسح غير مفعّلة.'}${isAdmin() ? ' تُعدّل من الإعدادات.' : ''}</p></div>`);
});

/* ---------- 5) مسح سجل التجربة للطاقم ---------- */
{ const _sh = studentHTML; studentHTML = function (s) {
  let h = _sh(s); if (!canEdit(s) || h.includes('data-a="recClear"')) return h;
  return h.replace('data-a="close">إغلاق</button></div>', `data-a="close">إغلاق</button></div><div class="tools"><button class="btn danger sm" data-a="recClear" data-n="${esc(s.num)}">🧹 مسح سجل التجربة</button></div>`);
}; }
A5.recClear = async function (el) {
  const s = S.stu[el.dataset.n]; if (!s || !canEdit(s)) return;
  const nR = recRows(s.num).length, nA = (S.att[s.num] || new Set()).size + (S.abs[s.num] || new Map()).size, nF = (S.fajr[s.num] || new Map()).size, nC = Object.keys(S.certs[s.num] || {}).length, hasP = s.p > 0 || s.p0 != null || s.hd;
  const cb = (k, on, t, dis) => `<label${dis ? ' class="mut"' : ''}><input type="checkbox" name="${k}" value="${on && !dis ? 1 : 0}"${on && !dis ? ' checked' : ''}${dis ? ' disabled' : ''} onchange="this.value=this.checked?1:0"> ${t}</label>`;
  const a = await ask2(`<h2>🧹 مسح سجل التجربة · ${esc(fullName(s))}</h2><p class="mut">اختر ما يُمسح. الطالب نفسه يبقى مسجّلًا ببياناته. لا يُمحى شيء من جدول Google، بل يُسجَّل المسح.</p>
    <div class="checks" style="flex-direction:column;gap:8px">
    ${cb('r', true, `📖 حصص التسميع (${nR} حصة)`, !nR)}
    ${cb('p', true, `🧭 موضع الحفظ (الآن: ${esc(typeof posX == 'function' ? posX(s).replace(/ /g, ' ') : pos(s))})، فيرجع إلى «لم تُحدَّد البداية» ويختار الطاقم بدايته من جديد`, !hasP)}
    ${cb('c', true, `🏅 الشهادات الممنوحة (${nC})`, !nC)}
    ${cb('a', false, `📋 الحضور والغياب (${nA} يومًا)`, !nA)}
    ${cb('f', false, `🌙 رجال الفجر (${nF} يومًا)`, !nF)}</div>`, [['ok', 'امسح المحدَّد', 'danger'], ['', 'إلغاء', 'ghost']]);
  if (a.k != 'ok') return; let n = 0;
  if (a.v.r == '1' && nR) { await emit('recdel', { num: s.num, all: 1 }); n++; }
  if (a.v.p == '1' && hasP) { await emit('stu', { num: s.num, p0: null, p0ts: null, hz0: 0, hd: null, pprev: s.p }); n++; }
  if (a.v.c == '1') { for (const k of Object.keys(S.certs[s.num] || {})) await emit('cert', { num: s.num, k, x: 1 }); n++; }
  if (a.v.a == '1') { for (const d of [...(S.att[s.num] || [])]) await emit('att', { num: s.num, d, x: 1 }); for (const d of [...((S.abs[s.num] || new Map()).keys())]) await emit('abs', { num: s.num, d, x: 1 }); n++; }
  if (a.v.f == '1') { for (const d of [...((S.fajr[s.num] || new Map()).keys())]) await emit('fajr', { num: s.num, d, x: 1 }); n++; }
  if (!n) return toast('لم يُحدَّد شيء'); reopen(s.num); toast('مُسح سجل التجربة لـ ' + fullName(s)); if (VIEW && V[VIEW] && VIEW != 'students') V[VIEW]();
};

/* ---------- 6) صفحة الإحصاء ---------- */
let FIRST15 = null;
const firstTs = num => { if (!FIRST15 || FIRST15.n != EV.length) { const m = {}; for (const e of EV) if (e.type == 'stu' && e.d && e.d.num && !(e.d.num in m)) m[e.d.num] = e.ts; FIRST15 = { n: EV.length, m }; } return FIRST15.m[num] || 0; };
function monthDays(m, g) { const t = today(), [y, mo] = m.split('-').map(Number), n = new Date(Date.UTC(y, mo, 0)).getUTCDate(), G = grpWin(g), D = [];
  for (let i = 1; i <= n; i++) { const k = m + '-' + String(i).padStart(2, '0'); if (k > t) break; const wd = wdIdx(new Date(k + 'T12:00')); if (!G || !G.days.length || G.days.includes(wd)) D.push(k); } return D; }
function grpStats(g, m) {
  const L = quranOf(g), d = today(), D = monthDays(m, g), G = grpWin(g), wdT = wdIdx(), sessToday = !G || !G.days.length || G.days.includes(wdT);
  let exp = 0, pr = 0; const ab = [];
  for (const s of L) { const ft = dstr(new Date(firstTs(s.num) || 0)), mine = D.filter(x => x >= ft), A = S.att[s.num] || new Set(), p = mine.filter(x => A.has(x)).length; exp += mine.length; pr += p;
    const miss = mine.filter(x => x < d && !A.has(x)).length; if (miss > 2) ab.push([s, miss]); }
  const t = grpToday(g, d), hz = L.reduce((a, s) => a + Math.floor((s.p || 0) / 8), 0);
  const F = myStudents().filter(s => s.g == g && ctOf(s) != 'q'), fT = F.filter(s => S.fajr[s.num] && S.fajr[s.num].has(d)).length, fM = F.reduce((a, s) => a + [...((S.fajr[s.num] || new Map()).keys())].filter(x => x.startsWith(m)).length, 0);
  return { L, t, sessToday, rate: exp ? Math.round(pr * 100 / exp) : null, pr, exp, ab: ab.sort((a, b) => b[1] - a[1]), hz, khatm: L.filter(s => (s.p || 0) >= 480).length, F, fT, fM };
}
V.stats = function () {
  const gs = myGroups(), m = V.stats.m || today().slice(0, 7), months = []; { let [y, mo] = today().slice(0, 7).split('-').map(Number); for (let i = 0; i < 12; i++) { months.push(y + '-' + String(mo).padStart(2, '0')); if (--mo < 1) { mo = 12; y--; } } }
  const R = gs.map(g => [g, grpStats(g, m)]), d = today();
  const allQ = R.reduce((a, [, r]) => a + r.L.length, 0), tP = R.reduce((a, [, r]) => a + (r.sessToday ? r.t.p : 0), 0), tN = R.reduce((a, [, r]) => a + (r.sessToday ? r.t.n : 0), 0);
  const ex = R.reduce((a, [, r]) => a + r.exp, 0), pr = R.reduce((a, [, r]) => a + r.pr, 0), hz = R.reduce((a, [, r]) => a + r.hz, 0);
  const FA = Object.values(S.stu).filter(s => !s.off && ctOf(s) != 'q' && (isAdmin() || gs.includes(s.g))), fT = FA.filter(s => S.fajr[s.num] && S.fajr[s.num].has(d)).length;
  const noG = isAdmin() ? FA.filter(s => !s.g || !S.groups[s.g]) : [];
  const bar = v => v == null ? '<span class="mut">—</span>' : `<b>${v}%</b>`, barI = v => v == null ? '' : `<div class="bar15"><i style="width:${v}%"></i></div>`;
  main.innerHTML = head('📊 الإحصاء', (isAdmin() ? 'كل الأفواج' : 'أفواجي') + ' · ' + fmtD(d), `<div class="tools"><select id="stm">${months.map(x => `<option value="${x}"${x == m ? ' selected' : ''}>${MONTHS[+x.slice(5) - 1]} ${x.slice(0, 4)}</option>`).join('')}</select><button class="btn ghost" data-a="stPrint">🖨 اطبع</button></div>`) +
  `<div class="tot15"><div class="panel"><b>${allQ}</b>طلاب الحلقات</div><div class="panel"><b>${FA.length}</b>رجال الفجر</div><div class="panel"><b style="color:var(--ok)">${tP}<small class="mut" style="font-size:15px"> / ${tN}</small></b>حاضرو الحلقات اليوم</div><div class="panel"><b>${ex ? Math.round(pr * 100 / ex) + '%' : '—'}</b>حضور ${MONTHS[+m.slice(5) - 1]}</div><div class="panel"><b style="color:var(--purple)">${fT}</b>حضروا الفجر اليوم</div><div class="panel"><b>${hz}</b>حزبًا محفوظًا</div></div>
  <div class="stg">${R.map(([g, r]) => `<div class="panel"><h3>${esc(gName(g))}</h3><div class="kv">
   <span>👥 طلاب الحلقة</span><b>${r.L.length}</b>
   <span>📋 الحضور اليوم</span><b>${r.sessToday ? `<span style="color:var(--ok)">${r.t.p}</span> حاضر · <span style="color:var(--red)">${r.t.a}</span> غائب` : '<span class="mut">لا حلقة اليوم</span>'}</b>
   <span>📅 حضور ${MONTHS[+m.slice(5) - 1]}</span>${bar(r.rate)}</div>${barI(r.rate)}<div class="kv">
   <span>⚠ غابوا أكثر من مرتين</span><b>${r.ab.length}</b>
   <span>🌙 رجال الفجر في الفوج</span><b>${r.F.length}${r.F.length ? ` · اليوم ${r.fT} · الشهر ${r.fM}` : ''}</b>
   <span>📖 الأحزاب المحفوظة</span><b>${r.hz}${r.L.length ? ` · المعدل ${(r.hz / r.L.length).toFixed(1)}` : ''}</b>
   ${r.khatm ? `<span>👑 الخاتمون</span><b>${r.khatm}</b>` : ''}</div>
   ${r.ab.length ? `<div class="absl">⚠ ${r.ab.slice(0, 12).map(([s, n]) => `<span class="click" data-s="${esc(s.num)}">${esc(fullName(s))} (${n})</span>`).join('، ')}${r.ab.length > 12 ? '، …' : ''}</div>` : ''}</div>`).join('')}
  ${noG.length ? `<div class="panel"><h3>🌙 رجال الفجر دون فوج</h3><div class="kv"><span>العدد</span><b>${noG.length}</b><span>حضروا اليوم</span><b>${noG.filter(s => S.fajr[s.num] && S.fajr[s.num].has(d)).length}</b></div></div>` : ''}</div>
  <p class="mut" style="font-size:12.5px">نسبة الحضور = أيام الحضور ÷ أيام حلقات الفوج في الشهر (حتى اليوم، ومن تاريخ تسجيل كل طالب). الغياب يُحسب للأيام الماضية فقط. أرقام الحلقات لا تشمل «رجال الفجر فقط».</p>`;
  $('#stm').onchange = e => { V.stats.m = e.target.value; V.stats(); };
};
V.stats.m = '';
{ for (const r of Object.keys(NAV)) { const N = NAV[r]; if (!Array.isArray(N) || N.some(n => n[0] == 'stats')) continue; const i = N.findIndex(n => n[0] == 'attend'); N.splice(i >= 0 ? i + 1 : 1, 0, ['stats', '📊', 'الإحصاء', 'var(--teal)']); } }

/* ---------- الإعدادات: نافذة المسح، والإصدار ---------- */
Object.assign(A5, {
  stPrint() { window.print(); },
  async winSave() { const on = $('#aw-on').checked, b = Math.max(0, Math.min(180, +$('#aw-b').value || 0)), a = Math.max(0, Math.min(240, +$('#aw-a').value || 0)); await emit('cfg', { attWin: { on, b, a } }); toast('حُفظت نافذة المسح'); V.settings(); }
});
{ const _s = V.settings; V.settings = function () {
  _s(); if (isAdmin() && !$('#awp')) { const w = winCfg(), p = document.createElement('div'); p.className = 'panel'; p.id = 'awp';
    p.innerHTML = `<h3>⏱ وقت مسح حضور الحلقات</h3><p class="mut" style="font-size:13.5px">يُقبل مسح البطاقة في أيام الفوج وحول وقته المكتوب في «الأفواج والتوقيت» (مثل 17:00 – 18:30). التسجيل اليدوي والجماعي غير مقيّدين. رجال الفجر لهم وقتهم الخاص.</p>
    <div class="tools"><label class="inl"><input type="checkbox" id="aw-on"${w.on ? ' checked' : ''}> مفعّلة</label><label class="inl">قبل البداية <input type="number" id="aw-b" value="${w.b}" min="0" max="180" style="width:70px"> دقيقة</label><label class="inl">بعد النهاية <input type="number" id="aw-a" value="${w.a}" min="0" max="240" style="width:70px"> دقيقة</label><button class="btn sm" data-a="winSave">حفظ</button></div>`;
    const dp = $('#devp'); dp ? dp.before(p) : main.append(p); }
  const dp = $('#devp'); if (!dp) return; const v = dp.querySelector('h3 b'); if (v) v.textContent = APPV6; const h3 = dp.querySelector('h3'); if (h3) h3.innerHTML = h3.innerHTML.replace(/\(\d+ [^)]*2026\)/, '(' + fmtD(APPD6) + ')');
  dp.querySelectorAll('.devt .pill').forEach(x => { const t = x.textContent.replace(' · يحتاج تحديثًا', '').trim(); if (!/^\d/.test(t)) return; if (t == APPV6) { x.className = 'pill ok'; x.textContent = t; } else { x.className = 'pill warn'; x.textContent = t + ' · يحتاج تحديثًا'; } });
}; }
credit = function () { document.querySelectorAll('.foot .credit').forEach(c => { c.innerHTML = `تطوير donialabstech · <span class="vlink" data-v="changes">الإصدار ${APPV6}</span>`; }); };
{ const _c = V.changes; V.changes = function () { _c(); const p = main.querySelector('.head p'); if (p) p.textContent = `الإصدار الحالي ${APPV6} · ${fmtD(APPD6)}`; }; }
whatsNew = function () {
  if (window.QS_DEMO || !META.me || !ME() || VIEW == 'scr' || VIEW == 'tv' || dlg.open) return; let seen = ''; try { seen = localStorage.getItem('seenv') || ''; } catch (e) {}
  if (seen == APPV6) return; try { localStorage.setItem('seenv', APPV6); } catch (e) {}
  const c = CHANGES[0]; dlg.innerHTML = `<div class="dl"><h2>🆕 تحدّثت المنصة إلى الإصدار ${APPV6}</h2><ul style="margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:6px">${c[2].map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="tools"><button class="btn" data-a="close">حسنًا</button><button class="btn ghost" data-v="changes">سجل التحديثات</button></div></div>`; dlg.showModal();
};
regDev = function () {
  if (window.QS_DEMO || !S || !META.me || !ME()) return; const c = S.devs[META.dev] || {};
  if (c.ver != APPV6 || c.u != META.me || c.ua != uaShort() || !!c.gs != !!META.gs) emit('dev', { id: META.dev, ver: APPV6, u: META.me, ua: uaShort(), gs: META.gs ? 1 : 0 });
};
GUIDE.push(['📊', 'المسح، الإحصاء، مسح سجل التجربة', [
  'قارئ الرموز يعمل مهما كانت لغة لوحة مفاتيح الحاسوب. عند المسح يظهر اسم الطالب وصورته وفوجه، ثم لوحة: المسجَّلون، الحاضرون، الغائبون.',
  'المسحة المكررة لا تُسجَّل مرتين: تظهر «مسجّل من قبل على الساعة …».',
  'مسح حضور الحلقات يُقبل في أيام الفوج، من 30 دقيقة قبل بدايته إلى 15 دقيقة بعد نهايته (الوقت من «الأفواج والتوقيت»). تُعدّل النافذة أو تُوقف من الإعدادات. التسجيل اليدوي والجماعي غير مقيّدين.',
  'صفحة «📊 الإحصاء»: مجموع الطلاب ورجال الفجر وحضور اليوم والشهر، ثم بطاقة لكل فوج فيها الغائبون أكثر من مرتين (اضغط الاسم لفتح ملفه)، والأحزاب المحفوظة. تُطبع.',
  '«🧹 مسح سجل التجربة» في ملف الطالب (للمعلم في أفواجه وللمدير): التسميع، موضع الحفظ، الشهادات، الحضور، الفجر. الطالب يبقى مسجّلًا.']]);
