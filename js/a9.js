'use strict';
/* ============================================================
   a9 · الإصدار 1.9 (27 نوفمبر 2026) · طبقة إضافية فوق ما سبق
   - ترتيب رجال الفجر: المتساوون في النقاط في المركز نفسه وبالميدالية نفسها (1، 1، 2)
   - الإنجازات والشهادات التلقائية والتهنئة (يحددها الطاقم)
   - القوائم والسجلات الجاهزة للطباعة
   - القرعة الإلكترونية بالمناصب
   - رقم الإصدار وسجل التحديثات، ولوحة الأجهزة المرخصة
   - مخطط الحفظ: محرّر واضح بالحزب ثم الثُّمن، مع الرجوع والتراجع
   لا يعدّل أي سجل قائم: كل ما يُحفظ هنا أحداث جديدة (cert، draw، dev) أو إعدادات (cfg).
   ============================================================ */
const APPV = '1.9', APPD = '2026-11-27';
const CHANGES = [
  ['1.9', '2026-11-27', [
    'ترتيب رجال الفجر: من تساوت نقاطهم يأخذون المركز نفسه والميدالية نفسها.',
    'الشهادات والتهنئة: إنجازات يحددها الطاقم (عدد الأحزاب، الختم، كأس رجال الفجر)، شهادة جاهزة للطباعة بتوقيع إمام المسجد والمعلم ورئيس اللجنة الدينية، ورسالة تهنئة للولي.',
    'السجلات: قائمة طلاب الفوج، سجل الحضور الشهري، سجل الحفظ، قائمة الأولياء، سجل الشهادات، سجل القرعات. للطباعة أو للتصدير إلى Excel.',
    'القرعة الإلكترونية: يحدد الطاقم المناصب والمشاركين، والسحب مرئي ويُحفظ في سجل.',
    'مخطط الحفظ: تختار الحزب ثم آخر ثُمن أُتمّ، بأزرار كبيرة وألوان واضحة، مع «رجوع» و«تراجع عن آخر تعديل».',
    'لوحة الأجهزة المرخصة ورقم الإصدار في الإعدادات.']],
  ['1.8', '2026-11-26', [
    'حذف الطالب (قابل للإرجاع) وتغيير فوجه.',
    'نوع البطاقة: حلقات القرآن، رجال الفجر، أو الاثنين.',
    'تأكيد قبل منح الوسام وإمكانية سحبه.',
    'طلبات التسجيل: «تم التسجيل»، إخفاء المرفوض، ومتابعة الولي لطلبه.',
    'البرنامج (الدروس المسائية، مسابقة رمضان) والحملات والتبرعات.',
    'بطاقة الأمانة قبل الامتحان عن بعد.']],
  ['1.7', '2026-11-20', ['التسليم الأول للمسجد: الطلاب، الأفواج، الحضور، رجال الفجر، التسميع، الامتحانات، بوابة الأولياء، التشفير، الربط بجدول Google.']]
];

document.head.insertAdjacentHTML('beforeend', `<style>
/* مخطط الحفظ */
.hzb{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:6px}
.hz2{font:inherit;border:2px solid var(--line);border-radius:12px;padding:5px 4px 6px;background:var(--paper);color:var(--muted);text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0}
button.hz2{cursor:pointer}button.hz2:hover{transform:translateY(-1px);box-shadow:0 3px 10px #0002}
.hz2 b{font-family:var(--display);font-size:15px;line-height:1}
.dots{display:grid;grid-template-columns:repeat(4,8px);gap:3px}.dots i{width:8px;height:8px;border-radius:50%;background:color-mix(in srgb,var(--muted) 25%,transparent)}
.hz2.done{background:#E3F4EA;border-color:#22865A;color:#14633F}.hz2.done .dots i{background:#22865A}
.hz2.weak{background:#FDF0DC;border-color:#D9822B;color:#97500F}.hz2.weak .dots i{background:#D9822B}
.hz2.cur{background:#FFF7DD;border-color:#C9962A;color:#7A5A10;box-shadow:0 0 0 3px #E8C46855}.hz2.cur .dots i.d{background:#22865A}.hz2.cur .dots i.c{background:#C9962A;box-shadow:0 0 0 2px #E8C46888}
@media (prefers-color-scheme:dark){.hz2.done{background:#123A29;color:#7FD3A8}.hz2.weak{background:#3A2A12;color:#F2B26B}.hz2.cur{background:#3A3112;color:#F2D27A}}
.lg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12.5px;color:var(--muted);margin-top:8px;align-items:center}.lg span{display:inline-flex;gap:5px;align-items:center}.lg i{width:14px;height:14px;border-radius:4px;border:2px solid}
.hzbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px}
.pospill{font-family:var(--display);background:linear-gradient(180deg,#FFF3D0,#F3DA94);color:#5A420A;border:1px solid #C9962A;border-radius:99px;padding:3px 14px}
#dlgE{border:1px solid var(--line);border-radius:18px;background:var(--paper);color:var(--ink);padding:18px;width:min(760px,calc(100vw - 16px));max-height:92vh}#dlgE::backdrop{background:rgba(5,20,15,.6)}
.steph{font-family:var(--display);font-size:16px;margin:4px 0 8px;display:flex;gap:8px;align-items:center}.steph em{font-style:normal;width:26px;height:26px;border-radius:50%;background:var(--emerald);color:#fff;display:grid;place-items:center;font-size:14px}
.ths{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.th{font:inherit;cursor:pointer;border:2px solid var(--line);border-radius:14px;padding:12px 6px;background:var(--paper);color:var(--ink);display:flex;flex-direction:column;align-items:center;gap:2px;font-size:15px}
.th small{color:var(--muted);font-size:11.5px}.th.d{background:#E3F4EA;border-color:#22865A}.th.c{background:#FFF7DD;border-color:#C9962A}
.th.sel{outline:3px solid var(--blue);outline-offset:2px;background:#E6EEFB;border-color:var(--blue)}
.preview{border:2px dashed var(--blue);border-radius:12px;padding:10px 12px;background:color-mix(in srgb,var(--blue) 8%,var(--paper));font-size:15px}
.okbar{background:color-mix(in srgb,var(--ok) 15%,var(--paper));border:1px solid var(--ok);border-radius:10px;padding:6px 12px;color:var(--ok)}
/* الترتيب */
.podium .tier{display:flex;flex-direction:column;align-items:center;gap:4px}.podium .tier .many{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.podium .tier .many span{display:flex;flex-direction:column;align-items:center;font-size:13px;max-width:96px}.podium .tier .many .ph{width:48px;height:60px}
.rk{display:inline-grid;place-items:center;min-width:30px;font-weight:700}
/* الشهادة */
@page cert{size:A4 landscape;margin:0}@page land{size:A4 landscape;margin:8mm}
.cert{page:cert;width:297mm;height:210mm;box-sizing:border-box;padding:9mm;background:#FFFDF6;color:#10291F;position:relative;break-after:page;font-family:var(--body)}
.cert .fr{position:absolute;inset:9mm;border:3px double #B8892A;border-radius:6px;background:radial-gradient(circle at 0 0,#E8C46833 0 28mm,transparent 28.5mm),radial-gradient(circle at 100% 0,#E8C46833 0 28mm,transparent 28.5mm),radial-gradient(circle at 0 100%,#E8C46833 0 28mm,transparent 28.5mm),radial-gradient(circle at 100% 100%,#E8C46833 0 28mm,transparent 28.5mm)}
.cert .fr::before{content:"";position:absolute;inset:4mm;border:1px solid #C9962A;border-radius:4px}
.cert .in{position:absolute;inset:16mm 22mm 25mm;display:flex;flex-direction:column;align-items:center;text-align:center;gap:2.2mm}
.cert .ctop{display:flex;align-items:center;gap:5mm;font-family:var(--display);font-size:5mm;color:#0E3B2E}.cert .ctop img{width:17mm;height:17mm;border-radius:50%;border:2px solid #C9962A;background:#fff}
.cert h1{font-family:var(--quran);font-size:15mm;color:#8A6416;line-height:1.2;margin-top:1mm}
.cert .vs{font-family:var(--quran);font-size:5.2mm;color:#1F6B4F}
.cert .t{font-size:5mm;line-height:1.9;max-width:225mm}.cert .nm{font-family:var(--display);font-size:10mm;color:#0E3B2E;border-bottom:1.2px solid #C9962A;padding:0 12mm 1mm;line-height:1.5}
.cert .ach{font-family:var(--quran);font-size:7.5mm;color:#0E3B2E;line-height:1.7}
.cert .dua{font-family:var(--quran);font-size:4.8mm;color:#5E7468}
.cert .sig{margin-top:auto;width:100%;display:grid;grid-template-columns:repeat(3,1fr);gap:10mm;font-size:4mm}.cert .sig div{display:flex;flex-direction:column;gap:1mm;align-items:center}.cert .sig b{font-family:var(--display);font-size:4.2mm;color:#8A6416}.cert .sig span{min-height:5mm}.cert .sig i{display:block;width:55mm;border-bottom:1px dotted #8a7a55;height:10mm}
.cert .meta{position:absolute;bottom:14mm;inset-inline:26mm;display:flex;justify-content:space-between;font-size:3.2mm;color:#5E7468}
.cert .badge{position:absolute;top:22mm;inset-inline-start:30mm;width:24mm;height:24mm;border-radius:50%;background:radial-gradient(circle,#F7DB82,#C9962A);display:grid;place-items:center;font-size:11mm;box-shadow:0 0 0 2mm #F7DB8255}
.certwrap{overflow:auto;max-height:62vh;border:1px solid var(--line);border-radius:12px;background:#ddd;padding:8px}.certwrap .cert{zoom:.42}
@media (max-width:860px){.certwrap .cert{zoom:.28}}
/* السجلات */
.recdoc{background:#fff;color:#10291F;border:1px solid var(--line);border-radius:12px;padding:14px;overflow-x:auto}
.recdoc .rh{display:flex;gap:12px;align-items:center;border-bottom:2px solid #C9962A;padding-bottom:8px;margin-bottom:10px}.recdoc .rh img{width:44px;height:44px;border-radius:50%}
.recdoc .rh b{font-family:var(--display);font-size:17px;display:block}.recdoc .rh small{color:#5E7468}
.recdoc table{border-collapse:collapse;width:100%;font-size:13px}.recdoc th,.recdoc td{border:1px solid #CFC3A3;padding:4px 6px;text-align:center;white-space:nowrap}.recdoc th{background:#F4EEDD;color:#10291F;font-weight:600}
.recdoc td.l{text-align:start}.recdoc .p{color:#22865A;font-weight:700}.recdoc .a{color:#B5402F;font-weight:700}.recdoc .e{color:#C98A1B;font-weight:700}
.recdoc .rf{display:flex;justify-content:space-between;margin-top:18px;font-size:13px;color:#5E7468}
.recdoc h4{margin:14px 0 6px;font-family:var(--display)}
.land{page:land}
/* القرعة */
.stage{border-radius:22px;padding:22px;color:#FFF3D6;background:linear-gradient(170deg,#0E3B2E,#14275A 70%,#3B2A5E);box-shadow:var(--shadow);text-align:center;display:flex;flex-direction:column;gap:14px;align-items:center}
.stage h2{color:#E8C468;font-size:clamp(22px,4vw,34px)}
.roller{font-family:var(--display);font-size:clamp(26px,6vw,54px);min-height:1.6em;padding:10px 24px;border-radius:18px;background:#ffffff14;border:2px solid #E8C46888;min-width:min(90%,520px)}
.roller.win{background:linear-gradient(180deg,#F7DB82,#D9A93A);color:#2B2105;animation:pop .7s}
.prizes{display:flex;flex-direction:column;gap:8px;width:min(100%,560px)}.prizes div{display:flex;justify-content:space-between;gap:10px;background:#ffffff12;border-radius:12px;padding:8px 14px;font-size:18px}
.prizes div.now{outline:2px solid #E8C468}.prizes b{color:#E8C468}.prizes em{font-style:normal;font-family:var(--display)}
.pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:4px 12px;max-height:240px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:8px}
.lamp{display:inline-flex;vertical-align:middle;width:1.25em;height:1.25em}.lamp svg{width:100%;height:100%;overflow:visible}
.lamp .glass{fill:#FFD54F;stroke:#B8892A;stroke-width:1}.lamp .base{fill:#8A7A55}.lamp .ray{stroke:#F2B705;stroke-width:1.6;stroke-linecap:round;fill:none}
@keyframes lampGlass{0%,45%{fill:#FFD54F;filter:drop-shadow(0 0 4px #FFC107)}55%,100%{fill:#C9CFC9;filter:none}}@keyframes lampRay{0%,45%{opacity:1}55%,100%{opacity:0}}
@media (prefers-reduced-motion:no-preference){.lamp .glass{animation:lampGlass 1.6s ease-in-out infinite alternate}.lamp .ray{animation:lampRay 1.6s ease-in-out infinite alternate}}
nav button[data-v="draw"] i .lamp{width:20px;height:20px}
.devt td{white-space:normal}
.btn:disabled{opacity:.4;cursor:not-allowed}
.vlink{cursor:pointer;text-decoration:underline dotted}
@media print{.cert{box-shadow:none}#print .recdoc{border:0;padding:0}#print .land{padding:0}}
</style>`);

/* ---------- حالة إضافية من السجل ---------- */
{ const _rb = rebuild; rebuild = function () {
  _rb(); S.certs = {}; S.draws = {}; S.devs = {}; const act = {};
  const evs = [...EV].sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1));
  for (const e of evs) {
    const d = e.d || {};
    if (e.dev && e.dev != 'web' && !/^demo/.test(e.dev)) { const a = act[e.dev] || (act[e.dev] = { last: 0, first: e.ts, by: {} }); a.last = Math.max(a.last, e.ts); if (e.by) a.by[e.by] = 1; }
    if (e.type == 'cert') { const m = S.certs[d.num] || (S.certs[d.num] = {}); if (d.x) delete m[d.k]; else m[d.k] = Object.assign({ ts: e.ts, by: e.by }, d); }
    else if (e.type == 'draw') S.draws[d.did] = Object.assign(S.draws[d.did] || { ts: e.ts, by: e.by }, d);
    else if (e.type == 'dev') S.devs[d.id] = Object.assign(S.devs[d.id] || {}, d);
  }
  for (const [id, a] of Object.entries(act)) S.devs[id] = Object.assign({ id }, S.devs[id] || {}, { last: a.last, first: a.first, users: Object.keys(a.by) });
  for (const id of Object.keys(S.devs)) if (!act[id]) S.devs[id].last = S.devs[id].last || 0;
}; }

/* ---------- 1) ترتيب رجال الفجر بالتساوي ---------- */
const ranks = R => { let r = 0, last = null; return R.map(x => { if (x.pts !== last) { r++; last = x.pts; } return r; }); };
const MED = ['🥇', '🥈', '🥉'], medal = r => MED[r - 1] || r;
{ const _f = V.fajr; V.fajr = function () {
  _f(); const gs = isAdmin() ? null : myGroups(), R = ranking(V.fajr.g ? [V.fajr.g] : gs), K = ranks(R), C = +S.cfg.cupDays || 40;
  const tb = $('#rank table');
  if (tb) tb.innerHTML = `<tr><th>المركز</th><th>الطالب</th><th>الفوج</th><th>المتتالية</th><th>نحو الكأس</th><th>الكؤوس</th><th>أيام الحضور</th><th>النقاط</th></tr>` + (R.map((r, i) => `<tr class="click" data-s="${esc(r.s.num)}"><td><span class="rk">${medal(K[i])}</span></td><td><span class="who2">${mini(r.s)} ${esc(fullName(r.s))}</span></td><td>${esc(gName(r.s.g))}</td><td>${r.cur}</td><td><div class="tools">${ring(r.cur)}<span class="mut">${r.cur && r.cur % C == 0 ? 'كأس جديدة 🏆' : 'بقي ' + r.next}</span></div></td><td class="cups">${'🏆'.repeat(r.cups) || '—'}</td><td>${r.days}</td><td><b>${r.pts}</b></td></tr>`).join('') || '<tr><td>لا ترتيب بعد</td></tr>');
  const pd = main.querySelector('.podium');
  if (pd) { const tier = t => R.filter((r, i) => K[i] == t);
    pd.innerHTML = [2, 1, 3].map(t => { const L = tier(t); if (!L.length) return '<div></div>';
      return `<div class="p${t} tier"><span class="medal">${MED[t - 1]}</span>${L.length == 1 ? `${photo(L[0].s)}<span class="nm">${esc(fullName(L[0].s))}</span>` : `<div class="many">${L.map(r => `<span>${photo(r.s)}${esc(fullName(r.s))}</span>`).join('')}</div>`}${L[0].pts} نقطة${L.length > 1 ? `<br><small>${L.length} بالتساوي</small>` : ''}</div>`; }).join(''); }
}; }
{ const _s = V.scr; V.scr = function () {
  _s(); const all = ranking(), K = ranks(all), R = all.filter((r, i) => K[i] <= 10), tb = main.querySelector('section.dawn table'); if (!tb) return;
  tb.innerHTML = R.map((r, i) => `<tr><td>${medal(K[i])}</td><td><span class="who2">${mini(r.s)} ${esc(fullName(r.s))}</span></td><td>${'🏆'.repeat(r.cups)}</td><td>${r.cur} يومًا</td><td><b>${r.pts}</b></td></tr>`).join('');
}; }
{ const _d = V.dash; V.dash = function () {
  _d(); const p = [...main.querySelectorAll('.panel.dawn')].find(x => x.querySelector('h3') && x.querySelector('h3').textContent.includes('صدارة')); if (!p) return;
  const all = ranking(isAdmin() ? null : myGroups()), K = ranks(all), R = all.filter((r, i) => K[i] <= 3).slice(0, 8);
  p.querySelectorAll(':scope > p').forEach(x => x.remove());
  p.querySelector('h3').insertAdjacentHTML('afterend', R.map(r => `<p>${medal(K[all.indexOf(r)])} ${esc(fullName(r.s))} · <b>${r.pts}</b> نقطة · ${'🏆'.repeat(r.cups)}</p>`).join('') || '<p>لم يُسجّل حضور للفجر بعد.</p>');
}; }

/* ---------- 2) الإنجازات والشهادات ---------- */
const MSD = { hz: [5, 10, 15, 20, 30, 40, 50], khatm: true, cup: true };
const msCfg = () => Object.assign({}, MSD, S.cfg.ms || {});
const SIGD = [['إمام المسجد', ''], ['المعلم', ''], ['رئيس اللجنة الدينية', '']];
const sigCfg = () => (Array.isArray(S.cfg.sig) && S.cfg.sig.length == 3 ? S.cfg.sig : SIGD).map((x, i) => [x[0] || SIGD[i][0], x[1] || '']);
const hzW = n => n == 1 ? 'حزبًا واحدًا' : n == 2 ? 'حزبين' : n <= 10 ? n + ' أحزاب' : n + ' حزبًا';
const ORD = ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'];
function achList(s) {
  if (!s) return []; const c = msCfg(), full = Math.floor((s.p || 0) / 8), L = [];
  for (const v of [...new Set((c.hz || []).map(Number).filter(v => v > 0 && v < 60))].sort((a, b) => a - b)) if (full >= v) L.push({ k: 'hz:' + v, kind: 'hz', v, t: 'أتمّ حفظ ' + hzW(v) });
  if (c.khatm && (s.p || 0) >= 480) L.push({ k: 'khatm', kind: 'khatm', v: 60, t: 'أتمّ حفظ القرآن الكريم كاملًا' });
  if (c.cup) { const n = fajrStats(s.num).cups; for (let k = 1; k <= n; k++) L.push({ k: 'cup:' + k, kind: 'cup', v: k, t: 'نال كأس رجال الفجر' + (k > 1 ? ' للمرة ' + (ORD[k] || k) : '') }); }
  return L;
}
const issued = (num, k) => !!(S.certs[num] && S.certs[num][k]);
const dueOf = s => achList(s).filter(a => !issued(s.num, a.k));
const teacherOf = s => { const g = S.groups[s.g]; return g && S.users[g.t] ? S.users[g.t].name : ''; };
const certNo = (s, a) => `${today().slice(0, 4)}/${s.num}/${a.kind == 'hz' ? 'H' + a.v : a.kind == 'khatm' ? 'KH' : 'F' + a.v}`;
function certHTML(s, a, c) {
  const sig = sigCfg(), tch = teacherOf(s), when = c && c.d ? c.d : today(), cup = a.kind == 'cup';
  const body = a.kind == 'khatm' ? `قد أتمّ بحمد الله وتوفيقه حفظ <b>كتاب الله تعالى كاملًا</b>` : cup ? `قد واظب على صلاة الفجر في ${esc(THE())} ${+S.cfg.cupDays || 40} يومًا متتاليًا، فنال <b>كأس رجال الفجر</b>${a.v > 1 ? ' للمرة ' + (ORD[a.v] || a.v) : ''}` : `قد أتمّ بحمد الله وتوفيقه حفظ <b>${hzW(a.v)}</b> من كتاب الله تعالى`;
  return `<div class="cert"><div class="fr"></div><div class="badge">${cup ? '🏆' : a.kind == 'khatm' ? '👑' : '📖'}</div><div class="in">
  <div class="ctop"><img src="logo.webp" alt="">${esc(MOSQUE())}${CFG.place ? ' · ' + esc(CFG.place) : ''}</div>
  <h1>شهادة تقدير</h1>
  <div class="vs">${cup ? '«بشّر المشّائين في الظُّلَم إلى المساجد بالنور التام يوم القيامة»' : '«خيركم من تعلّم القرآن وعلّمه»'}</div>
  <div class="t">يشهد ${esc(MOSQUE())} بأن الطالب</div><div class="nm">${esc(fullName(s))}</div>
  <div class="t">${s.g && S.groups[s.g] ? 'من ' + esc(gName(s.g)) + ' · ' : ''}رقم التسجيل <span dir="ltr">${esc(s.num)}</span></div>
  <div class="ach">${body}</div>
  <div class="dua">${cup ? 'جعله الله من أهل المساجد، وزاده هدى وثباتًا' : 'جعله الله من أهل القرآن، وقرّة عين لوالديه، ونفع به الأمة'}</div>
  <div class="sig">${sig.map((x, i) => `<div><b>${esc(x[0])}</b><span>${esc(i == 1 ? (x[1] || tch) : x[1])}</span><i></i></div>`).join('')}</div></div>
  <div class="meta"><span>رقم الشهادة <span dir="ltr">${esc(certNo(s, a))}</span></span><span>${fmtD(when)} · ${hijri()}</span></div></div>`;
}
const congMsg = (s, a) => `السلام عليكم ورحمة الله وبركاته.\nيسرّ ${MOSQUE()} أن يهنّئكم 🌿\n${fullName(s)} ${a.t}${a.kind == 'hz' ? ' من كتاب الله تعالى' : a.kind == 'cup' ? ' بعد مواظبته على صلاة الفجر في المسجد ' + (+S.cfg.cupDays || 40) + ' يومًا متتاليًا' : ''}.\nبارك الله فيه وفيكم، وجعله قرّة عين لكم.`;
function congSend(s, a) { const m = congMsg(s, a); if (s.phone) window.open('https://wa.me/' + waNum(s.phone) + '?text=' + encodeURIComponent(m), '_blank', 'noopener'); else copy(m, 'نُسخت رسالة التهنئة'); }
function printCerts(items) { if (!items.length) return toast('لا شهادات'); $('#print').innerHTML = items.map(([s, a, c]) => certHTML(s, a, c)).join(''); setTimeout(() => window.print(), 300); }
async function issue(s, a, skip) { if (issued(s.num, a.k)) return; await emit('cert', { cid: 'ct' + uid(), num: s.num, k: a.k, kind: a.kind, v: a.v, t: a.t, d: today(), skip: skip ? 1 : 0 }); }

/* تهنئة فورية عند بلوغ إنجاز جديد */
const CQ = [];
function congNext() {
  if (dlg.open || !CQ.length) return; const [num, L] = CQ.shift(), s = S.stu[num]; if (!s) return congNext();
  dlg.innerHTML = `<div class="dl" style="text-align:center;align-items:center"><div class="cupwin">🎉</div><h2>ما شاء الله تبارك الله</h2><p style="font-size:18px"><b>${esc(fullName(s))}</b></p>${L.map(a => `<p class="pospill">${esc(a.t)}</p>`).join('')}
  <div class="tools" style="justify-content:center"><button class="btn gold" data-a="cgPrint" data-n="${esc(num)}" data-k="${L.map(a => a.k).join(',')}">🖨 الشهادة</button><button class="btn" data-a="cgSend" data-n="${esc(num)}" data-k="${L[L.length - 1].k}">💬 هنّئ الولي</button><button class="btn ghost" data-a="close">لاحقًا</button></div>
  <p class="mut" style="font-size:12.5px">تبقى الشهادة في «🏅 الشهادات» حتى تُطبع.</p></div>`;
  dlg.showModal();
}
dlg.addEventListener('close', () => setTimeout(congNext, 250));
{ const _e = emit; emit = async function (type, d) {
  const w = d && d.num && S && S.stu[d.num] && (type == 'rec' || type == 'fajr' || (type == 'stu' && ('p0' in d || 'hz0' in d)));
  const before = w ? new Set(achList(S.stu[d.num]).map(a => a.k)) : null;
  const r = await _e(type, d);
  if (before) { const s = S.stu[d.num], nw = s ? achList(s).filter(a => !before.has(a.k) && !issued(s.num, a.k)) : []; if (nw.length) { toast('🎉 إنجاز جديد: ' + fullName(s)); CQ.push([s.num, nw]); setTimeout(congNext, 900); } }
  return r;
}; }

V.certs = function () {
  const gs = myGroups(), g = gs.includes(V.certs.g) ? V.certs.g : '', tab = V.certs.t || 'due';
  const L = myStudents().filter(s => !g || s.g == g).sort((a, b) => a.num < b.num ? -1 : 1);
  const due = []; L.forEach(s => dueOf(s).forEach(a => due.push([s, a])));
  const done = []; L.forEach(s => Object.values(S.certs[s.num] || {}).forEach(c => done.push([s, achList(s).find(a => a.k == c.k) || c, c]))); done.sort((a, b) => b[2].ts - a[2].ts);
  const c = msCfg();
  main.innerHTML = head('🏅 الشهادات والتهنئة', `الإنجازات: ${(c.hz || []).map(hzW).join('، ')}${c.khatm ? '، الختم' : ''}${c.cup ? '، كأس رجال الفجر' : ''}${isAdmin() ? ' · تُعدّل من الإعدادات' : ''}`, `<div class="tools"><select id="cfg2"><option value="">${isAdmin() ? 'كل الأفواج' : 'كل أفواجي'}</option>${gs.map(x => `<option value="${x}"${x == g ? ' selected' : ''}>${esc(S.groups[x].n)}</option>`).join('')}</select><select id="ctab"><option value="due"${tab == 'due' ? ' selected' : ''}>مستحقة (${due.length})</option><option value="done"${tab == 'done' ? ' selected' : ''}>مُنحت (${done.length})</option></select>${tab == 'due' && due.length ? `<button class="btn gold" data-a="certAll">🖨 اطبع كل المستحقة (${due.length})</button>` : ''}</div>`) +
  (tab == 'due' ? `<div class="panel scroll"><table><tr><th></th><th>الطالب</th><th>الفوج</th><th>الإنجاز</th><th></th></tr>${due.map(([s, a]) => `<tr><td>${mini(s)}</td><td>${esc(fullName(s))} <span class="code mut">${esc(s.num)}</span></td><td>${esc(gName(s.g))}</td><td>${a.kind == 'cup' ? '🏆' : a.kind == 'khatm' ? '👑' : '📖'} ${esc(a.t)}</td><td class="nowrap"><button class="btn sm gold" data-a="certOne" data-n="${esc(s.num)}" data-k="${a.k}">🖨 الشهادة</button> <button class="btn sm" data-a="cgSend" data-n="${esc(s.num)}" data-k="${a.k}">💬 تهنئة</button> <button class="btn ghost sm" data-a="certSkip" data-n="${esc(s.num)}" data-k="${a.k}" title="سُلّمت قبل المنصة">✔ سُلّمت سابقًا</button></td></tr>`).join('') || '<tr><td class="mut">لا شهادات مستحقة الآن. تظهر هنا كلما بلغ طالب إنجازًا.</td></tr>'}</table></div>`
  : `<div class="panel scroll"><table><tr><th>التاريخ</th><th>الطالب</th><th>الإنجاز</th><th>الحالة</th><th></th></tr>${done.map(([s, a, c]) => `<tr><td>${fmtD(c.d || dstr(new Date(c.ts)))}</td><td>${esc(fullName(s))} <span class="code mut">${esc(s.num)}</span></td><td>${esc(a.t || c.t || '')}</td><td>${c.skip ? '<span class="pill">سُلّمت سابقًا</span>' : '<span class="pill ok">طُبعت</span>'}</td><td class="nowrap"><button class="btn ghost sm" data-a="certOne" data-n="${esc(s.num)}" data-k="${c.k}">🖨 إعادة الطباعة</button> <button class="btn danger sm" data-a="certUndo" data-n="${esc(s.num)}" data-k="${c.k}">↶ إلغاء</button></td></tr>`).join('') || '<tr><td class="mut">لم تُمنح شهادات بعد.</td></tr>'}</table></div>`) +
  `<p class="mut" style="font-size:12.5px">الشهادة تُطبع على ورق A4 بالعرض. يوقّعها: ${sigCfg().map(x => esc(x[0])).join('، ')}.</p>`;
  $('#cfg2').onchange = e => { V.certs.g = e.target.value; V.certs(); }; $('#ctab').onchange = e => { V.certs.t = e.target.value; V.certs(); };
};
V.certs.g = ''; V.certs.t = 'due';
function certPreview(s, a) {
  const c = (S.certs[s.num] || {})[a.k];
  dlg.innerHTML = `<div class="dl"><div class="head"><h2>🏅 ${esc(a.t)}</h2><button class="btn ghost sm" data-a="close">إغلاق</button></div><div class="certwrap">${certHTML(s, a, c)}</div>
  <div class="tools"><button class="btn gold" data-a="certPrint" data-n="${esc(s.num)}" data-k="${a.k}">🖨 اطبع الشهادة</button><button class="btn" data-a="cgSend" data-n="${esc(s.num)}" data-k="${a.k}">💬 هنّئ الولي</button>${isAdmin() ? '<button class="btn ghost" data-a="certSet">✏️ أسماء الموقّعين</button>' : ''}</div></div>`;
  if (!dlg.open) dlg.showModal();
}
const achOf = (num, k) => { const s = S.stu[num]; return s && (achList(s).find(a => a.k == k) || (S.certs[num] || {})[k]); };
Object.assign(A5, {
  certOne(el) { const s = S.stu[el.dataset.n], a = achOf(el.dataset.n, el.dataset.k); if (s && a) certPreview(s, a); },
  async certPrint(el) { const s = S.stu[el.dataset.n], a = achOf(el.dataset.n, el.dataset.k); if (!s || !a) return; await issue(s, a); printCerts([[s, a, (S.certs[s.num] || {})[a.k]]]); if (VIEW == 'certs') setTimeout(V.certs, 500); },
  async certAll() { const gs = myGroups(), g = gs.includes(V.certs.g) ? V.certs.g : ''; const L = []; myStudents().filter(s => !g || s.g == g).forEach(s => dueOf(s).forEach(a => L.push([s, a])));
    const r = await ask2(`<h2>🖨 طباعة ${L.length} شهادة</h2><p class="mut">تُسجَّل كلها «مُنحت» بعد الطباعة.</p>`, [['ok', 'اطبع'], ['', 'إلغاء', 'ghost']]); if (r.k != 'ok') return;
    for (const [s, a] of L) await issue(s, a); printCerts(L.map(([s, a]) => [s, a, (S.certs[s.num] || {})[a.k]])); setTimeout(V.certs, 500); },
  async certSkip(el) { const s = S.stu[el.dataset.n], a = achOf(el.dataset.n, el.dataset.k); if (!s || !a) return; const r = await ask2(`<h2>✔ سُلّمت سابقًا</h2><p>${esc(fullName(s))}: ${esc(a.t)}</p><p class="mut">تُنقل إلى «مُنحت» دون طباعة.</p>`, [['ok', 'تأكيد'], ['', 'إلغاء', 'ghost']]); if (r.k != 'ok') return; await issue(s, a, 1); V.certs(); },
  async certUndo(el) { const s = S.stu[el.dataset.n]; const r = await ask2(`<h2>↶ إلغاء منح الشهادة</h2><p class="mut">تعود إلى «مستحقة».</p>`, [['ok', 'تأكيد', 'danger'], ['', 'تراجع', 'ghost']]); if (r.k != 'ok') return; await emit('cert', { num: s.num, k: el.dataset.k, x: 1 }); V.certs(); },
  cgSend(el) { const s = S.stu[el.dataset.n], a = achOf(el.dataset.n, el.dataset.k); if (s && a) congSend(s, a); },
  async cgPrint(el) { const s = S.stu[el.dataset.n]; const ks = el.dataset.k.split(','); const L = ks.map(k => achOf(s.num, k)).filter(Boolean); for (const a of L) await issue(s, a); dlg.close(); printCerts(L.map(a => [s, a, (S.certs[s.num] || {})[a.k]])); },
  certSet() { if (!isAdmin()) return; dlg.close(); go('settings'); setTimeout(() => { const p = $('#certcfg'); if (p) p.scrollIntoView({ behavior: 'smooth' }); }, 200); }
});

/* ---------- 3) القوائم والسجلات ---------- */
const RT = { list: '👥 قائمة طلاب الفوج', att: '📋 سجل الحضور الشهري', hifz: '📖 سجل الحفظ', par: '👪 قائمة الأولياء', cert: '🏅 سجل الشهادات', draw: '💡 سجل القرعات' };
const recHead = (t, sub) => `<div class="rh"><img src="logo.webp" alt=""><div><b>${esc(MOSQUE())} · ${t}</b><small>${sub}</small></div></div>`;
const recFoot = () => `<div class="rf"><span>حُرّر في ${fmtD(today())}</span><span>توقيع المعلم: ..................</span><span>ختم ${esc(THE())}: ..................</span></div>`;
const lock = v => v == null || v === '' ? '' : v;
function recData(type, g, m) {
  const gsAll = myGroups(), G = g ? [g] : gsAll, stuOf = gid => myStudents().filter(s => s.g == gid).sort((a, b) => a.num < b.num ? -1 : 1);
  const label = g ? gName(g) : (isAdmin() ? 'كل الأفواج' : 'كل أفواجي');
  if (type == 'list') return { t: RT.list, sub: label, rows: G.map(gid => ({ h: gName(gid), head: ['#', 'الرقم', 'الاسم واللقب', 'تاريخ الميلاد', 'البطاقة', 'المحفوظ'], body: stuOf(gid).map((s, i) => [i + 1, s.num, fullName(s), s.birth || (s.locked ? '🔒' : ''), CT[ctOf(s)][0], hzW(Math.floor(s.p / 8)) + (s.p % 8 ? ' و' + s.p % 8 + ' أثمان' : '')]) })) };
  if (type == 'par') return { t: RT.par, sub: label, rows: G.map(gid => ({ h: gName(gid), head: ['#', 'الطالب', 'الأب', 'الولي', 'الهاتف', 'رمز الولي'], body: stuOf(gid).map((s, i) => [i + 1, fullName(s), s.father || '', s.guardian || '', s.phone || (s.locked ? '🔒' : ''), s.code ? '✔' : '—']) })) };
  if (type == 'hifz') return { t: RT.hifz, sub: label + ' · ' + MONTHS[+m.slice(5) - 1] + ' ' + m.slice(0, 4), rows: G.map(gid => ({ h: gName(gid), head: ['#', 'الطالب', 'الموضع الحالي', 'الأحزاب', 'حصص حفظ (الشهر)', 'حصص مراجعة (الشهر)', 'أحزاب ضعيفة'], body: stuOf(gid).map((s, i) => { const R = (S.rec[s.num] || []).filter(r => dstr(new Date(r.ts)).startsWith(m)); return [i + 1, fullName(s), pos(s), Math.floor(s.p / 8), R.filter(r => r.k == 'n').length, R.filter(r => r.k == 'r').length, s.weak.map(H).join('، ') || '—']; }) })) };
  if (type == 'att') {
    const last = today(), days = [], [y, mo] = m.split('-').map(Number), n = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    for (let d = 1; d <= n; d++) { const k = m + '-' + String(d).padStart(2, '0'); if (k <= last) days.push(k); }
    return { t: RT.att, sub: label + ' · ' + MONTHS[mo - 1] + ' ' + y, land: 1, rows: G.map(gid => { const L = stuOf(gid), wd = gDays(S.groups[gid] || {});
      const D = days.filter(k => wd.includes(wdOf(k)) || L.some(s => (S.att[s.num] && S.att[s.num].has(k)) || (S.abs[s.num] && S.abs[s.num].has(k))));
      return { h: gName(gid), head: ['#', 'الطالب', ...D.map(k => +k.slice(8)), 'حضور', 'غياب'], body: L.map((s, i) => { let P = 0, A = 0; const c = D.map(k => { if (S.att[s.num] && S.att[s.num].has(k)) { P++; return '<span class="p">✓</span>'; } if (S.abs[s.num] && S.abs[s.num].has(k)) { A++; return S.abs[s.num].get(k) ? '<span class="e">ع</span>' : '<span class="a">غ</span>'; } return ''; }); return [i + 1, fullName(s), ...c, P, A]; }), raw: 1 }; }), note: '✓ حاضر · غ غائب · ع غائب بعذر' };
  }
  if (type == 'cert') { const B = []; Object.entries(S.certs).forEach(([num, m2]) => { const s = S.stu[num]; if (!s || (g && s.g != g) || !myStudents().includes(s)) return; Object.values(m2).forEach(c => B.push([c.d || dstr(new Date(c.ts)), fullName(s), num, gName(s.g), c.t || c.k, c.skip ? 'سُلّمت سابقًا' : 'طُبعت', (S.users[c.by] || {}).name || ''])); }); B.sort((a, b) => a[0] < b[0] ? 1 : -1);
    return { t: RT.cert, sub: label, rows: [{ head: ['التاريخ', 'الطالب', 'الرقم', 'الفوج', 'الإنجاز', 'الحالة', 'بواسطة'], body: B.map(r => [fmtD(r[0]), ...r.slice(1)]) }] }; }
  if (type == 'draw') { const B = Object.values(S.draws).sort((a, b) => b.ts - a.ts); return { t: RT.draw, sub: 'كل القرعات', rows: B.map(d => ({ h: `${d.t} · ${fmtD(d.d || dstr(new Date(d.ts)))} · ${d.pool || 0} مشاركًا · ${d.pdesc || ''} · أجراها ${(S.users[d.by] || {}).name || '—'}${d.re ? ' · قرعة معادة' : ''}`, head: ['المنصب', 'الفائز', 'الرقم'], body: (d.prizes || []).map((p, i) => { const w = (d.res || [])[i]; return [p, w ? w.name : '— لم يُسحب —', w ? w.num : '']; }) })) }; }
}
function recHTML(D) {
  return `<div class="recdoc${D.land ? ' land' : ''}">${recHead(D.t, esc(D.sub))}${D.rows.map(r => `${r.h ? `<h4>${esc(r.h)}</h4>` : ''}<table><tr>${r.head.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${r.body.map(b => `<tr>${b.map((x, j) => `<td${j == 1 || String(r.head[j] || '').includes('الطالب') ? ' class="l"' : ''}>${r.raw && typeof x == 'string' && x.startsWith('<span') ? x : esc(x)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${r.head.length}" class="l">لا بيانات</td></tr>`}</table>`).join('') || '<p>لا بيانات</p>'}${D.note ? `<p style="font-size:12px;margin-top:6px">${D.note}</p>` : ''}${recFoot()}</div>`;
}
V.records = function () {
  const gs = myGroups(), g = gs.includes(V.records.g) ? V.records.g : '', type = RT[V.records.t] ? V.records.t : 'list', m = V.records.m || today().slice(0, 7), D = recData(type, g, m);
  const months = []; { let [y, mo] = today().slice(0, 7).split('-').map(Number); for (let i = 0; i < 12; i++) { months.push(y + '-' + String(mo).padStart(2, '0')); if (--mo < 1) { mo = 12; y--; } } }
  main.innerHTML = head('🗂 القوائم والسجلات', 'جاهزة للطباعة أو للتصدير إلى Excel', `<div class="tools"><select id="rt">${Object.entries(RT).map(([k, v]) => `<option value="${k}"${k == type ? ' selected' : ''}>${v}</option>`).join('')}</select>${['cert', 'draw'].includes(type) && type == 'draw' ? '' : `<select id="rg"><option value="">${isAdmin() ? 'كل الأفواج' : 'كل أفواجي'}</option>${gs.map(x => `<option value="${x}"${x == g ? ' selected' : ''}>${esc(S.groups[x].n)}</option>`).join('')}</select>`}${['att', 'hifz'].includes(type) ? `<select id="rm">${months.map(x => `<option value="${x}"${x == m ? ' selected' : ''}>${MONTHS[+x.slice(5) - 1]} ${x.slice(0, 4)}</option>`).join('')}</select>` : ''}<button class="btn gold" data-a="recPrint">🖨 طباعة</button><button class="btn ghost" data-a="recCsv">⬇ Excel (CSV)</button></div>`) + `<div id="recbox">${recHTML(D)}</div>`;
  const on = (id, k) => { const e = $('#' + id); if (e) e.onchange = ev => { V.records[k] = ev.target.value; V.records(); }; };
  on('rt', 't'); on('rg', 'g'); on('rm', 'm');
};
V.records.t = 'list'; V.records.g = ''; V.records.m = '';
Object.assign(A5, {
  recPrint() { $('#print').innerHTML = $('#recbox').innerHTML; window.print(); },
  recCsv() { const gs = myGroups(), g = gs.includes(V.records.g) ? V.records.g : '', D = recData(V.records.t || 'list', g, V.records.m || today().slice(0, 7));
    const strip = x => String(x ?? '').replace(/<[^>]+>/g, ''), q = x => '"' + strip(x).replace(/"/g, '""') + '"';
    const lines = [q(MOSQUE() + ' · ' + D.t + ' · ' + D.sub)]; D.rows.forEach(r => { if (r.h) lines.push('', q(r.h)); lines.push(r.head.map(q).join(',')); r.body.forEach(b => lines.push(b.map(q).join(','))); });
    download((V.records.t || 'list') + '-' + today() + '.csv', '﻿' + lines.join('\n'), 'text/csv'); }
});

/* ---------- 4) القرعة الإلكترونية ---------- */
const rnd = n => { const a = new Uint32Array(1); const lim = Math.floor(0x100000000 / n) * n; let x; do { crypto.getRandomValues(a); x = a[0]; } while (x >= lim); return x % n; };
const LAMP = '<span class="lamp" aria-hidden="true"><svg viewBox="0 0 24 24"><g class="ray"><path d="M12 1.2v2.2M3.6 4.6l1.6 1.6M20.4 4.6l-1.6 1.6M1.2 12h2.2M20.6 12h2.2"/></g><path class="glass" d="M12 4.6a6.4 6.4 0 0 0-3.8 11.6c.6.5 1 1.2 1 2h5.6c0-.8.4-1.5 1-2A6.4 6.4 0 0 0 12 4.6z"/><path class="base" d="M9.4 19.2h5.2v1.4a1.6 1.6 0 0 1-1.6 1.6h-2a1.6 1.6 0 0 1-1.6-1.6z"/></svg></span>';
let DR = null;
V.draw = function () {
  if (DR) return drawStage();
  const gs = myGroups(), H2 = Object.values(S.draws).sort((a, b) => b.ts - a.ts).slice(0, 10);
  main.innerHTML = head(LAMP + ' القرعة الإلكترونية', 'سحب عشوائي عادل بالمناصب. تُحفظ كل قرعة في سجل بالتاريخ واسم من أجراها') +
  `<form class="panel form" id="drf"><label class="wide">عنوان القرعة<input id="dr-t" required maxlength="80" value="قرعة ${fmtD(today())}"></label>
   <label class="wide">المناصب أو الجوائز (كل منصب في سطر، بالترتيب)<textarea id="dr-p" required style="min-height:110px">المركز الأول\nالمركز الثاني\nالمركز الثالث</textarea></label>
   <label>المشاركون<select id="dr-w"><option value="all">${isAdmin() ? 'كل الطلاب' : 'كل طلابي'}</option>${gs.map(x => `<option value="g:${x}">${esc(S.groups[x].n)}</option>`).join('')}<option value="f1">المتساوون في المركز الأول برجال الفجر</option><option value="fN">رجال الفجر حتى المركز…</option><option value="man">اختيار يدوي</option></select></label>
   <label id="dr-nl" hidden>حتى المركز<input id="dr-n" type="number" min="1" max="50" value="3"></label>
   <label>طريقة السحب<select id="dr-o"><option value="r">من آخر منصب إلى الأول (تشويق)</option><option value="f">من الأول إلى الآخر</option></select></label>
   <label>الفائز مرة واحدة<select id="dr-u"><option value="1">لا يفوز الطالب بأكثر من منصب</option><option value="0">يمكن أن يفوز بأكثر من منصب</option></select></label>
   <div class="wide" id="dr-man" hidden><div class="tools" style="margin-bottom:6px"><button type="button" class="btn ghost sm" data-a="drAll">تحديد الكل</button><button type="button" class="btn ghost sm" data-a="drNone">إلغاء التحديد</button></div><div class="pick">${myStudents().sort((a, b) => a.num < b.num ? -1 : 1).map(s => `<label><input type="checkbox" value="${esc(s.num)}"> ${esc(fullName(s))} <small class="mut">${esc(gName(s.g))}</small></label>`).join('')}</div></div>
   <p class="wide mut" id="dr-c"></p>
   <div class="wide tools"><button class="btn gold big" type="submit">${LAMP} ابدأ القرعة</button></div></form>
  <div class="panel"><h3>آخر القرعات</h3>${H2.map(d => `<details class="post"><summary><span class="cat">${fmtD(d.d || dstr(new Date(d.ts)))} · ${d.pool || 0} مشاركًا · ${esc(d.pdesc || '')}${d.re ? ' · معادة' : ''}</span><h3>${esc(d.t)}</h3></summary><div class="body"><table>${(d.prizes || []).map((p, i) => `<tr><td>${esc(p)}</td><td><b>${esc(((d.res || [])[i] || {}).name || '—')}</b></td></tr>`).join('')}</table></div></details>`).join('') || '<p class="mut">لا قرعات بعد.</p>'}<div class="tools" style="margin-top:8px"><button class="btn ghost sm" data-a="drLog">🗂 سجل القرعات للطباعة</button></div></div>`;
  const pool = () => { const w = $('#dr-w').value; let L = myStudents();
    if (w.startsWith('g:')) L = L.filter(s => s.g == w.slice(2));
    else if (w == 'f1' || w == 'fN') { const R = ranking(isAdmin() ? null : myGroups()), K = ranks(R), N = w == 'f1' ? 1 : Math.max(1, +$('#dr-n').value || 1); L = R.filter((r, i) => K[i] <= N).map(r => r.s); }
    else if (w == 'man') { const on = new Set([...main.querySelectorAll('#dr-man input:checked')].map(x => x.value)); L = L.filter(s => on.has(s.num)); }
    return L; };
  const desc = () => { const o = $('#dr-w').selectedOptions[0]; return o.value == 'fN' ? 'رجال الفجر حتى المركز ' + $('#dr-n').value : o.textContent; };
  const upd = () => { const w = $('#dr-w').value; $('#dr-man').hidden = w != 'man'; $('#dr-nl').hidden = w != 'fN'; $('#dr-c').textContent = 'عدد المشاركين: ' + pool().length; };
  main.querySelector('#drf').addEventListener('change', upd); upd();
  $('#drf').onsubmit = e => { e.preventDefault(); const P = $('#dr-p').value.split('\n').map(x => x.trim()).filter(Boolean), L = pool(), uniq = $('#dr-u').value == '1';
    if (!P.length) return toast('اكتب منصبًا واحدًا على الأقل'); if (!L.length) return toast('لا مشاركين في القرعة'); if (uniq && L.length < P.length) return toast(`المشاركون (${L.length}) أقل من المناصب (${P.length})`);
    DR = { did: 'd' + uid(), t: $('#dr-t').value.trim(), prizes: P, pool: L.map(s => ({ num: s.num, name: fullName(s) })), pdesc: desc(), uniq, order: $('#dr-o').value == 'r' ? P.map((x, i) => i).reverse() : P.map((x, i) => i), res: [], step: 0, saved: false, re: !!V.draw.re };
    V.draw.re = false; drawStage(); };
};
function drawStage() {
  const d = DR, i = d.order[d.step], done = d.step >= d.order.length;
  main.innerHTML = `<section class="stage" id="stage"><small>${esc(MOSQUE())} · ${fmtD(today())}</small><h2>${LAMP} ${esc(d.t)}</h2><p>${d.pool.length} مشاركًا · ${esc(d.pdesc)}</p>
  <div class="roller" id="roll">${done ? 'تمّت القرعة 🌿' : 'جاهز'}</div>
  <div class="tools" style="justify-content:center">${done ? `<button class="btn gold" data-a="drPrint">🖨 اطبع النتيجة</button><button class="btn ghost" data-a="drNew" style="color:#FFF3D6;border-color:#FFF3D6aa">قرعة جديدة</button>` : `<button class="btn gold big" data-a="drGo" id="drgo">${LAMP} اسحب: ${esc(d.prizes[i])}</button>`}<button class="btn ghost sm" data-a="drFull" style="color:#FFF3D6;border-color:#FFF3D6aa">⛶ ملء الشاشة</button>${done ? '' : '<button class="btn ghost sm" data-a="drStop" style="color:#FFF3D6;border-color:#FFF3D6aa">إيقاف</button>'}</div>
  <div class="prizes">${d.prizes.map((p, k) => `<div class="${!done && k == i ? 'now' : ''}"><b>${esc(p)}</b><em>${d.res[k] ? '🏅 ' + esc(d.res[k].name) : '…'}</em></div>`).join('')}</div>
  <small>السحب عشوائي من مولّد التشفير في المتصفح، وتُحفظ النتيجة في سجل ${esc(THE())}.</small></section>`;
}
Object.assign(A5, {
  drAll() { main.querySelectorAll('#dr-man input').forEach(x => x.checked = true); $('#drf').dispatchEvent(new Event('change')); },
  drNone() { main.querySelectorAll('#dr-man input').forEach(x => x.checked = false); $('#drf').dispatchEvent(new Event('change')); },
  async drGo(el) {
    const d = DR; if (!d || d.busy) return; d.busy = true; el.disabled = true;
    const i = d.order[d.step], taken = new Set(d.uniq ? d.res.filter(Boolean).map(w => w.num) : []), L = d.pool.filter(p => !taken.has(p.num)), win = L[rnd(L.length)], r = $('#roll');
    r.classList.remove('win'); let t = 0, delay = 45; const total = 3200 + rnd(900);
    await new Promise(res => { const tick = () => { r.textContent = L[rnd(L.length)].name; t += delay; delay = Math.min(260, delay * 1.08); if (t < total) setTimeout(tick, delay); else res(); }; tick(); });
    r.textContent = '🏅 ' + win.name; r.classList.add('win'); beep(true);
    d.res[i] = win; d.step++;
    await emit('draw', { did: d.did, t: d.t, d: today(), prizes: d.prizes, pool: d.pool.length, pdesc: d.pdesc, res: d.prizes.map((x, k) => d.res[k] || null), re: d.re ? 1 : 0 });
    d.busy = false; setTimeout(() => { if (DR === d && VIEW == 'draw') drawStage(); }, 1600);
  },
  drFull() { const s = $('#stage'); try { s.requestFullscreen && s.requestFullscreen().catch(() => {}); } catch (e) {} },
  async drStop() { const r = await ask2('<h2>إيقاف القرعة؟</h2><p class="mut">ما سُحب يبقى محفوظًا في السجل.</p>', [['ok', 'أوقفها', 'danger'], ['', 'متابعة', 'ghost']]); if (r.k != 'ok') return; DR = null; V.draw(); },
  drNew() { DR = null; V.draw(); },
  drPrint() { const d = S.draws[DR.did]; if (!d) return; $('#print').innerHTML = recHTML({ t: '💡 ' + d.t, sub: `${fmtD(d.d)} · ${d.pool} مشاركًا · ${d.pdesc}`, rows: [{ head: ['المنصب', 'الفائز', 'الرقم'], body: d.prizes.map((p, k) => [p, (d.res[k] || {}).name || '—', (d.res[k] || {}).num || '']) }] }); window.print(); },
  drLog() { V.records.t = 'draw'; go('records'); }
});
{ const _g = go; go = function (v) { if (v != 'draw') DR = null; // قرعة لم تكتمل تبقى في السجل بما سُحب منها
  const r = _g(v); credit(); const ni = document.querySelector('nav button[data-v="draw"] i'); if (ni) ni.innerHTML = LAMP; return r; }; }

/* ---------- 5) الإصدار، سجل التحديثات، الأجهزة المرخصة ---------- */
function credit() { document.querySelectorAll('.foot .credit').forEach(c => { c.innerHTML = `تطوير donialabstech · <span class="vlink" data-v="changes">الإصدار ${APPV}</span>`; }); }
V.changes = function () {
  main.innerHTML = back() + head('🆕 سجل التحديثات', `الإصدار الحالي ${APPV} · ${fmtD(APPD)}`) + CHANGES.map((c, i) => `<div class="panel"><h3>${i ? '' : '🆕 '}الإصدار ${c[0]} <small class="mut">· ${fmtD(c[1])}</small></h3><ul style="margin:8px 0 0;padding-inline-start:20px">${c[2].map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('') + (META.me && ME() ? '' : footer());
};
const uaShort = () => { const u = navigator.userAgent, os = /Android/.test(u) ? 'أندرويد' : /iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'جهاز', br = /Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Firefox/.test(u) ? 'Firefox' : /Safari/.test(u) ? 'Safari' : ''; let app = false; try { app = matchMedia('(display-mode: standalone)').matches; } catch (e) {} return os + (br ? ' · ' + br : '') + (app ? ' · تطبيق مثبّت' : ''); };
function regDev() {
  if (window.QS_DEMO || !S || !META.me || !ME()) return; const c = S.devs[META.dev] || {};
  if (c.ver != APPV || c.u != META.me || c.ua != uaShort() || !!c.gs != !!META.gs) emit('dev', { id: META.dev, ver: APPV, u: META.me, ua: uaShort(), gs: META.gs ? 1 : 0 });
}
const ago = ts => { if (!ts) return '—'; const m = Math.round((Date.now() - ts) / 60000); return m < 2 ? 'الآن' : m < 60 ? 'منذ ' + m + ' دقيقة' : m < 1440 ? 'منذ ' + Math.round(m / 60) + ' ساعة' : fmtD(dstr(new Date(ts))); };
function devPanel() {
  const adm = isAdmin(), all = Object.values(S.devs).filter(d => d.id && (d.ver || (d.users || []).length)).sort((a, b) => (b.last || 0) - (a.last || 0)), me = S.devs[META.dev] || { id: META.dev };
  const L = adm ? all : all.filter(d => d.id == META.dev), name = d => d.n || d.ua || 'جهاز (نسخة قديمة)';
  const p = document.createElement('div'); p.className = 'panel dl'; p.id = 'devp';
  p.innerHTML = `<h3>📱 الأجهزة المرخصة${adm ? ` <span class="pill ok">${all.length}</span>` : ''} · <span class="mut" style="font-size:14px">إصدار المنصة <b>${APPV}</b> (${fmtD(APPD)}) <button class="btn ghost sm" data-v="changes">🆕 ما الجديد</button></span></h3>
  <div class="${META.gs ? (META.unsent.length ? 'warnbox panel' : 'okbar') : 'warnbox panel'}">${META.gs ? (META.unsent.length ? `⏳ هذا الجهاز مربوط، وفيه ${META.unsent.length} تسجيلًا لم يُرسل بعد. تحقق من الإنترنت ثم «زامن الآن».` : `✔ هذا الجهاز مربوط بقاعدة ${esc(THE())} ومتزامن${lastSync ? ' · آخر مزامنة ' + ago(lastSync) : ''}.`) : `⚠️ هذا الجهاز <b>غير مربوط</b> بقاعدة ${esc(THE())}: ما يُسجَّل فيه لا يظهر في الأجهزة الأخرى. اربطه برمز الربط من جهاز المدير (خروج ← «ربط هذا الجهاز»).`}</div>
  <div class="scroll"><table class="devt"><tr><th>الجهاز</th><th>المستعمل</th><th>الإصدار</th><th>آخر نشاط</th><th>الربط</th>${adm ? '<th></th>' : ''}</tr>${L.map(d => `<tr><td>${d.id == META.dev ? '⭐ ' : ''}${esc(name(d))}${d.id == META.dev ? ' <span class="pill">هذا الجهاز</span>' : ''}</td><td>${esc([...new Set([d.u, ...(d.users || [])].filter(Boolean))].map(u => (S.users[u] || {}).name).filter(Boolean).join('، ') || '—')}</td><td>${d.ver ? (d.ver == APPV ? `<span class="pill ok">${esc(d.ver)}</span>` : `<span class="pill warn">${esc(d.ver)} · يحتاج تحديثًا</span>`) : '<span class="pill warn">قديم</span>'}</td><td>${ago(d.last)}</td><td>${d.id == META.dev ? (META.gs ? '✔' : '✖') : d.gs === 0 ? '✖' : '✔'}</td>${adm ? `<td><button class="btn ghost sm" data-a="devName" data-d="${esc(d.id)}">✏️ تسمية</button></td>` : ''}</tr>`).join('') || '<tr><td class="mut">لا أجهزة بعد</td></tr>'}</table></div>
  <div class="tools">${META.gs ? '<button class="btn ghost sm" data-a="syncNow">🔄 زامن الآن</button><button class="btn ghost sm" data-a="pullAll">⬇ أعد جلب كل البيانات</button>' : ''}</div>
  <p class="mut" style="font-size:12.5px">«الجهاز المرخص» هو كل جهاز رُبط برمز الربط وسجّل نشاطًا. الجهاز الذي لا يظهر هنا لم يُرسل شيئًا إلى قاعدة ${esc(THE())}.</p>`;
  return p;
}
function certCfgPanel() {
  const c = msCfg(), sig = sigCfg(), p = document.createElement('div'); p.className = 'panel dl'; p.id = 'certcfg';
  p.innerHTML = `<h3>🏅 الإنجازات والشهادات</h3><div class="form">
   <label class="wide">الأحزاب التي تستحق شهادة (أرقام مفصولة بفاصلة)<input id="ms-hz" dir="ltr" value="${esc((c.hz || []).join(', '))}"></label>
   <label>ختم القرآن<select id="ms-kh"><option value="1"${c.khatm ? ' selected' : ''}>شهادة عند الختم</option><option value="0"${c.khatm ? '' : ' selected'}>دون</option></select></label>
   <label>كأس رجال الفجر<select id="ms-cup"><option value="1"${c.cup ? ' selected' : ''}>شهادة عند كل كأس</option><option value="0"${c.cup ? '' : ' selected'}>دون</option></select></label>
   ${sig.map((x, i) => `<label>صفة الموقّع ${i + 1}<input id="sg-l${i}" maxlength="40" value="${esc(x[0])}"></label><label>الاسم${i == 1 ? ' (فارغ = معلم الفوج تلقائيًا)' : ''}<input id="sg-n${i}" maxlength="60" value="${esc(x[1])}"></label>`).join('')}
  </div><div class="tools"><button class="btn" data-a="msSave">حفظ</button><button class="btn ghost" data-v="certs">🏅 صفحة الشهادات</button></div>`;
  return p;
}
{ const _s = V.settings; V.settings = function () {
  _s(); const h = main.querySelector('.head'); if (!h) return;
  h.after(devPanel()); if (isAdmin()) $('#devp').after(certCfgPanel());
}; }
Object.assign(A5, {
  async devName(el) { const d = S.devs[el.dataset.d] || {}; const r = await ask2(`<h2>✏️ تسمية الجهاز</h2><label class="form"><span class="mut">الاسم (مثلًا: هاتف الباب، حاسوب الإدارة، هاتف المعلم أحمد)</span><input name="n" maxlength="40" value="${esc(d.n || '')}"></label>`, [['ok', 'حفظ'], ['', 'إلغاء', 'ghost']]); if (r.k != 'ok') return; await emit('dev', { id: el.dataset.d, n: (r.v.n || '').trim() }); V.settings(); },
  async pullAll(el) { const r = await ask2('<h2>⬇ إعادة جلب كل البيانات</h2><p class="mut">يقرأ هذا الجهاز سجل المسجد من بدايته ليكمل ما قد ينقصه. لا يُحذف شيء ولا يتكرر.</p>', [['ok', 'ابدأ'], ['', 'إلغاء', 'ghost']]); if (r.k != 'ok') return; META.seq = 0; persist(); toast('جارٍ الجلب…'); await sync(); toast('اكتمل الجلب'); V.settings(); },
  async msSave() { const hz = [...new Set($('#ms-hz').value.split(/[,،\s]+/).map(Number).filter(v => v > 0 && v < 60))].sort((a, b) => a - b);
    await emit('cfg', { ms: { hz, khatm: $('#ms-kh').value == '1', cup: $('#ms-cup').value == '1' }, sig: [0, 1, 2].map(i => [$('#sg-l' + i).value.trim(), $('#sg-n' + i).value.trim()]) }); toast('حُفظت إعدادات الشهادات'); V.settings(); }
});
function whatsNew() {
  if (window.QS_DEMO || !META.me || !ME() || VIEW == 'scr' || dlg.open) return; let seen = ''; try { seen = localStorage.getItem('seenv') || ''; } catch (e) {}
  if (seen == APPV) return; try { localStorage.setItem('seenv', APPV); } catch (e) {}
  const c = CHANGES[0]; dlg.innerHTML = `<div class="dl"><h2>🆕 تحدّثت المنصة إلى الإصدار ${APPV}</h2><ul style="margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:6px">${c[2].map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="tools"><button class="btn" data-a="close">حسنًا</button><button class="btn ghost" data-v="changes">سجل التحديثات</button></div></div>`; dlg.showModal();
}
addEventListener('load', () => setTimeout(() => { credit(); regDev(); whatsNew(); }, 2500));
setInterval(regDev, 5 * 60000);

/* ---------- 6) مخطط الحفظ: محرّر بالحزب ثم الثُّمن ---------- */
boardHTML = function (s, ed) {
  const p = s.p || 0, full = Math.floor(p / 8); let h = '';
  for (let i = 0; i < 60; i++) {
    const st = i < full ? (s.weak.includes(i) ? 'weak' : 'done') : i == full && p < 480 ? 'cur' : '';
    let dots = ''; for (let j = 0; j < 8; j++) { const k = i * 8 + j; dots += `<i class="${k < p ? 'd' : k == p && st == 'cur' ? 'c' : ''}"></i>`; }
    const tag = ed ? 'button' : 'div';
    h += `<${tag} class="hz2 ${st}"${ed ? ` type="button" data-a="thEdit" data-n="${esc(s.num)}" data-i="${i}" title="الحزب ${H(i)}"` : ''}><b>${H(i)}</b><span class="dots">${dots}</span></${tag}>`;
  }
  return `<div class="hzbar"><span class="pospill">📍 ${esc(pos(s))}</span>${ed ? `<button class="btn sm" type="button" data-a="thEdit" data-n="${esc(s.num)}">✏️ تحديد الموضع</button>` : ''}</div><div class="hzb">${h}</div>
  <div class="lg"><span><i style="background:#E3F4EA;border-color:#22865A"></i>محفوظ</span><span><i style="background:#FDF0DC;border-color:#D9822B"></i>يحتاج مراجعة</span><span><i style="background:#FFF7DD;border-color:#C9962A"></i>الحزب الحالي</span><span><i style="border-color:var(--line)"></i>لم يُحفظ</span><span>· كل نقطة ثُمن (8 أثمان في الحزب)</span></div>`;
};
let TE = null;
function thEditor() {
  const s = S.stu[TE.num]; if (!s) return; let d = $('#dlgE'); if (!d) { d = document.createElement('dialog'); d.id = 'dlgE'; document.body.append(d); d.addEventListener('close', () => { TE = null; }); d.oncancel = e => { e.preventDefault(); TE && TE.step == 't' ? (TE.step = 'h', thEditor()) : d.close(); }; }
  const p = s.p || 0, full = Math.floor(p / 8), canUndo = s.pprev != null && s.pprev !== p;
  const top = `<div class="head"><div><h2>📖 موضع الحفظ · ${esc(fullName(s))}</h2><p>الموضع الآن: <span class="pospill">${esc(pos(s))}</span></p></div><button class="btn ghost sm" data-e="x">✖ إغلاق</button></div>
  ${TE.msg ? `<div class="okbar">✔ ${esc(TE.msg)}</div>` : ''}
  <div class="tools"><button class="btn ghost sm" data-e="m1"${p <= 0 ? ' disabled' : ''}>− ثُمن واحد</button><button class="btn ghost sm" data-e="p1"${p >= 480 ? ' disabled' : ''}>＋ ثُمن واحد</button><button class="btn ghost sm" data-e="undo"${canUndo ? '' : ' disabled'} title="يرجع الموضع إلى ما كان قبل آخر تعديل">↶ تراجع عن آخر تعديل${canUndo ? ' (' + esc(posOf(s.pprev)) + ')' : ''}</button></div>`;
  let body;
  if (TE.step == 'h') {
    let g = ''; for (let i = 0; i < 60; i++) { const st = i < full ? (s.weak.includes(i) ? 'weak' : 'done') : i == full && p < 480 ? 'cur' : ''; let dots = ''; for (let j = 0; j < 8; j++) { const k = i * 8 + j; dots += `<i class="${k < p ? 'd' : k == p && st == 'cur' ? 'c' : ''}"></i>`; } g += `<button class="hz2 ${st}" data-e="h" data-i="${i}"><b>${H(i)}</b><span class="dots">${dots}</span></button>`; }
    body = `<div class="steph"><em>1</em>اختر الحزب</div><div class="hzb">${g}</div>`;
  } else {
    const i = TE.i, sel = TE.sel; let t = '';
    for (let j = 1; j <= 8; j++) { const k = i * 8 + j; t += `<button class="th ${k <= p ? 'd' : k == p + 1 ? 'c' : ''}${sel === j ? ' sel' : ''}" data-e="t" data-j="${j}"><b>الثُّمن ${j}</b><small>${k <= p ? '✔ محفوظ' : k == p + 1 ? '◀ الحالي' : ''}</small></button>`; }
    const np = sel === null ? null : i * 8 + sel;
    body = `<div class="steph"><em>2</em>الحزب ${H(i)}: اختر آخر ثُمن أتمّ حفظه</div><div class="ths">${t}</div>
    <div class="tools" style="margin-top:8px"><button class="btn ghost sm${sel === 0 ? ' sel' : ''}" data-e="t" data-j="0" style="${sel === 0 ? 'outline:3px solid var(--blue)' : ''}">لم يبدأ هذا الحزب بعد</button><button class="btn ghost sm" data-e="t" data-j="8">أتمّ الحزب كله</button></div>
    ${np === null ? '' : `<div class="preview">الموضع الجديد: <b>${esc(posOf(np))}</b></div>`}
    <div class="tools"><button class="btn" data-e="save"${np === null || np === p ? ' disabled' : ''}>✔ احفظ</button><button class="btn ghost" data-e="back">↩ رجوع إلى الأحزاب</button></div>`;
  }
  d.innerHTML = `<div class="dl">${top}${body}</div>`;
  d.onclick = async e => { e.stopPropagation(); const b = e.target.closest('[data-e]'); if (!b || b.disabled) return; const k = b.dataset.e; TE.msg = '';
    if (k == 'x') return d.close();
    if (k == 'h') { TE.step = 't'; TE.i = +b.dataset.i; TE.sel = null; return thEditor(); }
    if (k == 't') { TE.sel = +b.dataset.j; return thEditor(); }
    if (k == 'back') { TE.step = 'h'; TE.sel = null; return thEditor(); }
    if (k == 'save') return setP(TE.i * 8 + TE.sel, 'حُفظ الموضع');
    if (k == 'p1') return setP(Math.min(480, p + 1), 'أُضيف ثُمن');
    if (k == 'm1') return setP(Math.max(0, p - 1), 'أُنقص ثُمن');
    if (k == 'undo') return setP(s.pprev, 'تمّ التراجع');
  };
  if (!d.open) d.showModal();
}
const posOf = p => p >= 480 ? 'خاتم القرآن' : 'الحزب ' + H(Math.floor(p / 8)) + ' · الثُّمن ' + (p % 8 + 1) + (p % 8 ? ' (أتمّ ' + p % 8 + ' أثمان)' : ' (بداية الحزب)');
async function setP(np, msg) {
  const s = S.stu[TE.num]; if (!s || np == null || np === s.p) return; await emit('stu', { num: s.num, p0: np, p0ts: Date.now(), pprev: s.p });
  if (!TE) return; TE.step = 'h'; TE.sel = null; TE.msg = msg + ': ' + posOf(np); reopen(s.num); if (VIEW == 'recite') V.recite(); thEditor();
}
Object.assign(A5, {
  thEdit(el) { const s = S.stu[el.dataset.n]; if (!s || !canEdit(s)) return; TE = { num: s.num, step: el.dataset.i !== undefined ? 't' : 'h', i: +el.dataset.i || 0, sel: null, msg: '' }; thEditor(); },
  thAsk(el) { return A5.thEdit(el); }
});

/* ---------- القوائم ---------- */
(() => {
  const ins = (L, after, item) => { if (L.some(n => n[0] == item[0])) return; const i = L.findIndex(n => n[0] == after); L.splice(i < 0 ? L.length : i + 1, 0, item); };
  for (const r of ['admin', 'teacher']) { const L = NAV[r]; ins(L, 'exams', ['certs', '🏅', 'الشهادات', 'var(--gold)']); ins(L, 'certs', ['records', '🗂', 'السجلات', 'var(--blue)']); ins(L, 'records', ['draw', '💡', 'القرعة', 'var(--purple)']); L.push(['changes', '🆕', 'التحديثات', 'var(--muted)']); }
  if (typeof PUBV != 'undefined') PUBV.push('changes');
})();
GUIDE.push(['🏅', 'الشهادات، السجلات، القرعة', [
  'الشهادات: تحددون في الإعدادات الأحزاب التي تستحق شهادة (5، 10، 20…) والختم وكأس رجال الفجر، وأسماء الموقّعين: إمام المسجد، المعلم، رئيس اللجنة الدينية. عند بلوغ الطالب إنجازًا تظهر تهنئة، وتنتقل الشهادة إلى «🏅 الشهادات» حتى تُطبع. «✔ سُلّمت سابقًا» لما سُلّم قبل المنصة.',
  'السجلات: من «🗂 السجلات» اختاروا النوع والفوج والشهر: قائمة الطلاب، الحضور الشهري، الحفظ، الأولياء، الشهادات، القرعات. «طباعة» أو «Excel».',
  'القرعة: من «💡 القرعة» اكتبوا المناصب سطرًا سطرًا، واختاروا المشاركين (الكل، فوج، المتساوون في رجال الفجر، أو يدويًا)، ثم «ابدأ» و«اسحب» لكل منصب. تُحفظ النتيجة في السجل باسم من أجراها.',
  'ترتيب رجال الفجر: من تساوت نقاطهم في المركز نفسه والميدالية نفسها (1، 1، 2).',
  'الأجهزة المرخصة ورقم الإصدار: في «الإعدادات». الجهاز غير المربوط يظهر عليه تنبيه، لأن ما يُسجَّل فيه لا يصل إلى الأجهزة الأخرى.']]);
