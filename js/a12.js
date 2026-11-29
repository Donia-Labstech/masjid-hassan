'use strict';
/* ============================================================
   a12 · الإصدار 2.2 (29 نوفمبر 2026)
   التسجيل الجماعي لصلاة الفجر: للمدير وحده، مرحلة انتقالية حتى تاريخ يحدده (افتراضيًا 31 ديسمبر 2026).
   يكتب نفس سجل «تسجيل فجر يدويًا» الموجود (fajr، man:1) ونفس سجل الإلغاء (fajr، x:1).
   المسح بالبطاقة لا يُلمس: قيد وقت الفجر ورسائله كما هي.
   ============================================================ */
const APPV4 = '2.2', APPD4 = '2026-11-29', FJB_DEF = '2026-12-31';
if (typeof CHANGES != 'undefined') CHANGES.unshift([APPV4, APPD4, [
  'التسجيل الجماعي لصلاة الفجر في صفحة «رجال الفجر»، للمدير وحده: تختار اليوم، وتحدّد الطلاب، ثم «سجّل المحدَّدين حاضرين» أو «ألغِ حضور المحدَّدين».',
  'مرحلة انتقالية: تختفي اللوحة وحدها بعد التاريخ المحدد في الإعدادات (افتراضيًا 31 ديسمبر 2026). المسح بالبطاقة يبقى كما هو.']]);
const fjbUntil = () => S.cfg.fjBulkUntil || FJB_DEF;
const fjbOn = () => isAdmin() && today() <= fjbUntil();

document.head.insertAdjacentHTML('beforeend', `<style>
.fjb .who{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:4px 12px;max-height:300px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:8px;margin:8px 0}
.fjb .who label{display:flex;gap:6px;align-items:center;font-size:14px}.fjb .who label.p{color:var(--purple);font-weight:600}
.fjb .who small{color:var(--muted);font-size:11.5px}
</style>`);

{ const _f = V.fajr; V.fajr = function () {
  _f(); if (!fjbOn()) return;
  const t = today(), d = V.fajr.bd && V.fajr.bd <= t ? V.fajr.bd : t, q = V.fajr.bq || '', g = V.fajr.bg || '';
  const L = Object.values(S.stu).filter(s => !s.off && (!g || (g == '-' ? !s.g || !S.groups[s.g] : s.g == g)) && (fullName(s) + s.num).includes(q))
    .sort((a, b) => (gName(a.g) + a.num).localeCompare(gName(b.g) + b.num, 'ar'));
  const has = s => !!(S.fajr[s.num] && S.fajr[s.num].has(d)), nIn = L.filter(has).length;
  const p = document.createElement('details'); p.className = 'panel fjb'; p.open = V.fajr.bo !== false;
  p.innerHTML = `<summary style="cursor:pointer"><b>☑ تسجيل جماعي للفجر</b> <span class="mut" style="font-size:13px">للمدير · مرحلة انتقالية حتى ${fmtD(fjbUntil())}</span></summary>
  <div class="tools" style="margin-top:8px"><label class="inl">اليوم <input type="date" id="fjb-d" value="${d}" max="${t}"></label>
   <select id="fjb-g"><option value="">كل الأفواج</option>${Object.keys(S.groups).map(x => `<option value="${x}"${x == g ? ' selected' : ''}>${esc(S.groups[x].n)}</option>`).join('')}<option value="-"${g == '-' ? ' selected' : ''}>دون فوج</option></select>
   <input id="fjb-q" type="search" placeholder="ابحث بالاسم أو الرقم" value="${esc(q)}" style="max-width:200px"></div>
  <p class="mut" style="font-size:13px;margin-top:6px">${WD[wdOf(d)]} ${fmtD(d)} · حضروا الفجر: <b>${nIn}</b> من ${L.length} · ✔ = حضوره مسجّل في هذا اليوم</p>
  <div class="tools"><button class="btn ghost sm" data-a="fjbAll">تحديد الكل</button><button class="btn ghost sm" data-a="fjbNone">إلغاء التحديد</button><span class="mut" id="fjbc" style="font-size:13px">المحدَّدون: 0</span></div>
  <div class="who">${L.map(s => `<label class="${has(s) ? 'p' : ''}"><input type="checkbox" value="${esc(s.num)}"> ${esc(fullName(s))} ${has(s) ? '✔' : ''} <small>${esc(gName(s.g))}</small></label>`).join('') || '<span class="mut">لا طلاب</span>'}</div>
  <div class="tools"><button class="btn" data-a="fjbGo" data-m="in" data-d="${d}">🌙 سجّل المحدَّدين حاضرين</button><button class="btn danger" data-a="fjbGo" data-m="out" data-d="${d}">↶ ألغِ حضور المحدَّدين</button></div>
  <p class="mut" style="font-size:12.5px">يُكتب الحضور «يدوي» كزر «تسجيل فجر يدويًا»، ويُحسب في الأيام المتتالية والكؤوس والنقاط. المسح بالبطاقة يبقى مقيّدًا بوقت الفجر.</p>`;
  p.addEventListener('toggle', () => { V.fajr.bo = p.open; });
  p.addEventListener('change', e => { if (e.target.id == 'fjb-d') { V.fajr.bd = e.target.value; return V.fajr(); } if (e.target.id == 'fjb-g') { V.fajr.bg = e.target.value; return V.fajr(); } $('#fjbc').textContent = 'المحدَّدون: ' + p.querySelectorAll('.who input:checked').length; });
  p.addEventListener('input', e => { if (e.target.id == 'fjb-q') { clearTimeout(V.fajr.bt); V.fajr.bt = setTimeout(() => { V.fajr.bq = e.target.value.trim(); V.fajr(); const i = $('#fjb-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 350); } });
  const sb = main.querySelector('.scanbox'); sb ? sb.after(p) : main.append(p);
}; }
V.fajr.bd = ''; V.fajr.bq = ''; V.fajr.bg = '';

Object.assign(A5, {
  fjbAll() { main.querySelectorAll('.fjb .who input').forEach(x => x.checked = true); main.querySelector('.fjb').dispatchEvent(new Event('change')); },
  fjbNone() { main.querySelectorAll('.fjb .who input').forEach(x => x.checked = false); main.querySelector('.fjb').dispatchEvent(new Event('change')); },
  async fjbGo(el) {
    if (!fjbOn()) return toast('التسجيل الجماعي غير متاح');
    const d = el.dataset.d, inn = el.dataset.m == 'in', sel = [...main.querySelectorAll('.fjb .who input:checked')].map(x => x.value).filter(n => S.stu[n]);
    if (!sel.length) return toast('حدّد طالبًا واحدًا على الأقل');
    if (d > today()) return toast('لا يُسجَّل يوم في المستقبل');
    const has = n => !!(S.fajr[n] && S.fajr[n].has(d)), todo = sel.filter(n => inn ? !has(n) : has(n)), skip = sel.length - todo.length;
    if (!todo.length) return toast(inn ? 'كل المحدَّدين حضورهم مسجّل من قبل' : 'لا أحد من المحدَّدين له حضور في هذا اليوم');
    const r = await ask2(`<h2>${inn ? '🌙 تسجيل حضور الفجر' : '↶ إلغاء حضور الفجر'}</h2><p>${WD[wdOf(d)]} ${fmtD(d)}</p><p>${inn ? 'يُسجَّل حاضرًا' : 'يُلغى حضور'}: <b>${todo.length}</b> طالبًا${skip ? ` <span class="mut">(و${skip} ${inn ? 'مسجّلون من قبل' : 'لا حضور لهم'})</span>` : ''}</p><p class="mut">${todo.slice(0, 12).map(n => esc(fullName(S.stu[n]))).join('، ')}${todo.length > 12 ? '…' : ''}</p>`, [['ok', inn ? 'سجّل' : 'ألغِ', inn ? '' : 'danger'], ['', 'إلغاء', 'ghost']]);
    if (r.k != 'ok') return; el.disabled = true; toast('جارٍ التسجيل…');
    for (const n of todo) { const s = S.stu[n]; if (inn) await emit('fajr', { num: n, d, t: hm(new Date()), man: 1, name: fullName(s) }); else await emit('fajr', { num: n, d, x: 1 }); }
    toast(inn ? `سُجّل حضور ${todo.length} طالبًا للفجر` : `أُلغي حضور ${todo.length} طالبًا`); V.fajr();
  },
  async fjbSave() { const v = $('#fjb-until').value; if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return toast('اختر تاريخًا'); await emit('cfg', { fjBulkUntil: v }); toast('حُفظ: متاح حتى ' + fmtD(v)); V.settings(); }
});

/* الإعدادات: تاريخ نهاية المرحلة الانتقالية، ورقم الإصدار 2.2 */
{ const _s = V.settings; V.settings = function () {
  _s();
  if (isAdmin()) { const p = document.createElement('div'); p.className = 'panel dl'; p.id = 'fjbp'; const u = fjbUntil(), on = today() <= u;
    p.innerHTML = `<h3>☑ التسجيل الجماعي لصلاة الفجر</h3><p class="mut">مرحلة انتقالية للمدير وحده، في صفحة «رجال الفجر». بعد هذا التاريخ تختفي اللوحة وحدها، ويبقى المسح بالبطاقة وزر «تسجيل فجر يدويًا» الفردي.</p>
    <div class="tools"><label class="inl">متاح حتى <input type="date" id="fjb-until" value="${u}"></label><button class="btn" data-a="fjbSave">حفظ</button>${on ? '<span class="pill ok">مفعّل الآن</span>' : '<span class="pill">انتهت المرحلة</span>'}</div>`;
    const a = $('#tvp') || $('#devp') || main.querySelector('.head'); if (a) a.after(p); }
  const dp = $('#devp'); if (!dp) return; const v = dp.querySelector('h3 b'); if (v) v.textContent = APPV4; const h3 = dp.querySelector('h3'); if (h3) h3.innerHTML = h3.innerHTML.replace(/\(\d+ [^)]*2026\)/, '(' + fmtD(APPD4) + ')');
  dp.querySelectorAll('.devt .pill').forEach(x => { const t = x.textContent.replace(' · يحتاج تحديثًا', '').trim(); if (!/^\d/.test(t)) return; if (t == APPV4) { x.className = 'pill ok'; x.textContent = t; } else { x.className = 'pill warn'; x.textContent = t + ' · يحتاج تحديثًا'; } });
}; }
credit = function () { document.querySelectorAll('.foot .credit').forEach(c => { c.innerHTML = `تطوير donialabstech · <span class="vlink" data-v="changes">الإصدار ${APPV4}</span>`; }); };
{ const _c = V.changes; V.changes = function () { _c(); const p = main.querySelector('.head p'); if (p) p.textContent = `الإصدار الحالي ${APPV4} · ${fmtD(APPD4)}`; }; }
whatsNew = function () {
  if (window.QS_DEMO || !META.me || !ME() || VIEW == 'scr' || VIEW == 'tv' || dlg.open) return; let seen = ''; try { seen = localStorage.getItem('seenv') || ''; } catch (e) {}
  if (seen == APPV4) return; try { localStorage.setItem('seenv', APPV4); } catch (e) {}
  const c = CHANGES[0]; dlg.innerHTML = `<div class="dl"><h2>🆕 تحدّثت المنصة إلى الإصدار ${APPV4}</h2><ul style="margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:6px">${c[2].map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="tools"><button class="btn" data-a="close">حسنًا</button><button class="btn ghost" data-v="changes">سجل التحديثات</button></div></div>`; dlg.showModal();
};
regDev = function () {
  if (window.QS_DEMO || !S || !META.me || !ME()) return; const c = S.devs[META.dev] || {};
  if (c.ver != APPV4 || c.u != META.me || c.ua != uaShort() || !!c.gs != !!META.gs) emit('dev', { id: META.dev, ver: APPV4, u: META.me, ua: uaShort(), gs: META.gs ? 1 : 0 });
};
{ const g = GUIDE.find(x => x[1] == 'رجال الفجر'); if (g) g[2].push('التسجيل الجماعي (للمدير، مرحلة انتقالية حتى التاريخ المحدد في الإعدادات): في «رجال الفجر» افتح «☑ تسجيل جماعي للفجر»، واختر اليوم، وحدّد الطلاب، ثم «سجّل المحدَّدين حاضرين» أو «ألغِ حضور المحدَّدين». المسح بالبطاقة يبقى مقيّدًا بوقت الفجر.'); }
