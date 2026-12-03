'use strict';
/* ============================================================
   a13 · الإصدار 2.3 (1 ديسمبر 2026)
   حقن إضافي: لا يُعدّل أي سجل قديم ولا جدول Google ولا السكربت.
   1) الطالب الموقوف/المحذوف: شريط في ملفه + «أعِد تفعيل الطالب» + «تاريخ السجل» + تنبيه الرقم المكرر.
   2) حذف نهائي لطلب التسجيل (حدث reqdel).
   3) فصل رجال الفجر عن حلقات القرآن في القوائم والحضور والتسميع والسجلات.
   4) أرقام الاستفسار (CFG.phones) مكان اسم المشرف.
   5) إخفاء الجولة التجريبية (CFG.demo = false).
   6) اختيار الفوج إلزاميًا عند قبول طلب التسجيل.
   7) تحديد عدة أفواج معًا في الحضور ورجال الفجر والبطاقات.
   8) فتح التسجيلات وإغلاقها من الإدارة (حدث prog خاص pid=_reg يصل للأولياء عبر public الموجود).
   9) مخطط الحفظ: الطاقم يختار بداية الحفظ (من الحزب 60 نزولًا أو من الحزب 1 صعودًا).
   ============================================================ */
const APPV5 = '2.3', APPD5 = '2026-12-01';
if (typeof CHANGES != 'undefined') CHANGES.unshift([APPV5, APPD5, [
  'الطالب الذي لا يظهر في القائمة: يفتح ملفه فيظهر سبب اختفائه (موقوف أو محذوف) وزر «↩ أعِد تفعيل الطالب»، و«🩺 تاريخ السجل» يبيّن كل ما جرى على رقمه. والبحث في «الطلاب» يدلّ على الموقوفين والمحذوفين بالاسم أو الرقم.',
  'تنبيه عند تسجيل طالب جديد من جهاز غير متزامن، حتى لا يتكرر رقم التسجيل.',
  'حذف نهائي لطلبات التسجيل (مثل طلبات التجربة).',
  'فصل رجال الفجر عن حلقات القرآن: في قائمة الطلاب، والحضور، والتسميع، والسجلات (مع قائمة رجال الفجر وسجل حضور الفجر الشهري). صاحب بطاقة «الاثنين معًا» يظهر في الجهتين.',
  'عند قبول طلب تسجيل: اختيار فوج الطالب ونوع بطاقته أولًا.',
  'تحديد عدة أفواج معًا في الحضور ورجال الفجر والبطاقات.',
  'فتح التسجيلات وإغلاقها من صفحة «طلبات التسجيل»: مفتوحة دائمًا، أو من تاريخ إلى تاريخ، أو مغلقة مع رسالة لطيفة للأولياء.',
  'مخطط الحفظ: الطاقم يختار بداية الحفظ لكل طالب (من الحزب 60 نزولًا أو من الحزب 1 صعودًا) بدل البدء تلقائيًا من الحزب 60.',
  'أرقام الاستفسار الثلاثة في كل صفحات المنصة وأوراقها المطبوعة.']]);

document.head.insertAdjacentHTML('beforeend', `<style>
.phones{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;line-height:1.9}.phones a{font-weight:600;color:var(--emerald);text-decoration:none;border-bottom:1px dashed}
.foot .ph13{display:block;margin-top:4px;font-size:12.5px}
.offbar{background:color-mix(in srgb,var(--red) 12%,var(--paper));border:1px solid var(--red);border-radius:12px;padding:10px 12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.warnbar{background:color-mix(in srgb,var(--warn) 14%,var(--paper));border:1px solid var(--warn);border-radius:12px;padding:8px 12px;font-size:14px;grid-column:1/-1}
.stuhint{margin-top:10px}.stuhint table td{white-space:normal}
.gchips{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin-bottom:10px}
.gchips label{display:inline-flex;gap:5px;align-items:center;border:1px solid var(--line);border-radius:99px;padding:3px 10px;cursor:pointer;font-size:14px}
.gchips label.on{border-color:var(--emerald);background:color-mix(in srgb,var(--emerald) 10%,transparent);font-weight:600}
.sepnote{font-size:13px;margin:-4px 0 10px}
.regp summary{cursor:pointer}.regp .rgf{display:flex;flex-direction:column;gap:8px;margin-top:10px}.regp .rgf textarea{width:100%;font:inherit;padding:8px;border:1px solid var(--line);border-radius:10px}
.regp .rgf label.inl{display:flex;gap:6px;align-items:center}
.regclosed{text-align:center;border:2px solid var(--gold);background:linear-gradient(135deg,color-mix(in srgb,var(--gold) 12%,var(--paper)),var(--paper));padding:22px 16px}
.regclosed .rc-i{font-size:42px}.regclosed p{font-size:17px;line-height:1.9;margin:6px 0}.regclosed .phones{justify-content:center;margin-top:10px}
.regbar{border-radius:12px;padding:8px 12px;margin-bottom:10px;background:color-mix(in srgb,var(--ok) 12%,var(--paper));border:1px solid var(--ok)}
.hzdir{font-size:13px}.stbox{display:grid;gap:10px;margin-top:8px}.stbox .btn{justify-content:flex-start;text-align:start;padding:12px 14px;font-size:15px;white-space:normal}
.sthist td{white-space:normal;font-size:13.5px}
</style>`);

/* ---------- أدوات مشتركة ---------- */
// يخفي مؤقتًا طلابًا من العرض فقط (لا يكتب شيئًا في السجل)، ثم يعيدهم كما كانوا.
function hideWhile(pred, fn) {
  const hid = [];
  try { for (const s of Object.values(S.stu)) if (!s.off && pred(s)) { hid.push([s, s.off]); s.off = 1; } return fn(); }
  finally { for (const [s, o] of hid) { if (o === undefined) delete s.off; else s.off = o; } }
}
const wrapV = (name, fn) => { const o = V[name]; if (!o) return; const n = function () { return fn(o); }; Object.assign(n, o); V[name] = n; };
const isFajrOnly = s => ctOf(s) == 'f', isQuranOnly = s => ctOf(s) == 'q';

/* ---------- 4) أرقام الاستفسار ---------- */
const PHONES = Array.isArray(CFG.phones) ? CFG.phones.map(x => String(x).trim()).filter(Boolean) : [];
if (PHONES.length) { if (typeof SUP != 'undefined' && SUP) SUP.name = ''; CFG.supervisor = null; }
const phTxt = () => 'للاستفسار: اتصل بالأرقام التالية ' + PHONES.join(' و ');
const phHTML = () => `<div class="phones">📞 للاستفسار: اتصل بالأرقام التالية ${PHONES.map(p => `<a href="tel:${esc(p)}" dir="ltr">${esc(p)}</a>`).join(' و ')}</div>`;
function phDecor() {
  if (!PHONES.length) return;
  main.querySelectorAll(':scope > .panel:empty').forEach(x => x.remove());
  main.querySelectorAll('.foot').forEach(f => { if (f.querySelector('.ph13')) return; const c = f.querySelector('.credit'), sp = document.createElement('span'); sp.className = 'ph13'; sp.textContent = '📞 ' + phTxt(); c ? c.before(sp) : f.append(sp); });
  if ($('#phP') || $('#regc')) return;
  const at = VIEW == 'home' ? main.querySelector('.tiles') : VIEW == 'join' ? ($('#jf') || $('#regc')) : VIEW == 'parent' ? $('#pl') : null;
  if (at) at.insertAdjacentHTML('afterend', `<div class="panel" id="phP">${phHTML()}</div>`);
}
new MutationObserver(() => { try { phDecor(); } catch (e) {} }).observe(main, { childList: true });
function fixPrint() {
  if (!PHONES.length) return; const P = $('#print'); if (!P) return;
  P.querySelectorAll('.slip footer').forEach(f => { if (f.dataset.ph) return; f.dataset.ph = 1; f.textContent = f.textContent.replace(/\s*·\s*للاستفسار:.*$/, '') + ' · ' + phTxt(); });
  P.querySelectorAll('.poster').forEach(p => { if (p.querySelector('.ph2')) return; [...p.querySelectorAll('p')].filter(x => x.textContent.includes('للاستفسار')).forEach(x => x.remove());
    const el = document.createElement('p'); el.className = 'ph2'; el.textContent = '📞 ' + phTxt(); const sm = p.querySelector(':scope > small'); sm ? sm.before(el) : p.append(el); });
}
{ const _pr = window.print; window.print = function () { try { fixPrint(); } catch (e) {} return _pr.apply(window, arguments); }; }

/* ---------- 5) إخفاء الجولة التجريبية ---------- */
if (CFG.demo === false) {
  document.querySelectorAll('#pubnav a[href*="demo"]').forEach(a => a.remove());
  if (window.QS_DEMO) { window.QS_DEMO = false; try { history.replaceState(null, '', location.pathname + (location.hash || '#home')); } catch (e) {} }
}

/* ---------- الحالة: حذف الطلبات نهائيًا، وحالة التسجيل ---------- */
const REGP = '_reg';
{ const _rb = rebuild; rebuild = function () {
  _rb(); S.regw = null;
  if (S.prog && S.prog[REGP]) { S.regw = S.prog[REGP]; delete S.prog[REGP]; } // لا يظهر في البرنامج ولا في شاشة العرض
  for (const e of EV) if (e.type == 'reqdel' && e.d && e.d.rid) delete S.reqs[e.d.rid];
}; }

/* ---------- 8) فتح التسجيلات وإغلاقها ---------- */
const REG_MSG = () => `🌿 نقدّر اهتمامكم وحرصكم على تعليم أبنائكم كتاب الله.\nالتسجيلات في حلقات القرآن مغلقة حاليًا، وسنُعلمكم بفتحها عبر إعلان في ${THE()} وفي هذه الصفحة بإذن الله.`;
function regState(ts) {
  const w = S.regw, t = ts ? dstr(new Date(ts)) : today();
  if (!w || !w.mode || w.mode == 'open') return { open: true, w };
  if (w.mode == 'closed') return { open: false, w };
  return { open: (!w.from || t >= w.from) && (!w.to || t <= w.to), w, soon: !!(w.from && t < w.from) };
}
const regKey = () => JSON.stringify(regState());
const outReg = r => { const w = S.regw; return !!(w && w.at && r.ts > w.at && !regState(r.ts).open); };
function gateJoin() {
  const st = regState(), f = $('#jf'); if (!f) return;
  if (st.open) { if (st.w && st.w.mode == 'range' && st.w.to) f.insertAdjacentHTML('beforebegin', `<div class="regbar">📝 التسجيل مفتوح حتى ${esc(fmtD(st.w.to))}</div>`); return; }
  const m = (st.w && st.w.msg) || REG_MSG();
  f.outerHTML = `<div class="panel regclosed" id="regc"><div class="rc-i">🌿</div><p>${esc(m).replace(/\n/g, '<br>')}</p>${st.soon ? `<p class="mut">يُفتح التسجيل بإذن الله يوم ${esc(fmtD(st.w.from))}</p>` : ''}${PHONES.length ? phHTML() : ''}</div>`;
}
wrapV('join', o => {
  o(); gateJoin(); const before = regKey();
  if (typeof fetchPub == 'function') Promise.resolve(fetchPub()).then(() => { const a = document.activeElement; if (VIEW == 'join' && regKey() != before && !dlg.open && !(a && a.closest && a.closest('#jf'))) V.join(); }).catch(() => {});
});
wrapV('home', o => {
  o(); const t = main.querySelector('.tile[data-v="join"] span'); if (!t) return; const st = regState();
  if (!st.open) t.textContent = st.soon ? 'التسجيل يُفتح يوم ' + fmtD(st.w.from) : 'التسجيل مغلق حاليًا';
  else if (st.w && st.w.mode == 'range' && st.w.to) t.textContent = 'التسجيل مفتوح حتى ' + fmtD(st.w.to);
});
function regPanel() {
  const w = S.regw || {}, mode = w.mode || 'open', st = regState();
  const p = document.createElement('details'); p.className = 'panel regp'; p.open = V.reqs.ro === true;
  const rd = (v, t) => `<label class="inl"><input type="radio" name="rgm" value="${v}"${mode == v ? ' checked' : ''}> ${t}</label>`;
  p.innerHTML = `<summary><b>🚪 حالة التسجيل:</b> ${st.open ? `<span class="pill ok">مفتوح${mode == 'range' && w.to ? ' حتى ' + esc(fmtD(w.to)) : ''}</span>` : `<span class="pill bad">مغلق${st.soon ? ' · يُفتح ' + esc(fmtD(w.from)) : ''}</span>`} <span class="mut" style="font-size:13px">اضغط للتعديل</span></summary>
  <div class="rgf">${rd('open', 'مفتوح دائمًا')}${rd('range', 'مفتوح من تاريخ إلى تاريخ (يُغلق وحده بعد النهاية)')}
   <div class="tools" style="padding-inline-start:26px"><label class="inl">من <input type="date" id="rg-from" value="${esc(w.from || '')}"></label><label class="inl">إلى <input type="date" id="rg-to" value="${esc(w.to || '')}"></label></div>
   ${rd('closed', 'مغلق')}
   <label>رسالة الإغلاق التي يراها الأولياء<textarea id="rg-msg" rows="4" maxlength="600">${esc(w.msg || REG_MSG())}</textarea></label></div>
  <div class="tools"><button class="btn" data-a="regSave">✔ حفظ</button><button class="btn ghost sm" data-a="regMsgDef">النص الافتراضي للرسالة</button></div>
  <p class="mut" style="font-size:12.5px">تصل الحالة إلى هواتف الأولياء خلال دقائق. من فتح صفحة الحجز قبل الإغلاق قد يرسل طلبًا، فتظهر هذه الطلبات بشارة «خارج فترة التسجيل».</p>`;
  p.addEventListener('toggle', () => { V.reqs.ro = p.open; });
  const h = main.querySelector('.head'); h ? h.after(p) : main.prepend(p);
}

/* ---------- 2) و6) صفحة الطلبات: حذف نهائي، شارة خارج الفترة ---------- */
wrapV('reqs', o => {
  o(); if (!isAdmin()) return; regPanel();
  const tb = main.querySelector('.panel.scroll table'); if (!tb) return;
  tb.querySelectorAll('tr').forEach(tr => {
    const b = tr.querySelector('[data-r]'), r = b && S.reqs[b.dataset.r]; if (!r) return; const td = tr.children;
    td[td.length - 1].insertAdjacentHTML('beforeend', ` <button class="btn danger sm" data-a="reqDel" data-r="${esc(r.rid)}">🗑 حذف نهائي</button>`);
    if (outReg(r) && td[6]) td[6].insertAdjacentHTML('beforeend', ' <span class="pill warn">خارج فترة التسجيل</span>');
  });
});
V.reqs.hid = V.reqs.hid || false;

/* ---------- 1) الطالب الموقوف/المحذوف، وتاريخ السجل، والرقم المكرر ---------- */
const stuEvs = n => EV.filter(e => e.type == 'stu' && e.d && e.d.num == n).sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1));
const devLbl = id => { const d = (S.devs || {})[id] || {}; return d.n || (id ? 'جهاز ' + String(id).slice(-4) : '—'); };
function dupInfo(n) {
  const C = stuEvs(n).map(e => Object.assign({ ts: e.ts, dev: e.dev }, e.d, e._p || {})).filter(x => x.code);
  const names = new Set(C.map(x => ((x.name || '') + ' ' + (x.surname || '')).trim()).filter(Boolean)), devs = new Set(C.map(x => x.dev));
  return { dup: C.length > 1 && (names.size > 1 || devs.size > 1), C, names: [...names] };
}
function evSum(d) {
  const o = [];
  if (d.code) o.push('🆕 تسجيل: ' + ((d.name || '') + ' ' + (d.surname || '')).trim());
  else if (d.name != null || d.surname != null) o.push('✏️ تعديل الاسم: ' + ((d.name || '') + ' ' + (d.surname || '')).trim());
  if (d.purge) o.push('✖ حذف نهائي'); else if (d.del) o.push('🗑 حذف'); else if (d.off === true) o.push('⏸ إيقاف');
  if (d.off === false) o.push('↩ إرجاع/تفعيل');
  if ('g' in d && !d.code) o.push('🔁 الفوج: ' + (d.g ? gName(d.g) : 'دون فوج'));
  if (d.ct) o.push('🪪 البطاقة: ' + (CT[d.ct] || ['?'])[0]);
  if (d.p0 != null) o.push('📖 موضع الحفظ');
  if (d.hd) o.push('🧭 بداية الحفظ: ' + (d.hd == 'a' ? 'من الحزب 1' : 'من الحزب 60'));
  if (d.photo) o.push('📸 صورة');
  if (!o.length) o.push('تعديل بيانات');
  return o.join(' · ');
}
{ const _sh = studentHTML; studentHTML = function (s) {
  let h = hzFix(_sh(s), s); const adm = isAdmin(), di = adm ? dupInfo(s.num) : { dup: false };
  let top = '';
  if (s.off) { const k = s.purge ? 'محذوف نهائيًا' : s.del ? 'محذوف' : 'موقوف';
    top += `<div class="offbar">⛔ هذا الطالب <b>${k}</b>، لذلك لا يظهر في قائمة الطلاب${s.purge ? ' ولا في الأرشيف' : ''}.${adm ? ` <button class="btn sm" data-a="reactS" data-n="${esc(s.num)}">↩ أعِد تفعيل الطالب</button>` : ''}</div>`; }
  if (di.dup) top += `<div class="warnbar">⚠ هذا الرقم سُجّل أكثر من مرة (${esc(di.names.join(' / ') || 'من أجهزة مختلفة')})، غالبًا من جهاز لم يكن متزامنًا. البيانات الظاهرة لآخر تسجيل. <button class="btn ghost sm" data-a="stuHist" data-n="${esc(s.num)}">🩺 التفاصيل</button></div>`;
  if (adm) h = h.replace('<button class="btn danger sm" data-a="delS"', `<button class="btn ghost sm" data-a="stuHist" data-n="${esc(s.num)}">🩺 تاريخ السجل</button><button class="btn danger sm" data-a="delS"`);
  if (top) h = h.replace('data-a="close">إغلاق</button></div>', 'data-a="close">إغلاق</button></div>' + top);
  return h;
}; }
{ const _ph = parentHTML; parentHTML = function (s) { return hzFix(_ph(s), s); }; }

wrapV('students', o => {
  o(); const adm = isAdmin(), tools = main.querySelector('.head .tools'); if (!tools) return;
  const k = V.students.k || '', L = myStudents(), nq = L.filter(s => !isFajrOnly(s)).length, nf = L.filter(s => !isQuranOnly(s)).length;
  tools.insertAdjacentHTML('afterbegin', `<select id="sk" aria-label="حلقات القرآن أو رجال الفجر"><option value="">الكل (${L.length})</option><option value="q"${k == 'q' ? ' selected' : ''}>📖 حلقات القرآن (${nq})</option><option value="f"${k == 'f' ? ' selected' : ''}>🌙 رجال الفجر (${nf})</option></select>`);
  const tb = $('#tb'); if (tb) tb.closest('.panel').insertAdjacentHTML('afterend', '<div id="stuhint"></div>');
  const apply = () => {
    const kk = V.students.k || '', q = ($('#q') || {}).value || ''; let n = 0;
    main.querySelectorAll('#tb tr[data-s]').forEach(tr => { const s = S.stu[tr.dataset.s], hide = !!s && ((kk == 'q' && isFajrOnly(s)) || (kk == 'f' && isQuranOnly(s))); tr.hidden = hide; if (!hide) n++; });
    const e = $('#tb'); if (e) { const x = e.querySelector('.none13'); if (x) x.remove(); if (!n && e.querySelector('tr[data-s]')) e.insertAdjacentHTML('beforeend', '<tr class="none13"><td colspan="7">لا يوجد طلاب في هذا الاختيار</td></tr>'); }
    const hb = $('#stuhint'); if (!hb) return; const qq = q.trim();
    const off = adm && qq ? Object.values(S.stu).filter(s => s.off && (fullName(s) + s.num).includes(qq)).slice(0, 8) : [];
    hb.innerHTML = off.length ? `<div class="panel stuhint"><b>🔎 نتائج بين الموقوفين والمحذوفين</b><div class="scroll"><table>${off.map(s => `<tr class="off"><td class="code">${esc(s.num)}</td><td>${esc(fullName(s))}</td><td>${s.purge ? '<span class="pill bad">محذوف نهائيًا</span>' : s.del ? '<span class="pill bad">محذوف</span>' : '<span class="pill">موقوف</span>'}</td><td><button class="btn ghost sm" data-s="${esc(s.num)}">افتح الملف</button> <button class="btn sm" data-a="reactS" data-n="${esc(s.num)}">↩ أعِد تفعيله</button></td></tr>`).join('')}</table></div></div>` : '';
  };
  apply();
  $('#sk').onchange = e => { V.students.k = e.target.value; apply(); };
  const q = $('#q'); if (q) q.addEventListener('input', apply); const fg = $('#fg'); if (fg) fg.addEventListener('change', apply);
});
V.students.k = '';

/* رقم التسجيل: تنبيه الجهاز غير المتزامن */
{ const _of = openForm; openForm = function (s, req) {
  _of(s, req); const isNew = !(s && S.stu[s.num]), f = $('#sf'); if (!isNew || !f || window.QS_DEMO || !META.gs) return;
  const fresh = navigator.onLine && lastSync && Date.now() - lastSync < 3 * 60000; if (fresh) return;
  const box = f.querySelector('.form'); if (box) box.insertAdjacentHTML('afterbegin', `<div class="warnbar" id="numwarn">⚠ هذا الجهاز لم يتزامن مع جدول ${esc(THE())} منذ مدة${navigator.onLine ? '' : ' (لا إنترنت)'}، فقد يتكرر رقم التسجيل مع جهاز آخر. <button class="btn ghost sm" type="button" data-a="syncNum">🔄 زامِن الآن وحدّث الرقم</button></div>`);
}; }

/* ---------- 3) فصل رجال الفجر عن حلقات القرآن ---------- */
const sepNote = t => { const h = main.querySelector('.head'); if (h && !main.querySelector('.sepnote')) h.insertAdjacentHTML('afterend', `<p class="mut sepnote">${t}</p>`); };
const chipOn = v => (V[v].gs || []).length > 0;
const chipOut = (v, s) => chipOn(v) && !V[v].gs.includes(s.g && S.groups[s.g] ? s.g : '-');
wrapV('attend', o => { if (chipOn('attend')) V.attend.g = '';
  hideWhile(s => isFajrOnly(s) || chipOut('attend', s), o); sepNote('📖 حضور حلقات القرآن · طلاب «رجال الفجر» فقط لا يظهرون هنا (لهم صفحة رجال الفجر)'); chips('attend'); });
wrapV('fajr', o => { if (chipOn('fajr')) V.fajr.g = '';
  hideWhile(s => isQuranOnly(s) || chipOut('fajr', s), o); sepNote('🌙 رجال الفجر · طلاب «حلقات القرآن» فقط لا يظهرون هنا'); chips('fajr'); });
wrapV('recite', o => {
  hideWhile(isFajrOnly, o);
  main.querySelectorAll('.rec').forEach(r => { const b = r.querySelector('[data-s]'), s = b && S.stu[b.dataset.s]; if (!s) return; const m = r.querySelector('.mut'); if (m) m.innerHTML = hzFix(m.innerHTML, s);
    if (V.recite.k != 'r' && !hzStarted(s) && canEdit(s)) { const g = r.querySelector('.gr'); if (g) g.innerHTML = `<button class="btn gold sm" data-a="thEdit" data-n="${esc(s.num)}">🧭 حدّد بداية الحفظ</button>`; } });
});
wrapV('cards', o => { if (chipOn('cards') && isAdmin()) V.cards.g = '*'; hideWhile(s => isAdmin() && chipOut('cards', s), o); chips('cards'); });
{ const _rk = ranking; ranking = function (gs) { return _rk(gs).filter(r => !isQuranOnly(r.s)); }; }
{ const _am = attMark; attMark = async function (num, day) { const s = S.stu[num]; if (s && !s.off && isFajrOnly(s)) return flash(false, esc(fullName(s)), 'بطاقته لرجال الفجر فقط · لا تُسجَّل في حضور الحلقات'); return _am(num, day); }; }
{ const _fm = fajrMark; fajrMark = function (num, man, day) { const s = S.stu[num]; if (s && !s.off && isQuranOnly(s)) return flash(false, esc(fullName(s)), 'بطاقته لحلقات القرآن فقط · غيّر نوع البطاقة من ملفه إن كان من رجال الفجر'); return _fm(num, man, day); }; }

/* السجلات */
{ const E = Object.entries(RT); for (const k of Object.keys(RT)) delete RT[k];
  for (const [k, v] of E) { RT[k] = k == 'list' ? '📖 قائمة طلاب الحلقات' : k == 'att' ? '📋 سجل حضور الحلقات الشهري' : v; if (k == 'hifz') { RT.flist = '🌙 قائمة رجال الفجر'; RT.fatt = '🌙 سجل حضور الفجر الشهري'; } }
  if (!RT.flist) { RT.flist = '🌙 قائمة رجال الفجر'; RT.fatt = '🌙 سجل حضور الفجر الشهري'; } }
function fajrRec(type, g, m) {
  const adm = isAdmin(), gs = myGroups(), label = g ? gName(g) : (adm ? 'كل الأفواج' : 'كل أفواجي');
  const pool = Object.values(S.stu).filter(s => !s.off && !isQuranOnly(s) && (adm || gs.includes(s.g)) && (!g || s.g == g));
  const keys = [...gs.filter(x => pool.some(s => s.g == x)), ...(pool.some(s => !s.g || !S.groups[s.g]) ? ['-'] : [])];
  const inG = k => pool.filter(s => k == '-' ? !s.g || !S.groups[s.g] : s.g == k).sort((a, b) => a.num < b.num ? -1 : 1), hN = k => k == '-' ? 'دون فوج (رجال الفجر فقط)' : gName(k);
  if (type == 'flist') return { t: RT.flist, sub: label, rows: keys.map(k => ({ h: hN(k), head: ['#', 'الرقم', 'الاسم واللقب', 'البطاقة', 'أيام الحضور', 'المتتالية', 'الكؤوس', 'النقاط'], body: inG(k).map((s, i) => { const f = fajrStats(s.num); return [i + 1, s.num, fullName(s), CT[ctOf(s)][0], f.days, f.cur, f.cups, f.pts]; }) })) };
  const last = today(), days = [], [y, mo] = m.split('-').map(Number), n = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  for (let d = 1; d <= n; d++) { const k = m + '-' + String(d).padStart(2, '0'); if (k <= last) days.push(k); }
  return { t: RT.fatt, sub: label + ' · ' + MONTHS[mo - 1] + ' ' + y, land: 1, rows: keys.map(k => ({ h: hN(k), head: ['#', 'الطالب', ...days.map(x => +x.slice(8)), 'الحضور'], raw: 1,
    body: inG(k).map((s, i) => { let P = 0; const c = days.map(x => { if (S.fajr[s.num] && S.fajr[s.num].has(x)) { P++; return '<span class="p">✓</span>'; } return ''; }); return [i + 1, fullName(s), ...c, P]; }) })), note: '✓ حضر صلاة الفجر (بالمسح أو يدويًا)' };
}
{ const _rd = recData; recData = function (type, g, m) {
  if (type == 'flist' || type == 'fatt') return fajrRec(type, g, m);
  const D = ['list', 'att', 'hifz'].includes(type) ? hideWhile(isFajrOnly, () => _rd(type, g, m)) : _rd(type, g, m);
  if (type == 'hifz' && D && D.rows) for (const r of D.rows) for (const b of r.body) { const s = myStudents().find(x => fullName(x) == b[1] && gName(x.g) == r.h); if (s) { b[2] = posX(s).replace(/ /g, ' '); b[6] = s.weak.length ? s.weak.map(i => hzN(s, i)).join('، ') : '—'; } }
  return D;
}; }
wrapV('records', o => {
  o(); if (V.records.t != 'fatt' || $('#rm')) return; const m = V.records.m || today().slice(0, 7), months = [];
  { let [y, mo] = today().slice(0, 7).split('-').map(Number); for (let i = 0; i < 12; i++) { months.push(y + '-' + String(mo).padStart(2, '0')); if (--mo < 1) { mo = 12; y--; } } }
  const b = main.querySelector('[data-a="recPrint"]'); if (!b) return;
  b.insertAdjacentHTML('beforebegin', `<select id="rm">${months.map(x => `<option value="${x}"${x == m ? ' selected' : ''}>${MONTHS[+x.slice(5) - 1]} ${x.slice(0, 4)}</option>`).join('')}</select>`);
  $('#rm').onchange = e => { V.records.m = e.target.value; V.records(); };
});

/* ---------- 7) تحديد عدة أفواج ---------- */
function chips(view) {
  const adm = isAdmin(); if (view == 'cards' && !adm) return; const gs = myGroups(); if (gs.length < 2 || main.querySelector('.gchips')) return;
  const sel = V[view].gs || [], opts = gs.map(g => [g, gName(g)]); if (adm && view != 'attend') opts.push(['-', 'دون فوج']);
  const el = document.createElement('div'); el.className = 'gchips';
  el.innerHTML = `<b>👥 تحديد الأفواج:</b> ${opts.map(([g, n]) => `<label class="${sel.includes(g) ? 'on' : ''}"><input type="checkbox" data-gc="${view}" value="${esc(g)}"${sel.includes(g) ? ' checked' : ''}> ${esc(n)}</label>`).join('')}${sel.length ? ` <span class="pill">${sel.length} محدَّدة</span><button class="btn ghost sm" data-a="gcClr" data-gc="${view}">✖ إلغاء التحديد</button>` : ' <span class="mut" style="font-size:13px">حدّد فوجين أو أكثر لعرضهم معًا</span>'}`;
  const a = main.querySelector('.sepnote') || main.querySelector('.head'); a ? a.after(el) : main.prepend(el);
}
document.addEventListener('change', e => {
  const t = e.target; if (!t || !t.dataset) return;
  if (t.dataset.gc) { const v = t.dataset.gc, a = new Set(V[v].gs || []); t.checked ? a.add(t.value) : a.delete(t.value); V[v].gs = [...a]; V[v](); return; }
  if (['ag', 'fg', 'cg'].includes(t.id) && V[VIEW] && V[VIEW].gs && V[VIEW].gs.length) V[VIEW].gs = []; // اختيار فوج واحد من القائمة يلغي التحديد المتعدد
}, true);

/* ---------- 9) مخطط الحفظ: بداية الحفظ يختارها الطاقم ---------- */
const hzA = s => !!s && s.hd == 'a';
const hzN = (s, i) => hzA(s) ? i + 1 : 60 - i;
const hzStarted = s => !!s && !!(s.hd || s.p > 0 || s.p0 != null || (S.rec[s.num] || []).length);
const posX = s => !hzStarted(s) ? 'لم تُحدَّد بداية الحفظ بعد' : s.p >= 480 ? 'خاتم' : 'الحزب ' + hzN(s, Math.floor(s.p / 8)) + ' · الثُّمن ' + (s.p % 8 + 1);
const posOfX = (s, p) => p >= 480 ? 'خاتم القرآن' : 'الحزب ' + hzN(s, Math.floor(p / 8)) + ' · الثُّمن ' + (p % 8 + 1) + (p % 8 ? ' (أتمّ ' + p % 8 + ' أثمان)' : ' (بداية الحزب)');
const dirTxt = s => hzA(s) ? '⬆ من الحزب 1 صعودًا' : '⬇ من الحزب 60 نزولًا';
function hzFix(h, s) {
  if (!s || typeof h != 'string') return h;
  const ps = pos(s); if (ps) h = h.split(ps).join(posX(s));
  if (hzA(s)) h = h.replace(/الحزب (\d+)/g, (m, n) => 'الحزب ' + (61 - +n));
  return h;
}
boardHTML = function (s, ed) {
  const st0 = hzStarted(s), p = s.p || 0, full = Math.floor(p / 8); let h = '';
  for (let i = 0; i < 60; i++) {
    const st = i < full ? (s.weak.includes(i) ? 'weak' : 'done') : st0 && i == full && p < 480 ? 'cur' : '', n = hzN(s, i);
    let dots = ''; for (let j = 0; j < 8; j++) { const k = i * 8 + j; dots += `<i class="${k < p ? 'd' : k == p && st == 'cur' ? 'c' : ''}"></i>`; }
    const tag = ed ? 'button' : 'div';
    h += `<${tag} class="hz2 ${st}"${ed ? ` type="button" data-a="thEdit" data-n="${esc(s.num)}"${st0 ? ` data-i="${i}"` : ''} title="حزب ${n}"` : ''}><b>${n}</b><span class="dots">${dots}</span></${tag}>`;
  }
  return `<div class="hzbar"><span class="pospill">📍 ${esc(posX(s))}</span>${st0 ? `<span class="mut hzdir">${dirTxt(s)}</span>` : ''}${ed ? `<button class="btn ${st0 ? '' : 'gold '}sm" type="button" data-a="thEdit" data-n="${esc(s.num)}">${st0 ? '✏️ تحديد الموضع' : '🧭 حدّد بداية الحفظ'}</button>` : ''}</div><div class="hzb">${h}</div>
  <div class="lg"><span><i style="background:#E3F4EA;border-color:#22865A"></i>محفوظ</span><span><i style="background:#FDF0DC;border-color:#D9822B"></i>يحتاج مراجعة</span><span><i style="background:#FFF7DD;border-color:#C9962A"></i>الحزب الحالي</span><span><i style="border-color:var(--line)"></i>لم يُحفظ</span><span>· كل نقطة ثُمن (8 أثمان في الحزب)</span></div>`;
};
thEditor = function () {
  const s = S.stu[TE.num]; if (!s) return; let d = $('#dlgE'); if (!d) { d = document.createElement('dialog'); d.id = 'dlgE'; document.body.append(d); d.addEventListener('close', () => { TE = null; }); d.oncancel = e => { e.preventDefault(); TE && TE.step == 't' ? (TE.step = 'h', thEditor()) : d.close(); }; }
  const st0 = hzStarted(s); if (!st0 && TE.step != 'dir') TE.step = 'dir';
  const p = s.p || 0, full = Math.floor(p / 8), canUndo = s.pprev != null && s.pprev !== p;
  const top = `<div class="head"><div><h2>📖 موضع الحفظ · ${esc(fullName(s))}</h2><p>الموضع الآن: <span class="pospill">${esc(posX(s))}</span>${st0 ? ` <span class="mut hzdir">${dirTxt(s)}</span>` : ''}</p></div><button class="btn ghost sm" data-e="x">✖ إغلاق</button></div>
  ${TE.msg ? `<div class="okbar">✔ ${esc(TE.msg)}</div>` : ''}
  ${st0 && TE.step != 'dir' ? `<div class="tools"><button class="btn ghost sm" data-e="m1"${p <= 0 ? ' disabled' : ''}>− ثُمن واحد</button><button class="btn ghost sm" data-e="p1"${p >= 480 ? ' disabled' : ''}>＋ ثُمن واحد</button><button class="btn ghost sm" data-e="undo"${canUndo ? '' : ' disabled'} title="يرجع الموضع إلى ما كان قبل آخر تعديل">↶ تراجع عن آخر تعديل${canUndo ? ' (' + esc(posOfX(s, s.pprev)) + ')' : ''}</button><button class="btn ghost sm" data-e="chdir">🧭 تغيير بداية الحفظ</button></div>` : ''}`;
  let body;
  if (TE.step == 'dir') {
    body = `<div class="steph"><em>1</em>من أين يبدأ ${esc(s.name || 'الطالب')} الحفظ؟</div><p class="mut">يختار المعلم حسب طريقة الحلقة. يمكن تغيير الاختيار لاحقًا.</p>
    <div class="stbox"><button class="btn${s.hd == 'd' ? '' : ' ghost'}" data-e="dir" data-v="d">⬇ <b>من الحزب 60</b> (سورة الناس وقصار السور) نزولًا: 60 ← 59 ← 58 …</button><button class="btn${s.hd == 'a' ? '' : ' ghost'}" data-e="dir" data-v="a">⬆ <b>من الحزب 1</b> (الفاتحة والبقرة) صعودًا: 1 ← 2 ← 3 …</button></div>
    ${st0 ? '<div class="tools" style="margin-top:8px"><button class="btn ghost" data-e="back">↩ رجوع</button></div>' : ''}`;
  } else if (TE.step == 'h') {
    let g = ''; for (let i = 0; i < 60; i++) { const st = i < full ? (s.weak.includes(i) ? 'weak' : 'done') : i == full && p < 480 ? 'cur' : ''; let dots = ''; for (let j = 0; j < 8; j++) { const k = i * 8 + j; dots += `<i class="${k < p ? 'd' : k == p && st == 'cur' ? 'c' : ''}"></i>`; } g += `<button class="hz2 ${st}" data-e="h" data-i="${i}"><b>${hzN(s, i)}</b><span class="dots">${dots}</span></button>`; }
    body = `<div class="steph"><em>2</em>اختر الحزب الذي وصل إليه${p == 0 ? ' (إن كان مبتدئًا فاتركه: يبدأ من الحزب ' + hzN(s, 0) + ')' : ''}</div><div class="hzb">${g}</div>`;
  } else {
    const i = TE.i, sel = TE.sel; let t = '';
    for (let j = 1; j <= 8; j++) { const k = i * 8 + j; t += `<button class="th ${k <= p ? 'd' : k == p + 1 ? 'c' : ''}${sel === j ? ' sel' : ''}" data-e="t" data-j="${j}"><b>الثُّمن ${j}</b><small>${k <= p ? '✔ محفوظ' : k == p + 1 ? '◀ الحالي' : ''}</small></button>`; }
    const np = sel === null ? null : i * 8 + sel;
    body = `<div class="steph"><em>3</em>الحزب ${hzN(s, i)}: اختر آخر ثُمن أتمّ حفظه</div><div class="ths">${t}</div>
    <div class="tools" style="margin-top:8px"><button class="btn ghost sm${sel === 0 ? ' sel' : ''}" data-e="t" data-j="0" style="${sel === 0 ? 'outline:3px solid var(--blue)' : ''}">لم يبدأ هذا الحزب بعد</button><button class="btn ghost sm" data-e="t" data-j="8">أتمّ الحزب كله</button></div>
    ${np === null ? '' : `<div class="preview">الموضع الجديد: <b>${esc(posOfX(s, np))}</b></div>`}
    <div class="tools"><button class="btn" data-e="save"${np === null || np === p ? ' disabled' : ''}>✔ احفظ</button><button class="btn ghost" data-e="back">↩ رجوع إلى الأحزاب</button></div>`;
  }
  d.innerHTML = `<div class="dl">${top}${body}</div>`;
  d.onclick = async e => { e.stopPropagation(); const b = e.target.closest('[data-e]'); if (!b || b.disabled) return; const k = b.dataset.e; TE.msg = '';
    if (k == 'x') return d.close();
    if (k == 'chdir') { TE.step = 'dir'; return thEditor(); }
    if (k == 'dir') { const v = b.dataset.v; if (s.hd == v && hzStarted(s)) { TE.step = 'h'; return thEditor(); }
      if (s.p > 0 && (s.hd || 'd') != v) { const a = await ask2(`<h2>🧭 تغيير بداية الحفظ</h2><p>محفوظ ${esc(fullName(s))} الحالي (${Math.floor(s.p / 8)} حزبًا${s.p % 8 ? ' و' + s.p % 8 + ' أثمان' : ''}) يُحسب ${v == 'a' ? 'من الحزب 1 صعودًا' : 'من الحزب 60 نزولًا'}.</p><p class="mut">لا يُحذف شيء من سجل التسميع؛ يتغيّر ترقيم الأحزاب فقط.</p>`, [['ok', 'تأكيد'], ['', 'إلغاء', 'ghost']]); if (a.k != 'ok') return; }
      await emit('stu', { num: s.num, hd: v }); if (!TE) return; TE.step = 'h'; TE.msg = 'بداية الحفظ: ' + (v == 'a' ? 'من الحزب 1 صعودًا' : 'من الحزب 60 نزولًا'); reopen(s.num); if (VIEW == 'recite') V.recite(); return thEditor(); }
    if (k == 'h') { TE.step = 't'; TE.i = +b.dataset.i; TE.sel = null; return thEditor(); }
    if (k == 't') { TE.sel = +b.dataset.j; return thEditor(); }
    if (k == 'back') { TE.step = 'h'; TE.sel = null; return thEditor(); }
    if (k == 'save') return setP(TE.i * 8 + TE.sel, 'حُفظ الموضع');
    if (k == 'p1') return setP(Math.min(480, p + 1), 'أُضيف ثُمن');
    if (k == 'm1') return setP(Math.max(0, p - 1), 'أُنقص ثُمن');
    if (k == 'undo') return setP(s.pprev, 'تمّ التراجع');
  };
  if (!d.open) d.showModal();
};
setP = async function (np, msg) {
  const s = S.stu[TE.num]; if (!s || np == null || np === s.p) return; await emit('stu', { num: s.num, p0: np, p0ts: Date.now(), pprev: s.p });
  if (!TE) return; TE.step = 'h'; TE.sel = null; TE.msg = msg + ': ' + posOfX(S.stu[s.num], np); reopen(s.num); if (VIEW == 'recite') V.recite(); thEditor();
};
// النصوص القصيرة (التأكيد والإشعار) لطالب يحفظ صعودًا
let HZS = null;
{ const _a2 = ask2; ask2 = function (html, btns) { return _a2(HZS ? hzFix(html, HZS) : html, btns); }; }
{ const _t = toast; toast = function (t) { return _t(HZS ? hzFix(t, HZS) : t); }; }
for (const k of ['recDel', 'recClear']) { const f = A5[k]; if (f) A5[k] = async function (el) { HZS = S.stu[el.dataset.n] || null; try { return await f.call(this, el); } finally { HZS = null; } }; }

/* ---------- الأفعال ---------- */
Object.assign(A5, {
  async rec(el) { const s = S.stu[el.dataset.n], gr = +el.dataset.g, rv = el.dataset.i !== undefined; if (!s) return;
    await emit('rec', rv ? { num: s.num, k: 'r', gr, i: +el.dataset.i } : { num: s.num, k: 'n', gr, i: Math.floor(s.p / 8), th: s.p % 8 + 1 });
    toast(fullName(s) + ': ' + GRADES[gr] + (rv ? '' : gr < 3 ? ' · ' + posX(S.stu[s.num]).replace(/ /g, ' ') : '')); V.recite(); },
  async reactS(el) {
    const s = S.stu[el.dataset.n]; if (!s || !isAdmin()) return;
    const a = await ask2(`<h2>↩ إعادة تفعيل ${esc(fullName(s))}</h2><p>يرجع إلى قائمة الطلاب والحضور والبطاقات، بكل بياناته وسجلاته.</p><p class="mut">رقمه: <span class="code">${esc(s.num)}</span> · فوجه: ${esc(gName(s.g))}</p>`, [['ok', '✔ أعِد تفعيله'], ['', 'إلغاء', 'ghost']]);
    if (a.k != 'ok') return; await emit('stu', { num: s.num, off: false, del: 0, purge: 0 }); reopen(s.num); toast('عاد ' + fullName(s) + ' إلى قائمة الطلاب'); if (VIEW && V[VIEW]) V[VIEW]();
  },
  async stuHist(el) {
    const n = el.dataset.n, L = stuEvs(n), di = dupInfo(n);
    await ask2(`<h2>🩺 تاريخ السجل · <span class="code">${esc(n)}</span></h2>${di.dup ? `<p class="bad">⚠ هذا الرقم سُجّل ${di.C.length} مرات (${esc(di.names.join(' / '))}). الحضور والتسميع لكل من حمل الرقم محفوظة معًا؛ يمكن مسح سجل التجربة من ملف الطالب.</p>` : ''}
    <div class="scroll" style="max-height:60vh"><table class="sthist"><tr><th>التاريخ</th><th>الجهاز</th><th>بواسطة</th><th>العملية</th></tr>${L.map(e => `<tr><td class="nowrap">${esc(fmtD(dstr(new Date(e.ts))))} ${esc(hm(new Date(e.ts)))}</td><td>${esc(devLbl(e.dev))}</td><td>${esc((S.users[e.by] || {}).name || '—')}</td><td>${esc(evSum(Object.assign({}, e.d, e._p || {})))}</td></tr>`).join('') || '<tr><td colspan="4">لا سجلات</td></tr>'}</table></div>`, [['', 'إغلاق', 'ghost']]);
  },
  async syncNum() { if (!navigator.onLine) return toast('لا إنترنت الآن'); toast('جارٍ المزامنة…'); await sync(); const i = $('#f-num'); if (i) i.value = nextNum();
    const w = $('#numwarn'); if (Date.now() - lastSync < 60000) { if (w) w.remove(); toast('تمت المزامنة · الرقم: ' + (i ? i.value : '')); } else toast('تعذّرت المزامنة. تحقق من الإنترنت'); },
  async okReq(el) {
    if (!Object.keys(S.groups).length) return toast('أنشئ فوجًا أولًا'); if (META.gs && navigator.onLine) await sync();
    const r = S.reqs[el.dataset.r]; if (!r) return; let warn = '', g = '?', ct = 'q';
    for (;;) {
      const a = await ask2(`<h2>👥 فوج ${esc(r.name + ' ' + (r.surname || ''))}</h2><p class="mut">اختر فوج الطالب ونوع بطاقته قبل إكمال التسجيل.</p>${warn}
      <label class="form"><span class="mut">الفوج</span><select name="g"><option value="?"${g == '?' ? ' selected' : ''}>— اختر الفوج —</option>${Object.keys(S.groups).map(x => `<option value="${x}"${x == g ? ' selected' : ''}>${esc(S.groups[x].n)}${(S.users[S.groups[x].t] || {}).name ? ' · ' + esc(S.users[S.groups[x].t].name) : ''} (${Object.values(S.stu).filter(s => !s.off && s.g == x).length})</option>`).join('')}<option value=""${g === '' ? ' selected' : ''}>— دون فوج (رجال الفجر فقط) —</option></select></label>
      <label class="form"><span class="mut">نوع البطاقة</span><select name="ct">${Object.entries(CT).map(([k, v]) => `<option value="${k}"${k == ct ? ' selected' : ''}>${v[1]} ${k == 'qf' ? 'الاثنين معًا' : v[0]}</option>`).join('')}</select></label>`, [['ok', 'متابعة ←'], ['', 'إلغاء', 'ghost']]);
      if (a.k != 'ok') return; g = a.v.g; ct = a.v.ct || 'q';
      if (g == '?' || g == null) { warn = '<p class="bad">⚠ اختر فوج الطالب أولًا.</p>'; g = '?'; continue; }
      if (!g && ct != 'f') { warn = '<p class="bad">⚠ الطالب دون فوج يكون من «رجال الفجر» فقط. اختر فوجًا أو بطاقة رجال الفجر.</p>'; continue; }
      if (g && ct == 'f') { warn = '<p class="bad">⚠ بطاقة «رجال الفجر» فقط لا تحتاج فوجًا. اختر «دون فوج» أو بطاقة فيها حلقات القرآن.</p>'; continue; }
      break;
    }
    openForm(null, Object.assign({}, r, { g })); const fg = $('#f-g'), fc = $('#f-ct'); if (fg) fg.value = g; if (fc) fc.value = ct;
  },
  gcClr(el) { const v = el.dataset.gc; V[v].gs = []; V[v](); },
  async reqDel(el) {
    const r = S.reqs[el.dataset.r]; if (!r || !isAdmin()) return;
    const a = await ask2(`<h2>🗑 حذف نهائي لطلب ${esc(r.name + ' ' + (r.surname || ''))}</h2><p>يختفي الطلب من القائمة ومن «الطلبات المخفية».</p>${r.st == 'ok' ? '<p class="mut">الطالب الذي سُجّل من هذا الطلب لا يُحذف، ويبقى في قائمة الطلاب.</p>' : ''}<p class="mut">مناسب لطلبات التجربة.</p>`, [['ok', 'احذف نهائيًا', 'danger'], ['', 'إلغاء', 'ghost']]);
    if (a.k != 'ok') return; await emit('reqdel', { rid: r.rid }); toast('حُذف الطلب نهائيًا'); V.reqs();
  },
  regMsgDef() { const t = $('#rg-msg'); if (t) t.value = REG_MSG(); },
  async regSave() {
    if (!isAdmin()) return; const m = (main.querySelector('input[name="rgm"]:checked') || {}).value || 'open', from = $('#rg-from').value, to = $('#rg-to').value, msg = $('#rg-msg').value.trim();
    if (m == 'range') { if (!from && !to) return toast('حدّد تاريخ البداية أو النهاية'); if (from && to && from > to) return toast('تاريخ البداية بعد تاريخ النهاية'); }
    await emit('prog', { pid: REGP, kind: 'reg', on: false, mode: m, from: m == 'range' ? from : '', to: m == 'range' ? to : '', msg: msg == REG_MSG() ? '' : msg, at: Date.now() });
    const st = regState(); toast(st.open ? 'التسجيل مفتوح' + (m == 'range' && to ? ' حتى ' + fmtD(to) : '') : 'التسجيل مغلق' + (st.soon ? ' · يُفتح ' + fmtD(from) : '')); V.reqs();
  }
});

/* ---------- الإصدار 2.3 ---------- */
{ const _s = V.settings; V.settings = function () {
  _s(); const dp = $('#devp'); if (!dp) return; const v = dp.querySelector('h3 b'); if (v) v.textContent = APPV5; const h3 = dp.querySelector('h3'); if (h3) h3.innerHTML = h3.innerHTML.replace(/\(\d+ [^)]*2026\)/, '(' + fmtD(APPD5) + ')');
  dp.querySelectorAll('.devt .pill').forEach(x => { const t = x.textContent.replace(' · يحتاج تحديثًا', '').trim(); if (!/^\d/.test(t)) return; if (t == APPV5) { x.className = 'pill ok'; x.textContent = t; } else { x.className = 'pill warn'; x.textContent = t + ' · يحتاج تحديثًا'; } });
}; }
credit = function () { document.querySelectorAll('.foot .credit').forEach(c => { c.innerHTML = `تطوير donialabstech · <span class="vlink" data-v="changes">الإصدار ${APPV5}</span>`; }); };
{ const _c = V.changes; V.changes = function () { _c(); const p = main.querySelector('.head p'); if (p) p.textContent = `الإصدار الحالي ${APPV5} · ${fmtD(APPD5)}`; }; }
whatsNew = function () {
  if (window.QS_DEMO || !META.me || !ME() || VIEW == 'scr' || VIEW == 'tv' || dlg.open) return; let seen = ''; try { seen = localStorage.getItem('seenv') || ''; } catch (e) {}
  if (seen == APPV5) return; try { localStorage.setItem('seenv', APPV5); } catch (e) {}
  const c = CHANGES[0]; dlg.innerHTML = `<div class="dl"><h2>🆕 تحدّثت المنصة إلى الإصدار ${APPV5}</h2><ul style="margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:6px">${c[2].map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="tools"><button class="btn" data-a="close">حسنًا</button><button class="btn ghost" data-v="changes">سجل التحديثات</button></div></div>`; dlg.showModal();
};
regDev = function () {
  if (window.QS_DEMO || !S || !META.me || !ME()) return; const c = S.devs[META.dev] || {};
  if (c.ver != APPV5 || c.u != META.me || c.ua != uaShort() || !!c.gs != !!META.gs) emit('dev', { id: META.dev, ver: APPV5, u: META.me, ua: uaShort(), gs: META.gs ? 1 : 0 });
};
{ const add = (t, x) => { const g = GUIDE.find(y => y[1] == t); if (g) g[2].push(x); };
  add('رجال الفجر', 'الفصل بين الجهتين: صفحة «رجال الفجر» تعرض أصحاب بطاقة رجال الفجر و«الاثنين معًا» فقط، وصفحة «الحضور» تعرض أصحاب حلقات القرآن و«الاثنين معًا» فقط. يتغيّر نوع البطاقة من ملف الطالب أو من عمود «البطاقة» في قائمة الطلاب.'); }
