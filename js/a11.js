'use strict';
/* ============================================================
   a11 · الإصدار 2.1 (29 نوفمبر 2026)
   - حذف حصص التسميع (واحدة أو كلها) ومسح سجل التجربة للطالب
   - حذف نهائي للطالب من الأرشيف
   - الحضور الجماعي: الكل حاضر والمحدَّدون غائبون، أو العكس
   - طباعة البطاقات: الكل، المحدَّدون، أو فوج معيّن
   لا يُمحى شيء من جدول Google: الحذف أحداث جديدة تُخفي السجل.
   ============================================================ */
const APPV3 = '2.1', APPD3 = '2026-11-29';
if (typeof CHANGES != 'undefined') CHANGES.unshift([APPV3, APPD3, [
  'حذف حصص التسميع من ملف الطالب، واحدة واحدة أو كلها، و«🧹 مسح سجل التجربة» (التسميع، الحضور، الفجر). يُعاد حساب موضع الحفظ وحده.',
  'حذف نهائي للطالب من «الموقوفون والمحذوفون».',
  'الحضور الجماعي: حدّد طلابًا ثم «الكل حاضر والمحدَّدون غائبون» أو العكس، أو «المحدَّدون غائبون بعذر».',
  'البطاقات: اطبع الكل، أو المحدَّدين فقط، أو فوجًا معيّنًا.']]);

document.head.insertAdjacentHTML('beforeend', `<style>
.cardsel{position:absolute;bottom:4px;left:6px;z-index:2;background:#fff;border:2px solid var(--gold);border-radius:8px;width:26px;height:26px;display:grid;place-items:center;cursor:pointer}
.cardsel input{width:18px;height:18px;margin:0;cursor:pointer}
#cardsGrid .card{position:relative}#cardsGrid .card.sel{outline:3px solid var(--blue);outline-offset:2px}
@media print{.cardsel{display:none!important}#print .card{outline:none!important}}
.bulk .who{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:4px 12px;max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:8px;margin:8px 0}
.bulk .who label{display:flex;gap:6px;align-items:center;font-size:14px}.bulk .who label.p{color:var(--ok)}.bulk .who label.a{color:var(--red)}
.rdel{padding:2px 8px;font-size:12px}
</style>`);

/* ---------- الحالة: حصص محذوفة وطلاب محذوفون نهائيًا ---------- */
{ const _rb = rebuild; rebuild = function () {
  _rb();
  const dels = EV.filter(e => e.type == 'recdel'); if (!dels.length) return; // دون حذف: لا يتغير شيء إطلاقًا
  const hid = new Set(), all = {};
  for (const e of dels) { const d = e.d || {}; (d.ids || []).forEach(i => hid.add(i)); if (d.num && d.all) all[d.num] = Math.max(all[d.num] || 0, e.ts); }
  const R = {};
  for (const e of [...EV].filter(e => e.type == 'rec').sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1))) {
    const d = e.d || {}; if (hid.has(e.id) || (all[d.num] && e.ts <= all[d.num])) continue;
    (R[d.num] || (R[d.num] = [])).unshift({ ts: e.ts, k: d.k, gr: d.gr, i: d.i, th: d.th, id: e.id });
  }
  S.rec = R;
  for (const s of Object.values(S.stu)) { // نفس حساب الموضع في a1 وa8
    s.p = (+s.hz0 || 0) * 8; s.weak = [];
    for (const r of [...(S.rec[s.num] || [])].reverse()) {
      if (r.k == 'n' && r.gr < 3) s.p = Math.min(480, s.p + 1);
      if (r.k == 'r') { const w = s.weak.indexOf(r.i); if (r.gr >= 3 && w < 0) s.weak.push(r.i); if (r.gr < 2 && w >= 0) s.weak.splice(w, 1); }
    }
    if (s.p0 != null) { let p = Math.max(0, Math.min(480, +s.p0 || 0)); for (const r of [...(S.rec[s.num] || [])].reverse()) if (r.k == 'n' && r.gr < 3 && r.ts > (+s.p0ts || 0)) p = Math.min(480, p + 1); s.p = p; }
  }
}; }
/* معرّفات الحصص لملف الطالب: تُقرأ من السجل مباشرة */
const recRows = num => { const hid = new Set(), all = {}; EV.forEach(e => { if (e.type == 'recdel') { (e.d.ids || []).forEach(i => hid.add(i)); if (e.d.num && e.d.all) all[e.d.num] = Math.max(all[e.d.num] || 0, e.ts); } });
  return EV.filter(e => e.type == 'rec' && e.d && e.d.num == num && !hid.has(e.id) && !(all[num] && e.ts <= all[num])).sort((a, b) => b.ts - a.ts); };

/* ---------- ملف الطالب: جدول التسميع بأزرار الحذف ---------- */
{ const _sh = studentHTML; studentHTML = function (s) {
  let h = _sh(s); if (!canEdit(s)) return h;
  const L = recRows(s.num), n = L.length;
  const t = `<div><div class="head" style="margin-bottom:6px"><h3>سجل التسميع (${n})</h3><div class="tools">${n ? `<button class="btn danger sm" data-a="recClear" data-n="${esc(s.num)}">🧹 مسح سجل التجربة</button>` : ''}</div></div><div class="scroll"><table><tr><th>التاريخ</th><th>النوع</th><th>المقطع</th><th>التقدير</th><th></th></tr>${L.slice(0, 30).map(e => { const r = e.d; return `<tr><td>${fmtD(dstr(new Date(e.ts)))}</td><td>${r.k == 'n' ? 'حفظ جديد' : 'مراجعة'}</td><td>الحزب ${H(r.i)}${r.th ? ' · الثُّمن ' + r.th : ''}</td><td>${GRADES[r.gr] || ''}</td><td><button class="btn ghost sm rdel" data-a="recDel" data-n="${esc(s.num)}" data-id="${esc(e.id)}" title="حذف هذه الحصة">🗑</button></td></tr>`; }).join('') || '<tr><td>لا توجد حصص مسجلة</td></tr>'}</table></div>${n > 30 ? `<p class="mut" style="font-size:12.5px">تظهر آخر 30 حصة من ${n}.</p>` : ''}</div>`;
  if (!n) return h.replace(/<div class="scroll"><table><tr><th>التاريخ<\/th><th>النوع<\/th>[\s\S]*?<\/table><\/div>/, t.replace(/<button class="btn danger sm" data-a="recClear"[^>]*>[^<]*<\/button>/, ''));
  return h.replace(/<div class="scroll"><table><tr><th>التاريخ<\/th><th>النوع<\/th>[\s\S]*?<\/table><\/div>/, t);
}; }
Object.assign(A5, {
  async recDel(el) {
    const s = S.stu[el.dataset.n], e = EVM.get(el.dataset.id); if (!s || !e) return; const r = e.d;
    const a = await ask2(`<h2>🗑 حذف حصة تسميع</h2><p><b>${esc(fullName(s))}</b>: ${r.k == 'n' ? 'حفظ جديد' : 'مراجعة'} · الحزب ${H(r.i)}${r.th ? ' · الثُّمن ' + r.th : ''} · ${GRADES[r.gr] || ''} · ${fmtD(dstr(new Date(e.ts)))}</p><p class="mut">يُعاد حساب موضع الحفظ دونها.</p>`, [['ok', 'احذف الحصة', 'danger'], ['', 'إلغاء', 'ghost']]);
    if (a.k != 'ok') return; await emit('recdel', { num: s.num, ids: [e.id] }); reopen(s.num); toast('حُذفت الحصة · الموضع: ' + pos(S.stu[s.num]));
  },
  async recClear(el) {
    const s = S.stu[el.dataset.n]; if (!s) return; const nR = recRows(s.num).length, nA = (S.att[s.num] || new Set()).size + (S.abs[s.num] || new Map()).size, nF = (S.fajr[s.num] || new Map()).size;
    const a = await ask2(`<h2>🧹 مسح سجل التجربة · ${esc(fullName(s))}</h2><p class="mut">اختر ما يُمسح. الطالب نفسه يبقى مسجّلًا ببياناته.</p>
      <div class="checks" style="flex-direction:column;gap:8px"><label><input type="checkbox" name="r" value="1" checked onchange="this.value=this.checked?1:0"> 📖 التسميع (${nR} حصة)، فيعود موضع الحفظ إلى بداية التحاقه</label>
      <label><input type="checkbox" name="a" value="0" onchange="this.value=this.checked?1:0"> 📋 الحضور والغياب (${nA} يومًا)</label>
      <label><input type="checkbox" name="f" value="0" onchange="this.value=this.checked?1:0"> 🌙 رجال الفجر (${nF} يومًا)</label></div>`, [['ok', 'امسح المحدَّد', 'danger'], ['', 'إلغاء', 'ghost']]);
    if (a.k != 'ok') return; let n = 0;
    if (a.v.r == '1' && nR) { await emit('recdel', { num: s.num, all: 1 }); n++; }
    if (a.v.a == '1') { for (const d of [...(S.att[s.num] || [])]) await emit('att', { num: s.num, d, x: 1 }); for (const d of [...((S.abs[s.num] || new Map()).keys())]) await emit('abs', { num: s.num, d, x: 1 }); n++; }
    if (a.v.f == '1') { for (const d of [...((S.fajr[s.num] || new Map()).keys())]) await emit('fajr', { num: s.num, d, x: 1 }); n++; }
    reopen(s.num); toast(n ? 'مُسح السجل المحدَّد' : 'لم يُحدَّد شيء');
  }
});

/* ---------- حذف نهائي من الأرشيف ---------- */
{ const _ah = archHTML; archHTML = function () {
  _ah(); const el = $('#arch'); if (!el) return;
  el.querySelectorAll('[data-a="restS"]').forEach(b => { const s = S.stu[b.dataset.n]; if (!s) return; const tr = b.closest('tr'); if (s.purge) { tr.remove(); return; } b.insertAdjacentHTML('afterend', ` <button class="btn danger sm" data-a="purgeS" data-n="${esc(s.num)}">✖ حذف نهائي</button>`); });
  const L = Object.values(S.stu).filter(s => s.off && !s.purge).length, sm = el.querySelector('summary b'); if (sm) sm.textContent = `🗄 الموقوفون والمحذوفون (${L})`;
  if (!L) el.innerHTML = '';
}; }
A5.purgeS = async function (el) {
  const s = S.stu[el.dataset.n]; if (!s) return;
  const a = await ask2(`<h2>✖ حذف نهائي: ${esc(fullName(s))}</h2><p>يختفي من المنصة كلها، حتى من الأرشيف، ولا يُرجع من المنصة.</p><p class="mut">رقمه <span class="code">${esc(s.num)}</span> لا يُعطى لطالب آخر. يبقى أثره في سجل جدول Google فقط.</p>`, [['ok', 'نعم، احذفه نهائيًا', 'danger'], ['', 'إلغاء', 'ghost']]);
  if (a.k != 'ok') return; await emit('stu', { num: s.num, off: true, del: 1, purge: 1 }); toast('حُذف نهائيًا'); V.students();
};

/* ---------- الحضور الجماعي ---------- */
{ const _at = V.attend; V.attend = function () {
  _at(); const t = today(), gs = myGroups(), sel = V.attend.g && gs.includes(V.attend.g) ? V.attend.g : (gs.length == 1 ? gs[0] : ''), d = V.attend.d && V.attend.d < t ? V.attend.d : t;
  const L = myStudents().filter(s => !sel || s.g == sel).sort((a, b) => a.num < b.num ? -1 : 1); if (!L.length) return;
  const st = s => S.att[s.num] && S.att[s.num].has(d) ? 'p' : S.abs[s.num] && S.abs[s.num].has(d) ? 'a' : '';
  const p = document.createElement('details'); p.className = 'panel bulk'; p.open = V.attend.bo !== false;
  p.innerHTML = `<summary style="cursor:pointer"><b>☑ تسجيل جماعي</b> <span class="mut" style="font-size:13px">حدّد الغائبين (أو الحاضرين) ثم اضغط زرًّا واحدًا · ${WD[wdOf(d)]} ${fmtD(d)}${sel ? ' · ' + esc(gName(sel)) : ''}</span></summary>
  <div class="tools" style="margin-top:8px"><button class="btn ghost sm" data-a="bkAll">تحديد الكل</button><button class="btn ghost sm" data-a="bkNone">إلغاء التحديد</button><span class="mut" id="bkc" style="font-size:13px">المحدَّدون: 0</span></div>
  <div class="who">${L.map(s => `<label class="${st(s)}"><input type="checkbox" value="${esc(s.num)}"> ${esc(fullName(s))} ${st(s) == 'p' ? '✔' : st(s) == 'a' ? '✖' : ''}</label>`).join('')}</div>
  <div class="tools"><button class="btn" data-a="bkGo" data-m="pa" data-d="${d}">✔ الكل حاضر · المحدَّدون غائبون</button><button class="btn ghost" data-a="bkGo" data-m="ap" data-d="${d}">✖ الكل غائب · المحدَّدون حاضرون</button><button class="btn ghost sm" data-a="bkGo" data-m="e" data-d="${d}">المحدَّدون غائبون بعذر</button></div>`;
  p.addEventListener('toggle', () => { V.attend.bo = p.open; });
  p.addEventListener('change', () => { $('#bkc').textContent = 'المحدَّدون: ' + p.querySelectorAll('.who input:checked').length; });
  const at3 = main.querySelector('.panel.att3'); at3 ? at3.before(p) : main.append(p);
}; }
Object.assign(A5, {
  bkAll() { main.querySelectorAll('.bulk .who input').forEach(x => x.checked = true); main.querySelector('.bulk').dispatchEvent(new Event('change')); },
  bkNone() { main.querySelectorAll('.bulk .who input').forEach(x => x.checked = false); main.querySelector('.bulk').dispatchEvent(new Event('change')); },
  async bkGo(el) {
    const d = el.dataset.d, m = el.dataset.m, box = [...main.querySelectorAll('.bulk .who input')], on = box.filter(x => x.checked).map(x => x.value), off = box.filter(x => !x.checked).map(x => x.value);
    const P = m == 'pa' ? off : m == 'ap' ? on : [], A = m == 'pa' ? on : m == 'ap' ? off : on, why = m == 'e' ? 'مبرر' : '';
    if (m == 'e' && !on.length) return toast('حدّد طالبًا واحدًا على الأقل');
    const r = await ask2(`<h2>☑ تأكيد التسجيل الجماعي</h2><p>${WD[wdOf(d)]} ${fmtD(d)}</p>${m != 'e' ? `<p>✔ حاضرون: <b>${P.length}</b></p>` : ''}<p>✖ غائبون${why ? ' بعذر' : ''}: <b>${A.length}</b></p><p class="mut">يُستبدل ما سُجّل سابقًا لهؤلاء في هذا اليوم.</p>`, [['ok', 'سجّل'], ['', 'إلغاء', 'ghost']]);
    if (r.k != 'ok') return; el.disabled = true; toast('جارٍ التسجيل…');
    for (const n of P) { const s = S.stu[n]; if (!s) continue; if (S.abs[n] && S.abs[n].has(d)) await emit('abs', { num: n, d, x: 1 }); if (!(S.att[n] && S.att[n].has(d))) await emit('att', { num: n, d, name: fullName(s), g: s.g }); }
    for (const n of A) { if (S.att[n] && S.att[n].has(d)) await emit('att', { num: n, d, x: 1 }); const cur = S.abs[n] && S.abs[n].get(d); if (cur === undefined || cur !== why) await emit('abs', { num: n, d, why }); }
    toast(`سُجّل ${P.length} حاضرًا و${A.length} غائبًا`); V.attend();
  }
});

/* ---------- طباعة البطاقات: الكل، المحدَّدون، فوج ---------- */
{ const _c = V.cards; V.cards = function () {
  _c(); const g = $('#cardsGrid'); if (!g) return;
  g.querySelectorAll('.card').forEach(c => { const n = (c.querySelector('.code') || {}).textContent; if (!n) return; c.dataset.n = n; c.insertAdjacentHTML('afterbegin', `<label class="cardsel" title="تحديد للطباعة"><input type="checkbox" value="${esc(n)}"></label>`); });
  const pb = main.querySelector('[data-a="printCards"]'), n = g.querySelectorAll('.card').length;
  if (pb) { pb.textContent = `🖨 اطبع الكل (${n})`; pb.insertAdjacentHTML('afterend', `<button class="btn" data-a="printSel" disabled id="psel">🖨 اطبع المحدَّدين (0)</button><button class="btn ghost sm" data-a="cdAll">تحديد الكل</button><button class="btn ghost sm" data-a="cdNone">إلغاء التحديد</button>`); }
  const upd = () => { const k = g.querySelectorAll('.cardsel input:checked'); g.querySelectorAll('.card').forEach(c => c.classList.toggle('sel', !!c.querySelector('.cardsel input:checked'))); const b = $('#psel'); if (b) { b.textContent = `🖨 اطبع المحدَّدين (${k.length})`; b.disabled = !k.length; } };
  g.addEventListener('change', upd);
  const hd = main.querySelector('.head p'); if (hd) hd.textContent = 'اختر الفوج من القائمة لطباعة فوج معيّن، أو حدّد بطاقات بعينها بالمربع في زاويتها';
}; }
const cardsPrint = list => { if (!list.length) return toast('لا بطاقات'); $('#print').innerHTML = '<div class="grid">' + list.map(c => { const x = c.cloneNode(true); x.querySelectorAll('.cardsel').forEach(y => y.remove()); x.classList.remove('sel'); return x.outerHTML; }).join('') + '</div>'; window.print(); };
Object.assign(A5, {
  printCards() { cardsPrint([...main.querySelectorAll('#cardsGrid .card')]); },
  printSel() { cardsPrint([...main.querySelectorAll('#cardsGrid .card')].filter(c => c.querySelector('.cardsel input:checked'))); },
  cdAll() { main.querySelectorAll('#cardsGrid .cardsel input').forEach(x => x.checked = true); $('#cardsGrid').dispatchEvent(new Event('change')); },
  cdNone() { main.querySelectorAll('#cardsGrid .cardsel input').forEach(x => x.checked = false); $('#cardsGrid').dispatchEvent(new Event('change')); }
});
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.cardsel')) e.stopPropagation(); }, true);

/* ---------- رقم الإصدار 2.1 ---------- */
credit = function () { document.querySelectorAll('.foot .credit').forEach(c => { c.innerHTML = `تطوير donialabstech · <span class="vlink" data-v="changes">الإصدار ${APPV3}</span>`; }); };
{ const _c = V.changes; V.changes = function () { _c(); const p = main.querySelector('.head p'); if (p) p.textContent = `الإصدار الحالي ${APPV3} · ${fmtD(APPD3)}`; }; }
whatsNew = function () {
  if (window.QS_DEMO || !META.me || !ME() || VIEW == 'scr' || VIEW == 'tv' || dlg.open) return; let seen = ''; try { seen = localStorage.getItem('seenv') || ''; } catch (e) {}
  if (seen == APPV3) return; try { localStorage.setItem('seenv', APPV3); } catch (e) {}
  const c = CHANGES[0]; dlg.innerHTML = `<div class="dl"><h2>🆕 تحدّثت المنصة إلى الإصدار ${APPV3}</h2><ul style="margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:6px">${c[2].map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="tools"><button class="btn" data-a="close">حسنًا</button><button class="btn ghost" data-v="changes">سجل التحديثات</button></div></div>`; dlg.showModal();
};
regDev = function () {
  if (window.QS_DEMO || !S || !META.me || !ME()) return; const c = S.devs[META.dev] || {};
  if (c.ver != APPV3 || c.u != META.me || c.ua != uaShort() || !!c.gs != !!META.gs) emit('dev', { id: META.dev, ver: APPV3, u: META.me, ua: uaShort(), gs: META.gs ? 1 : 0 });
};
{ const _s = V.settings; V.settings = function () { _s(); const dp = $('#devp'); if (!dp) return; const v = dp.querySelector('h3 b'); if (v) v.textContent = APPV3; const h3 = dp.querySelector('h3'); if (h3) h3.innerHTML = h3.innerHTML.replace(/\(\d+ [^)]*2026\)/, '(' + fmtD(APPD3) + ')');
  dp.querySelectorAll('.devt .pill').forEach(x => { const t = x.textContent.replace(' · يحتاج تحديثًا', '').trim(); if (!/^\d/.test(t)) return; if (t == APPV3) { x.className = 'pill ok'; x.textContent = t; } else { x.className = 'pill warn'; x.textContent = t + ' · يحتاج تحديثًا'; } }); }; }
GUIDE.push(['🧹', 'التسجيل الجماعي، الحذف، طباعة البطاقات', [
  'الحضور الجماعي: في «الحضور» افتح «☑ تسجيل جماعي»، وحدّد الغائبين، ثم «الكل حاضر · المحدَّدون غائبون». أو حدّد الحاضرين ثم «الكل غائب · المحدَّدون حاضرون». ويُطلب التأكيد قبل التسجيل.',
  'حصص التسميع: في ملف الطالب زر 🗑 بجانب كل حصة، و«🧹 مسح سجل التجربة» لمسح التسميع أو الحضور أو الفجر لطالب جُرّبت عليه المنصة. يُعاد حساب موضع الحفظ وحده.',
  'الحذف النهائي: الطالب المحذوف يبقى في «الموقوفون والمحذوفون»، ومنه «✖ حذف نهائي» يخفيه من الأرشيف أيضًا. رقمه لا يُعطى لغيره.',
  'البطاقات: «اطبع الكل» يطبع بطاقات الفوج الظاهر. اختر فوجًا آخر من القائمة لطباعته، أو حدّد بطاقات بالمربع في زاويتها ثم «اطبع المحدَّدين».']]);
