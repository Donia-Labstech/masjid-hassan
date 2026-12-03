'use strict';
/* ============================================================
   a14 · ضمن الإصدار 2.3 (3 ديسمبر 2026)
   1) صفحتا «سياسة الخصوصية» و«شروط الاستخدام» (عامتان، روابطهما أسفل كل صفحة عامة).
   2) بطاقة «📲 ثبّت التطبيق» (المنصة PWA أصلًا): أندرويد والحاسوب بلمسة، وخطوات iPhone.
   3) الاستيراد من Excel بنموذج يُنزَّل من المنصة، مع معاينة قبل الحفظ، دون تغيير أي طالب موجود.
   4) دليل الاسترجاع من النسخة الاحتياطية، وحذف فقرة الجولة التجريبية من الدليل حين تكون مخفية.
   ============================================================ */
if (typeof CHANGES != 'undefined' && CHANGES[0] && CHANGES[0][0] == '2.3') CHANGES[0][2].push(
  'صفحتا «سياسة الخصوصية» و«شروط الاستخدام» أسفل كل صفحة عامة.',
  'بطاقة «📲 ثبّت التطبيق على هاتفك» للأولياء والطاقم، مع خطوات iPhone.',
  'الاستيراد من Excel في صفحة «الطلاب» للمدير: نزّل النموذج، املأه، ثم استورده بعد المعاينة.');

document.head.insertAdjacentHTML('beforeend', `<style>
.legal h3{margin:18px 0 6px}.legal p,.legal li{line-height:1.95}.legal ul{padding-inline-start:22px;margin:4px 0}
.legal .waqfline{border:1px solid var(--gold);background:color-mix(in srgb,var(--gold) 10%,var(--paper));border-radius:12px;padding:12px 14px;font-weight:600}
.foot .lg14{display:block;margin-top:4px;font-size:12px}.foot .lg14 span{cursor:pointer;text-decoration:underline dotted}
.inst14{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.inst14 .ic{font-size:34px}.inst14 ol{margin:6px 0 0;padding-inline-start:20px;font-size:14px}
.imp14 table td,.imp14 table th{font-size:13px;white-space:nowrap}.imp14 tr.bad td{background:color-mix(in srgb,var(--red) 9%,transparent)}.imp14 tr.dup td{color:var(--muted)}
</style>`);

/* ---------- 1) سياسة الخصوصية وشروط الاستخدام ---------- */
const LEGAL_D = '2026-12-03';
const waqfLine = () => `<p class="waqfline">🤲 طُوّرت هذه المنصة وقفًا لله تعالى، مجانًا اليوم وغدًا وإلى الأبد، دون أي مقابل أو اشتراك أو إعلانات.</p>`;
const ownLine = () => `<p>تنتهي مهمة الجهة المطوّرة بتسليم النظام البرمجي فقط: <b>لا تحتفظ بأي بيانات، ولا تطّلع عليها، ولا تديرها</b>. البيانات كلها ملك ${esc(MOSQUE())} ومسؤوليته، وتُحفظ في حسابه الخاص.</p>`;
const askLine = () => (typeof PHONES != 'undefined' && PHONES.length) ? phHTML() : (CFG.supervisor ? `<p>للاستفسار: ${esc(CFG.supervisor.name || '')} <span dir="ltr">${esc(CFG.supervisor.phone || '')}</span></p>` : '');
V.privacy = function () {
  main.innerHTML = back() + head('🔐 سياسة الخصوصية', esc(MOSQUE()) + ' · آخر تحديث ' + fmtD(LEGAL_D)) + `<div class="panel legal">
  ${waqfLine()}
  <h3>1. لمن البيانات؟</h3>${ownLine()}
  <h3>2. ما البيانات التي تُجمع؟</h3><ul>
   <li>بيانات التسجيل التي يكتبها الولي أو الطاقم: الاسم واللقب، تاريخ الميلاد، اسم الأب، اسم الولي، الهاتف، والبريد والملاحظة إن كُتبا.</li>
   <li>بيانات المتابعة: الحضور والغياب، صلاة الفجر، الحفظ والتسميع، أوسمة الخُلق، الشهادات والامتحانات.</li>
   <li>صورة الطالب لبطاقته إن أضافها ${esc(THE())}.</li></ul>
  <h3>3. لماذا تُستعمل؟</h3><p>لتنظيم الحلقات ومتابعة الأبناء والتواصل مع أوليائهم فقط. لا تُباع، ولا تُعطى لأي جهة، ولا تُستعمل للإعلانات.</p>
  <h3>4. كيف تُحمى؟</h3><ul>
   <li>البيانات الحساسة (الهاتف، تاريخ الميلاد، اسم الأب، الولي، البريد، رمز الولي، الصورة) تُشفَّر بمعيار AES-256 قبل حفظها أو إرسالها.</li>
   <li>لا يدخل إلى الإدارة إلا طاقم ${esc(THE())} بكلمات سر، وكل جهاز يُربط بإذن المدير.</li>
   <li>الولي يرى بيانات ابنه وحده، برقم التسجيل ورمز الولي الخاص به.</li>
   <li>لا تُعرض صور الطلاب على شاشة العرض إلا إذا فعّلت إدارة ${esc(THE())} ذلك.</li></ul>
  <h3>5. حقوق الولي</h3><p>للولي أن يطّلع على بيانات ابنه من «بوابة الأولياء»، وأن يطلب تصحيحها أو حذفها من إدارة ${esc(THE())}.</p>
  <h3>6. مدة الحفظ</h3><p>تقرّرها إدارة ${esc(THE())}، ولها أن تحذف بيانات أي طالب. النسخ الاحتياطية تُقفل بكلمة سر تختارها الإدارة.</p>
  <h3>7. للاستفسار</h3>${askLine()}
  <p class="mut" style="margin-top:14px">انظر أيضًا: <span class="vlink" data-v="terms">شروط الاستخدام</span></p></div>` + (META.me ? '' : footer());
};
V.terms = function () {
  main.innerHTML = back() + head('📜 شروط الاستخدام', esc(MOSQUE()) + ' · آخر تحديث ' + fmtD(LEGAL_D)) + `<div class="panel legal">
  ${waqfLine()}
  <h3>1. التسليم والمسؤولية</h3>${ownLine()}<p>تُسلَّم المنصة كما هي. إدارة ${esc(THE())} مسؤولة عن استعمالها، وعن حسابات طاقمها وكلمات سرّهم، وعن تنزيل النسخ الاحتياطية بانتظام.</p>
  <h3>2. الطاقم</h3><ul><li>لكل عضو كلمة سر شخصية لا يعطيها لغيره.</li><li>تُستعمل بيانات الطلاب لأغراض الحلقات وحدها، ولا تُنشر ولا تُنقل خارجها.</li><li>عند ترك أحد الطاقم مهمته يُوقف حسابه وتُراجع الأجهزة المربوطة.</li></ul>
  <h3>3. الأولياء</h3><ul><li>يكتب الولي بيانات صحيحة في استمارة التسجيل.</li><li>بإرسال الاستمارة يوافق على استعمال بيانات ابنه لتنظيم الحلقات ومتابعته، كما في سياسة الخصوصية.</li><li>رمز الولي خاص به، لا يعطيه لغيره.</li></ul>
  <h3>4. الاستضافة</h3><p>يختار ${esc(THE())} ما يناسبه:</p><ul>
   <li><b>البقاء على Google Sheet</b> في حسابه الخاص، مجانًا، كما هو الآن.</li>
   <li><b>اعتماد دومين خاص</b> باسم ${esc(THE())}.</li>
   <li><b>تحويل جهاز ${esc(THE())} إلى خادم محلي</b> يعمل داخل ${esc(THE())}.</li></ul>
  <p>ويمكن المساعدة في ذلك وقفًا عند الطلب. تبقى البيانات في كل الحالات ملك ${esc(THE())} وفي حسابه أو جهازه.</p>
  <h3>5. لمساجد ومدارس قرآنية أخرى</h3><p>يمكن لأي مسجد أو مدرسة قرآنية اعتماد هذه المنصة وقفًا بالشروط نفسها.</p>
  <h3>6. تعديل الشروط</h3><p>قد تُحدَّث هذه الصفحة، ويظهر تاريخ آخر تحديث في أعلاها.</p>
  <h3>7. للاستفسار</h3>${askLine()}
  <p class="mut" style="margin-top:14px">انظر أيضًا: <span class="vlink" data-v="privacy">سياسة الخصوصية</span></p></div>` + (META.me ? '' : footer());
};
if (typeof PUBV != 'undefined') PUBV.push('privacy', 'terms');
// للطاقم: تُفتح من الإعدادات ودليل الاستخدام
{ for (const r of Object.keys(NAV)) { const N = NAV[r]; if (Array.isArray(N) && !N.some(n => n[0] == 'privacy')) N.push(['privacy', '🔐', 'الخصوصية', '#5B6B7A'], ['terms', '📜', 'شروط الاستخدام', '#5B6B7A']); } }

/* ---------- 2) ثبّت التطبيق ---------- */
const isStandalone = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1);
function instCard() {
  if (isStandalone() || window.QS_DEMO) return '';
  return `<div class="panel" id="inst14"><div class="inst14"><span class="ic">📲</span><div style="flex:1;min-width:220px"><b>ثبّت تطبيق ${esc(MOSQUE())} على هاتفك</b><div class="mut" style="font-size:14px">يظهر على الشاشة كأي تطبيق، ويفتح بسرعة حتى مع إنترنت ضعيف.</div></div><button class="btn gold" data-a="inst14">📲 ثبّت التطبيق</button></div></div>`;
}
function instDecor() {
  if ($('#inst14') || !['home', 'parent', 'guide'].includes(VIEW)) return; const c = instCard(); if (!c) return;
  const a = $('#phP') || main.querySelector('.waqf'); a ? a.insertAdjacentHTML(a.id == 'phP' ? 'afterend' : 'beforebegin', c) : main.insertAdjacentHTML('beforeend', c);
}
/* روابط الخصوصية والشروط أسفل الصفحات العامة */
function legalDecor() {
  main.querySelectorAll('.foot').forEach(f => { if (f.querySelector('.lg14')) return; const c = f.querySelector('.credit'), sp = document.createElement('span'); sp.className = 'lg14';
    sp.innerHTML = '<span data-v="privacy">سياسة الخصوصية</span> · <span data-v="terms">شروط الاستخدام</span>'; c ? c.before(sp) : f.append(sp); });
  const jf = $('#jf'); if (jf && !$('#jf14')) jf.insertAdjacentHTML('afterend', `<p class="mut" id="jf14" style="font-size:13px;margin:-4px 4px 10px">بإرسال الطلب توافقون على <span class="vlink" data-v="privacy">سياسة الخصوصية</span> و<span class="vlink" data-v="terms">شروط الاستخدام</span>.</p>`);
}
new MutationObserver(() => { try { legalDecor(); instDecor(); } catch (e) {} }).observe(main, { childList: true });

/* ---------- 3) الاستيراد من Excel ---------- */
const XL_COLS = ['الاسم', 'اللقب', 'تاريخ الميلاد', 'الأب', 'الولي', 'الهاتف', 'الفوج', 'نوع البطاقة', 'الأحزاب المحفوظة'];
const XL_URL = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
let XLP = null;
const loadXL = () => XLP || (XLP = new Promise((ok, no) => { if (window.XLSX) return ok(window.XLSX); const s = document.createElement('script'); s.src = XL_URL; s.onload = () => window.XLSX ? ok(window.XLSX) : no(); s.onerror = () => { XLP = null; no(); }; document.head.append(s); }));
const nrm = x => String(x == null ? '' : x).replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
const toDigits = x => String(x == null ? '' : x).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
function xlDate(v) {
  if (v == null || v === '') return ''; if (v instanceof Date && !isNaN(v)) return dstr(new Date(v.getTime() + 12 * 3600e3));
  if (typeof v == 'number' && v > 3000 && v < 80000) return dstr(new Date(Date.UTC(1899, 11, 30) + v * 864e5 + 12 * 3600e3));
  const s = toDigits(v).trim(); let m;
  if ((m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/))) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  if ((m = s.match(/^(\d{4})$/))) return m[1];
  return null;
}
function xlCT(v, hasG) {
  const s = nrm(v); if (!s) return hasG ? 'q' : 'f';
  if (/(الاثنين|كلاهما|معا|الكل|qf)/.test(s)) return 'qf'; if (/(فجر|^f$)/.test(s)) return 'f'; if (/(حلق|قران|^q$)/.test(s)) return 'q'; return null;
}
function xlParse(rows) {
  const hd = (rows[0] || []).map(nrm), idx = XL_COLS.map(c => hd.indexOf(nrm(c)));
  if (idx[0] < 0 || idx[1] < 0) return { err: 'لم أجد عمودَي «الاسم» و«اللقب» في السطر الأول. استعملوا نموذج المنصة.' };
  const G = {}; for (const [gid, g] of Object.entries(S.groups)) G[nrm(g.n)] = gid;
  const have = new Set(Object.values(S.stu).filter(s => !s.purge).map(s => nrm(fullName(s)) + '|' + (s.birth || ''))), seen = new Set(), out = [];
  rows.slice(1).forEach((r, k) => {
    const c = i => idx[i] < 0 ? '' : r[idx[i]]; const t = i => String(c(i) == null ? '' : c(i)).trim();
    if (!r.some(x => String(x == null ? '' : x).trim())) return;
    const o = { line: k + 2, name: t(0), surname: t(1), birth: xlDate(c(2)), father: t(3), guardian: t(4), phone: toDigits(t(5)).replace(/[^\d+]/g, ''), gn: t(6), errs: [] };
    if (!o.name || !o.surname) o.errs.push('الاسم واللقب مطلوبان');
    if (o.birth === null) { o.errs.push('تاريخ الميلاد غير مفهوم'); o.birth = ''; }
    o.g = o.gn ? G[nrm(o.gn)] : ''; if (o.gn && !o.g) o.errs.push('الفوج «' + o.gn + '» غير موجود في المنصة');
    o.ct = xlCT(c(7), !!o.gn); if (!o.ct) o.errs.push('نوع البطاقة غير مفهوم');
    else if (!o.gn && o.ct != 'f') o.errs.push('دون فوج: البطاقة تكون «رجال الفجر» فقط');
    const h = t(8) === '' ? 0 : +toDigits(t(8)); o.hz0 = isFinite(h) ? Math.max(0, Math.min(60, Math.floor(h))) : 0; if (!isFinite(h)) o.errs.push('الأحزاب المحفوظة رقم من 0 إلى 60');
    const key = nrm(o.name + ' ' + o.surname) + '|' + (o.birth || '');
    o.dup = !o.errs.length && (have.has(key) || seen.has(key)); if (!o.errs.length) seen.add(key);
    out.push(o);
  });
  return { rows: out };
}
async function xlRead(file) {
  const name = file.name.toLowerCase();
  if (/\.csv$|\.txt$/.test(name)) { const t = (await file.text()).replace(/^﻿/, ''); const sep = (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    return t.split(/\r?\n/).map(l => { const o = []; let cur = '', q = false; for (let i = 0; i < l.length; i++) { const ch = l[i]; if (q) { if (ch == '"') { if (l[i + 1] == '"') { cur += '"'; i++; } else q = false; } else cur += ch; } else if (ch == '"') q = true; else if (ch == sep) { o.push(cur); cur = ''; } else cur += ch; } o.push(cur); return o; }); }
  const X = await loadXL(); const wb = X.read(await file.arrayBuffer(), { type: 'array', cellDates: true }); const ws = wb.Sheets[wb.SheetNames[0]];
  return X.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' });
}
let XLR = null;
function xlPreview() {
  const R = XLR.rows, ok = R.filter(o => !o.errs.length && !o.dup), bad = R.filter(o => o.errs.length), dup = R.filter(o => o.dup);
  dlg.innerHTML = `<div class="dl imp14"><div class="head"><div><h2>⬆ معاينة الاستيراد</h2><p>${esc(XLR.file)}</p></div><button class="btn ghost sm" data-a="close">إغلاق</button></div>
  <div class="tools"><span class="pill ok">يُضاف: ${ok.length}</span>${dup.length ? `<span class="pill">مكرر يُتجاوز: ${dup.length}</span>` : ''}${bad.length ? `<span class="pill bad">فيه خطأ: ${bad.length}</span>` : ''}</div>
  ${bad.length ? '<p class="mut" style="font-size:13px">الصفوف التي فيها خطأ لا تُستورد. صحّحوها في الملف ثم استوردوه مرة أخرى (المستورد سابقًا يُتجاوز تلقائيًا).</p>' : ''}
  <div class="scroll" style="max-height:52vh"><table><tr><th>السطر</th><th>الاسم واللقب</th><th>الميلاد</th><th>الفوج</th><th>البطاقة</th><th>الأحزاب</th><th>الحالة</th></tr>
  ${R.map(o => `<tr class="${o.errs.length ? 'bad' : o.dup ? 'dup' : ''}"><td>${o.line}</td><td>${esc(o.name + ' ' + o.surname)}</td><td>${esc(o.birth || '')}</td><td>${esc(o.g ? gName(o.g) : o.gn || 'دون فوج')}</td><td>${o.ct ? esc(CT[o.ct][0]) : '—'}</td><td>${o.hz0}</td><td>${o.errs.length ? '⚠ ' + esc(o.errs.join('، ')) : o.dup ? 'موجود من قبل' : '✔'}</td></tr>`).join('')}</table></div>
  <p class="mut" style="font-size:13px">يأخذ كل طالب رقم تسجيل جديدًا ورمز ولي. لا يتغيّر أي طالب موجود.</p>
  <div class="tools"><button class="btn" data-a="xlGo"${ok.length ? '' : ' disabled'}>✔ استورد ${ok.length} طالبًا</button><button class="btn ghost" data-a="close">إلغاء</button></div></div>`;
  if (!dlg.open) dlg.showModal();
}
wrapV('students', o => {
  o(); if (!isAdmin() || window.QS_DEMO) return; const t = main.querySelector('.head .tools'); if (!t) return;
  t.insertAdjacentHTML('beforeend', `<button class="btn ghost sm" data-a="xlTpl">⬇ نموذج Excel</button><label class="btn ghost sm">⬆ استيراد من Excel<input type="file" id="xlf" accept=".xlsx,.xls,.csv" hidden></label>`);
  $('#xlf').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; toast('جارٍ قراءة الملف…');
    let rows; try { rows = await xlRead(f); } catch (x) { return toast(/\.xlsx?$/i.test(f.name) ? 'تعذّرت قراءة ملف Excel. تحقّقوا من الإنترنت، أو احفظوه بصيغة CSV' : 'تعذّرت قراءة الملف'); }
    const P = xlParse(rows); if (P.err) return toast(P.err); if (!P.rows.length) return toast('الملف فارغ'); XLR = { file: f.name, rows: P.rows }; xlPreview(); };
});
Object.assign(A5, {
  async inst14() {
    if (typeof deferred != 'undefined' && deferred) { const d = deferred; deferred = null; d.prompt(); try { const r = await d.userChoice; if (r && r.outcome == 'accepted') { const c = $('#inst14'); if (c) c.remove(); const b = $('#inst'); if (b) b.hidden = true; } } catch (e) {} return; }
    const ios = isIOS();
    dlg.innerHTML = `<div class="dl"><h2>📲 تثبيت التطبيق</h2>${ios ? `<ol class="steps"><li>افتحوا هذه الصفحة في متصفح <b>Safari</b>.</li><li>اضغطوا زر المشاركة <b>⬆︎</b> أسفل الشاشة.</li><li>اختاروا <b>«إضافة إلى الشاشة الرئيسية»</b> ثم «إضافة».</li></ol>`
      : `<ol class="steps"><li>افتحوا هذه الصفحة في متصفح <b>Chrome</b>.</li><li>اضغطوا القائمة <b>⋮</b> أعلى الشاشة.</li><li>اختاروا <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li></ol>`}
      <p class="mut">تظهر أيقونة ${esc(MOSQUE())} على الشاشة، وتفتح المنصة كتطبيق.</p><div class="tools"><button class="btn" data-a="close">حسنًا</button></div></div>`; dlg.showModal();
  },
  async xlTpl() {
    const gs = Object.values(S.groups).map(g => g.n), ex = [['محمد', 'بن علي', '2015-03-21', 'أحمد', 'أحمد بن علي', '0555123456', gs[0] || 'فوج النور', 'الاثنين معًا', 2], ['يوسف', 'سالمي', '', '', '', '', '', 'رجال الفجر', 0]];
    const notes = [['تعليمات ملء النموذج'], ['• سطر واحد لكل طالب، ولا تغيّروا عناوين الأعمدة في السطر الأول. احذفوا سطرَي المثال قبل الاستيراد.'], ['• الاسم واللقب مطلوبان، وباقي الأعمدة اختيارية.'], ['• تاريخ الميلاد: 2015-03-21 أو 21/03/2015.'],
      ['• الفوج: اكتبوا اسمه كما هو في المنصة: ' + (gs.join('، ') || '(أنشئوا الأفواج أولًا)')], ['• نوع البطاقة: حلقات القرآن، أو رجال الفجر، أو الاثنين معًا. الطالب دون فوج يكون «رجال الفجر» فقط.'], ['• الأحزاب المحفوظة: رقم من 0 إلى 60.'], ['• الطالب الموجود من قبل (نفس الاسم واللقب وتاريخ الميلاد) يُتجاوز ولا يتغيّر.']];
    try { const X = await loadXL(), wb = X.utils.book_new(), ws = X.utils.aoa_to_sheet([XL_COLS, ...ex]); ws['!cols'] = XL_COLS.map((c, i) => ({ wch: [12, 12, 14, 12, 16, 13, 16, 14, 16][i] })); ws['!views'] = [{ RTL: true }];
      X.utils.book_append_sheet(wb, ws, 'الطلاب'); const ws2 = X.utils.aoa_to_sheet(notes); ws2['!cols'] = [{ wch: 100 }]; X.utils.book_append_sheet(wb, ws2, 'تعليمات');
      wb.Workbook = { Views: [{ RTL: true }] }; X.writeFile(wb, 'نموذج-استيراد-الطلاب.xlsx'); toast('نُزّل النموذج'); }
    catch (e) { const q = x => /[",;\n]/.test(String(x)) ? '"' + String(x).replace(/"/g, '""') + '"' : String(x); download('نموذج-استيراد-الطلاب.csv', '﻿' + [XL_COLS, ...ex].map(r => r.map(q).join(',')).join('\r\n'), 'text/csv;charset=utf-8'); toast('نُزّل النموذج بصيغة CSV (يفتح في Excel)'); }
  },
  async xlGo(el) {
    if (!XLR) return; const L = XLR.rows.filter(o => !o.errs.length && !o.dup); if (!L.length) return;
    if (META.gs) { if (!navigator.onLine) return toast('الاستيراد يحتاج إنترنت حتى لا تتكرر أرقام التسجيل'); el.disabled = true; toast('جارٍ المزامنة قبل الترقيم…'); await sync();
      if (Date.now() - lastSync > 60000) { el.disabled = false; return toast('تعذّرت المزامنة. أعيدوا المحاولة بعد التأكد من الإنترنت'); } }
    el.disabled = true; let n = 0;
    for (const o of L) { const num = nextNum(); if (S.stu[num]) break;
      await emit('stu', { num, name: o.name, surname: o.surname, birth: o.birth, father: o.father, phone: o.phone, guardian: o.guardian, email: '', g: o.g || '', hz0: o.hz0, ct: o.ct, code: newCode() }); n++;
      if (n % 10 == 0) toast(`استُورد ${n} من ${L.length}…`); }
    XLR = null; dlg.close(); toast(`✔ استُورد ${n} طالبًا`); V.students();
  }
});

/* ---------- 4) الدليل ---------- */
{ const g = GUIDE.find(x => x[1] == 'تشفير البيانات والنسخ الاحتياطية'); if (g) g[2].push('استرجاع نسخة احتياطية: الإعدادات ← «قاعدة بيانات المسجد» ← «🔓 فتح بالرمز التقني» ← «استرجاع نسخة»، ثم كلمة سر النسخة. الاسترجاع يُضيف ما في النسخة دون أن يمحو شيئًا موجودًا.'); }
{ const g = GUIDE.find(x => x[1] == 'الحقوق وطلبات التسجيل'); if (g) g[2].push('فتح التسجيلات وإغلاقها: في «طلبات التسجيل» افتح «🚪 حالة التسجيل» واختر: مفتوح دائمًا، أو من تاريخ إلى تاريخ، أو مغلق، واكتب رسالة الإغلاق. عند قبول طلب يُختار فوج الطالب ونوع بطاقته أولًا. و«🗑 حذف نهائي» يزيل طلبات التجربة.'); }
GUIDE.push(['📥', 'الاستيراد من Excel، تثبيت التطبيق، الخصوصية', [
  'في «الطلاب» (للمدير): «⬇ نموذج Excel» ينزّل ملفًا بالأعمدة: الاسم، اللقب، تاريخ الميلاد، الأب، الولي، الهاتف، الفوج، نوع البطاقة، الأحزاب المحفوظة.',
  'املؤوا النموذج ثم «⬆ استيراد من Excel». تظهر معاينة: كم طالبًا يُضاف، والمكرر الذي يُتجاوز، والصفوف التي فيها خطأ. لا يُحفظ شيء قبل «استورد».',
  'كل طالب مستورد يأخذ رقم تسجيل ورمز ولي جديدين، بعد مزامنة إجبارية حتى لا تتكرر الأرقام. الطالب الموجود لا يتغيّر.',
  '«📲 ثبّت التطبيق» في الصفحة الرئيسية وبوابة الأولياء: يثبّت المنصة على الهاتف كتطبيق. على iPhone تظهر خطوات Safari.',
  '«سياسة الخصوصية» و«شروط الاستخدام» أسفل كل صفحة عامة، وفي قائمة الطاقم.']]);
if (CFG.demo === false) { const i = GUIDE.findIndex(x => x[1] == 'الجولة التجريبية'); if (i >= 0) GUIDE.splice(i, 1); }
