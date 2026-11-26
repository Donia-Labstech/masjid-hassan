'use strict';
/* ============================================================
   a8 · إضافات نوفمبر 2026 (حقن فوق الكود القائم دون تغيير البيانات)
   - حذف الطالب (أرشفة قابلة للاسترجاع) وتغيير فوجه
   - نوع البطاقة: حلقات القرآن 📖 / رجال الفجر 🌙 / الاثنين
   - أوسمة الخُلق: تأكيد قبل المنح وإمكانية السحب
   - خريطة الحفظ: كل حزب مقسّم ثمانية أثمان، وتحديد الثُّمن بالضغط
   - طلبات التسجيل: إخفاء المرفوض والمعالَج، «تم التسجيل» للإدارة والولي
   - البرنامج: الدروس المسائية مع فضيلة الشيخ، مسابقة رمضان، وغيرها
   - الحملات التطوعية وجمع التبرعات
   - بطاقة الأمانة قبل الامتحان عن بعد
   كل الأنواع الجديدة أحداث إضافية في السجل؛ السجلات القديمة تبقى كما هي.
   ============================================================ */
const CT = { q: ['حلقات القرآن', '📖'], f: ['رجال الفجر', '🌙'], qf: ['حلقات القرآن · رجال الفجر', '📖🌙'] };
const ctOf = s => CT[s && s.ct] ? s.ct : 'qf'; // الطلاب القدامى: البطاقة للاثنين كما كانت
const SHEIKH = () => CFG.sheikh || 'فضيلة الشيخ';
const IC_BOOK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 5.2c3.2-1.3 6.4-1 9 1v13.6c-2.6-1.8-5.8-2.1-9-.9z"/><path d="M21.5 5.2c-3.2-1.3-6.4-1-9 1v13.6c2.6-1.8 5.8-2.1 9-.9z"/></svg>';
const IC_MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 2.5a9.5 9.5 0 1 0 7 15.9A8 8 0 0 1 14.5 2.5z"/></svg>';
const ctIcons = c => (c.includes('q') ? `<span class="cti" title="حلقات القرآن">${IC_BOOK}</span>` : '') + (c.includes('f') ? `<span class="cti" title="رجال الفجر">${IC_MOON}</span>` : '');

/* ---------- تنسيق ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
.board2{display:grid;grid-template-columns:repeat(auto-fill,minmax(50px,1fr));gap:5px}
.hz{border:1px solid var(--line);border-radius:8px;padding:3px 3px 4px;text-align:center;font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums;background:var(--paper)}
.hz.full{border-color:var(--ok);color:var(--ok);font-weight:600}.hz.w{border-color:var(--warn);color:var(--warn)}.hz.cur{border-color:var(--blue);color:var(--blue);font-weight:600}
.seg{display:grid;grid-template-columns:repeat(4,1fr);gap:2px;margin-top:2px}
.seg i{height:7px;border-radius:2px;background:color-mix(in srgb,var(--muted) 22%,transparent);display:block}
.seg i.d{background:var(--ok)}.hz.w .seg i.d{background:var(--warn)}.seg i.c{background:var(--blue)}
.board2.ed .seg i{height:11px;cursor:pointer}.board2.ed .seg i:hover{outline:2px solid var(--gold)}
.legend{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12.5px;color:var(--muted);margin-top:6px}.legend i{display:inline-block;width:12px;height:8px;border-radius:2px;margin-inline-end:4px;vertical-align:middle}
.card header .ctis{margin-inline-start:auto;display:flex;gap:4px}.cti svg{width:20px;height:20px;fill:#E8C468;display:block}
.card .ctl{color:#1F6B4F!important;font-weight:600}
.ctsel{font-size:13px;padding:3px 6px}
#dlg2{border:1px solid var(--line);border-radius:18px;background:var(--paper);color:var(--ink);padding:20px;width:min(480px,calc(100vw - 24px))}#dlg2::backdrop{background:rgba(5,20,15,.55)}
.khb{display:inline-flex;gap:0;align-items:stretch}.khb .btn{border-radius:9px 0 0 9px}.khb .btn+.btn{border-radius:0 9px 9px 0;border-inline-start:0;padding-inline:8px}
.prog{border-inline-start:5px solid var(--c,var(--emerald))}.prog .k{font-size:12.5px;color:var(--c,var(--gold))}.prog h3{margin:2px 0 6px}.prog .meta{display:flex;flex-wrap:wrap;gap:6px 14px;color:var(--muted);font-size:13.5px}
.camp{border-inline-start:5px solid var(--c,var(--teal))}.bar{height:12px;border-radius:99px;background:color-mix(in srgb,var(--muted) 20%,transparent);overflow:hidden;margin:8px 0 4px}.bar b{display:block;height:100%;background:linear-gradient(90deg,var(--mint),var(--gold))}
.acc{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px}.acc .code{background:var(--bg);border:1px dashed var(--gold);border-radius:8px;padding:2px 10px;font-size:14px}
.off{opacity:.55}
.amana{text-align:center;border:2px solid var(--gold);background:linear-gradient(135deg,color-mix(in srgb,var(--gold) 14%,var(--paper)),var(--paper))}
.amana .q{color:var(--emerald);font-size:1.6em}.amana .hd{font-family:var(--quran);font-size:20px;color:var(--red)}
.myreq td{white-space:normal}
@media print{#print .card header .ctis svg{width:18px;height:18px}}
</style>`);

/* ---------- نافذة تأكيد ثانية فوق ملف الطالب ---------- */
function ask2(html, btns) {
  let d = $('#dlg2'); if (!d) { d = document.createElement('dialog'); d.id = 'dlg2'; document.body.append(d); }
  return new Promise(res => {
    d.innerHTML = `<div class="dl">${html}<div class="tools">${btns.map(b => `<button class="btn ${b[2] || ''}" type="button" data-k2="${b[0]}">${b[1]}</button>`).join('')}</div></div>`;
    const vals = () => Object.fromEntries([...d.querySelectorAll('[name]')].map(i => [i.name, i.value]));
    let out = false; const end = (k, v) => { if (out) return; out = true; d.close(); res({ k, v }); };
    d.onclick = e => { e.stopPropagation(); const b = e.target.closest('[data-k2]'); if (b) end(b.dataset.k2, vals()); else if (e.target === d) end('', {}); };
    d.oncancel = e => { e.preventDefault(); end('', {}); };
    d.showModal(); const f = d.querySelector('[data-k2]'); if (f) f.focus();
  });
}

/* ---------- محتوى عام للزوار: البرنامج والحملات والمقالات من جدول المسجد ---------- */
let PEV = []; try { PEV = JSON.parse(localStorage.getItem('pub:' + (CFG.prefix || 'Q')) || '[]'); } catch (e) {}
let pubT = 0;
async function fetchPub(force) {
  const url = window.QS_DEMO ? '' : CFG.gs || META.gs; if (!url || (!force && Date.now() - pubT < 5 * 60000)) return; pubT = Date.now();
  try { const j = await _api8(url, { action: 'public' }); if (!j || !j.ok || !Array.isArray(j.events)) return;
    PEV = j.events; try { localStorage.setItem('pub:' + (CFG.prefix || 'Q'), JSON.stringify(PEV)); } catch (e) {}
    rebuild(); const a = document.activeElement; if (['home', 'program', 'camps', 'blog'].includes(VIEW) && !dlg.open && !(a && a.matches && a.matches('main input,main textarea,main select'))) V[VIEW]();
  } catch (e) {}
}

/* ---------- الحالة: إضافات على الحالة المشتقة من السجل ---------- */
{ const _rb = rebuild; rebuild = function () {
  _rb();
  const evs = [...EV, ...PEV.filter(e => e && !EVM.has(e.id))].sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1));
  S.kh = {}; S.prog = {}; S.camp = {};
  const pubPosts = [];
  for (const e of evs) {
    const d = e.d || {};
    switch (e.type) {
      case 'kh': { const k = S.kh[d.num] || (S.kh[d.num] = {}); k[d.k] = Math.max(0, (k[d.k] || 0) + (d.x ? -1 : 1)); break; }
      case 'reqdone': if (S.reqs[d.rid]) { S.reqs[d.rid].st = d.st; if (d.num) S.reqs[d.rid].num = d.num; } break; // يُعاد بعد كل الطلبات: لا يضيع القبول إن تأخرت ساعة الجهاز
      case 'reqhide': if (S.reqs[d.rid]) S.reqs[d.rid].hid = !!d.h; break;
      case 'prog': if (d.del) delete S.prog[d.pid]; else S.prog[d.pid] = Object.assign(S.prog[d.pid] || { ts: e.ts }, d); break;
      case 'camp': if (d.del) delete S.camp[d.cid]; else S.camp[d.cid] = Object.assign(S.camp[d.cid] || { ts: e.ts }, d); break;
      case 'post': if (!EVM.has(e.id)) pubPosts.push(Object.assign({ ts: e.ts }, d)); break;
    }
  }
  for (const p of pubPosts) { if (p.del) S.posts = S.posts.filter(x => x.pid != p.pid); else if (!S.posts.some(x => x.pid == p.pid)) S.posts.unshift(p); }
  for (const s of Object.values(S.stu)) {
    if (s.p0 == null) continue; // موضع حُدّد يدويًا بالثُّمن، ثم يُضاف ما بعده من حصص الحفظ
    let p = Math.max(0, Math.min(480, +s.p0 || 0));
    for (const r of [...(S.rec[s.num] || [])].reverse()) if (r.k == 'n' && r.gr < 3 && r.ts > (+s.p0ts || 0)) p = Math.min(480, p + 1);
    s.p = p;
  }
}; }

/* api: نحفظ رقم طلب الحجز لمتابعة حالته من هاتف الولي */
const _api8 = api;
api = async function (url, o) {
  const j = await _api8(url, o);
  if (o && o.action == 'request' && j && j.ok && j.rid) { myReqs.add(j.rid, o.data || {}); setTimeout(() => { if (VIEW == 'join') myReqs.panel(); }, 50); }
  return j;
};
const myReqs = {
  key: 'myreqs:' + (CFG.prefix || 'Q'),
  all() { try { return JSON.parse(localStorage.getItem(this.key) || '[]'); } catch (e) { return []; } },
  add(rid, d) { const a = this.all().filter(x => x.rid != rid); a.unshift({ rid, name: ((d.name || '') + ' ' + (d.surname || '')).trim(), ts: Date.now() }); try { localStorage.setItem(this.key, JSON.stringify(a.slice(0, 10))); } catch (e) {} },
  async panel() {
    const L = this.all(), url = window.QS_DEMO ? '' : CFG.gs || META.gs; if (!L.length || !url || main.querySelector('#myreqs')) return;
    main.querySelector('.foot') ? main.querySelector('.waqf').insertAdjacentHTML('beforebegin', '<div class="panel" id="myreqs"><h3>📨 متابعة طلباتكم</h3><p class="mut">جارٍ التحقق…</p></div>') : main.insertAdjacentHTML('beforeend', '<div class="panel" id="myreqs"><h3>📨 متابعة طلباتكم</h3><p class="mut">جارٍ التحقق…</p></div>');
    let st = {}; try { const j = await _api8(url, { action: 'reqst', rids: L.map(x => x.rid) }); if (!j.ok) throw 0; st = j.st || {}; } catch (e) { const p = $('#myreqs'); if (p) p.remove(); return; }
    const p = $('#myreqs'); if (!p) return;
    p.innerHTML = `<h3>📨 متابعة طلباتكم</h3><div class="scroll"><table class="myreq">${L.map(x => { const r = st[x.rid] || {};
      return `<tr><td>${esc(x.name || 'طلب')}<br><small class="mut">${fmtD(dstr(new Date(x.ts)))}</small></td><td>${r.st == 'ok' ? `<span class="pill ok">✅ تم التسجيل</span>${r.num ? ` <span class="code">${esc(r.num)}</span>` : ''}<br><small class="mut">تسلّمكم الإدارة رمز الولي لبوابة الأولياء.</small>` : r.st == 'no' ? '<span class="pill bad">لم يُقبل الطلب</span><br><small class="mut">للاستفسار تواصلوا مع الإدارة.</small>' : '<span class="pill warn">⏳ قيد الدراسة</span>'}</td></tr>`; }).join('')}</table></div>`;
  }
};
{ const _j = V.join; V.join = function () { _j(); myReqs.panel(); }; }

/* ---------- الطلاب: القائمة مع نوع البطاقة، والأرشيف ---------- */
const canEdit = s => isAdmin() || (s && myGroups().includes(s.g));
V.students = function () {
  let q = V.students.q || '', g = V.students.g || '', adm = isAdmin();
  main.innerHTML = head(adm ? 'الطلاب' : 'طلابي', 'اضغط على الطالب لفتح ملفه' + (adm ? '، واختر نوع بطاقته من عمود «البطاقة»' : ''), `<div class="tools"><input id="q" type="search" placeholder="ابحث بالاسم أو الرقم" value="${esc(q)}"><select id="fg"><option value="">كل الأفواج</option>${myGroups().map(x => `<option value="${x}"${x == g ? ' selected' : ''}>${esc(S.groups[x].n)}</option>`).join('')}${adm ? `<option value="-"${g == '-' ? ' selected' : ''}>دون فوج</option>` : ''}</select>${adm ? '<button class="btn" data-a="newS">تسجيل طالب</button><button class="btn ghost" data-a="csv">تصدير CSV</button>' : ''}</div>`) + '<div class="panel scroll"><table id="tb"></table></div>' + (adm ? '<div id="arch"></div>' : '');
  const draw = () => {
    const L = myStudents().filter(s => (!g || (g == '-' ? !s.g || !S.groups[s.g] : s.g == g)) && (fullName(s) + s.num).includes(q)).sort((a, b) => a.num < b.num ? -1 : 1);
    $('#tb').innerHTML = '<tr><th>الرقم</th><th>الاسم واللقب</th><th>الفوج</th><th>البطاقة</th><th>الهاتف</th><th>الحفظ</th><th>الفجر</th></tr>' + (L.map(s => { const f = fajrStats(s.num), c = ctOf(s);
      return `<tr class="click" data-s="${esc(s.num)}"><td class="code">${esc(s.num)}</td><td>${esc(fullName(s))}</td><td>${esc(gName(s.g))}</td><td>${adm ? `<select class="ctsel" data-n="${esc(s.num)}" aria-label="نوع البطاقة">${Object.entries(CT).map(([k, v]) => `<option value="${k}"${k == c ? ' selected' : ''}>${v[1]} ${k == 'qf' ? 'الاثنين معًا' : v[0]}</option>`).join('')}</select>` : CT[c][1]}</td><td dir="ltr">${esc(s.phone || '')}</td><td>${Math.floor(s.p / 8)} حزبًا${s.p % 8 ? ' و' + (s.p % 8) + ' أثمان' : ''}</td><td>${f.cur} 🌙 ${'🏆'.repeat(f.cups)}</td></tr>`; }).join('') || '<tr><td>لا يوجد طلاب</td></tr>');
  };
  draw(); $('#q').oninput = e => { q = V.students.q = e.target.value.trim(); draw(); }; $('#fg').onchange = e => { g = V.students.g = e.target.value; draw(); };
  if (adm) archHTML();
};
V.students.q = ''; V.students.g = '';
function archHTML() {
  const A = Object.values(S.stu).filter(s => s.off).sort((a, b) => a.num < b.num ? -1 : 1), el = $('#arch'); if (!el) return;
  el.innerHTML = A.length ? `<details class="panel"><summary style="cursor:pointer"><b>🗄 الموقوفون والمحذوفون (${A.length})</b> <span class="mut" style="font-size:13px">بياناتهم محفوظة ويمكن إرجاعهم</span></summary><div class="scroll" style="margin-top:8px"><table>${A.map(s => `<tr class="off"><td class="code">${esc(s.num)}</td><td>${esc(fullName(s))}</td><td>${esc(gName(s.g))}</td><td>${s.del ? '<span class="pill bad">محذوف</span>' : '<span class="pill">موقوف</span>'}</td><td><button class="btn ghost sm" data-a="restS" data-n="${esc(s.num)}">↩ إرجاع</button></td></tr>`).join('')}</table></div></details>` : '';
}
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.ctsel')) e.stopPropagation(); }, true);
document.addEventListener('change', e => {
  const t = e.target; if (!t.classList || !t.classList.contains('ctsel')) return;
  const s = S.stu[t.dataset.n]; if (!s) return;
  emit('stu', { num: s.num, ct: t.value }).then(() => { toast('البطاقة: ' + CT[t.value][0]); t.blur(); });
});

/* ---------- نموذج الطالب: نوع البطاقة، ودون فوج لرجال الفجر فقط ---------- */
{ const _sf = stuForm; stuForm = function (s, req) {
  let h = _sf(s, req); const o = (s && S.stu[s.num]) ? S.stu[s.num] : null, c = ctOf(o || { ct: 'q' });
  h = h.replace(/(<select id="f-g">[\s\S]*?)(<\/select>)/, (m, a, b) => a + `<option value=""${o && !o.g ? ' selected' : ''}>— دون فوج (رجال الفجر فقط) —</option>` + b);
  const ct = `<label>نوع البطاقة<select id="f-ct">${Object.entries(CT).map(([k, v]) => `<option value="${k}"${k == c ? ' selected' : ''}>${v[1]} ${k == 'qf' ? 'الاثنين معًا' : v[0]}</option>`).join('')}</select></label>`;
  return h.replace('</div><div class="tools"><button class="btn" type="submit">', ct + '</div><div class="tools"><button class="btn" type="submit">');
}; }
{ const _of = openForm; openForm = function (s, req) {
  _of(s, req); const f = $('#sf'); if (!f || !f.onsubmit) return; const h = f.onsubmit;
  f.onsubmit = async e => {
    e.preventDefault(); const num = $('#f-num').value.trim().toUpperCase(), ct = $('#f-ct') ? $('#f-ct').value : 'qf';
    const edit = !!(s && S.stu[s.num]), existed = !!S.stu[num];
    if (!$('#f-g').value && ct != 'f') return toast('اختر فوجًا، أو اجعل البطاقة «رجال الفجر» فقط');
    await h(e);
    const st = S.stu[num]; if (!st || (!edit && existed)) return;
    if (ctOf(st) != ct || st.ct == null) await emit('stu', { num, ct });
    if (req && S.reqs[req.rid] && S.reqs[req.rid].st == 'ok' && S.reqs[req.rid].num != num) await emit('reqdone', { rid: req.rid, st: 'ok', num });
    if (VIEW && V[VIEW] && !dlg.open) V[VIEW]();
  };
}; }

/* ---------- ملف الطالب: الخريطة بالأثمان، الأوسمة بتأكيد، تغيير الفوج والحذف ---------- */
function boardHTML(s, ed) {
  const p = s.p || 0, full = Math.floor(p / 8); let h = '';
  for (let i = 0; i < 60; i++) {
    const cls = i < full ? (s.weak.includes(i) ? 'w' : 'full') : i == full && p < 480 ? 'cur' : '';
    let seg = ''; for (let j = 0; j < 8; j++) { const k = i * 8 + j; seg += `<i class="${k < p ? 'd' : k == p ? 'c' : ''}"${ed ? ` data-a="thAsk" data-n="${esc(s.num)}" data-p="${k + 1}" title="الحزب ${H(i)} · الثُّمن ${j + 1}"` : ''}></i>`; }
    h += `<div class="hz ${cls}">${H(i)}<div class="seg">${seg}</div></div>`;
  }
  return `<div class="board2${ed ? ' ed' : ''}">${h}</div><div class="legend"><span><i style="background:var(--ok)"></i>محفوظ</span><span><i style="background:var(--warn)"></i>يحتاج مراجعة</span><span><i style="background:var(--blue)"></i>الثُّمن الحالي</span><span>كل حزب ثمانية أثمان</span>${ed ? '<span>· اضغط على ثُمن لتحديد موضع الطالب</span>' : ''}</div>`;
}
const boardRe = /<div class="board">[\s\S]*?<\/div>/;
{ const _sh = studentHTML; studentHTML = function (s) {
  let h = _sh(s); const adm = isAdmin(), kh = S.kh[s.num] || {}, c = ctOf(s);
  h = h.replace(boardRe, boardHTML(s, canEdit(s)));
  h = h.replace(/<div class="tools">(<button class="btn ghost sm" style="border-color:[^"]*;color:inherit" data-a="kh"[\s\S]*?)<\/div><\/div>/, () => `<div class="tools">${KH.map(k => `<span class="khb"><button class="btn ghost sm" style="border-color:${k[3]};color:inherit" data-a="khAsk" data-n="${esc(s.num)}" data-k="${k[0]}">${k[1]} ${k[2]} <b>${kh[k[0]] || 0}</b></button>${kh[k[0]] ? `<button class="btn ghost sm" style="border-color:${k[3]};color:inherit" data-a="khUndo" data-n="${esc(s.num)}" data-k="${k[0]}" title="سحب وسام" aria-label="سحب وسام ${k[2]}">−</button>` : ''}</span>`).join('')}</div><p class="mut" style="font-size:12.5px;margin-top:4px">يُطلب التأكيد قبل منح الوسام أو سحبه.</p></div>`);
  const extra = `<div class="tools"><span class="pill">${CT[c][1]} بطاقة: ${CT[c][0]}</span>${adm ? `<button class="btn ghost sm" data-a="moveS" data-n="${esc(s.num)}">🔁 تغيير الفوج</button><button class="btn danger sm" data-a="delS" data-n="${esc(s.num)}">🗑 حذف الطالب</button>` : ''}</div>`;
  return h.replace('<div class="grid g4">', extra + '<div class="grid g4">');
}; }
/* بوابة الأولياء: نفس الخريطة بالأثمان للعرض فقط */
{ const _ph = parentHTML; parentHTML = function (s) { return _ph(s).replace(boardRe, boardHTML(s, false)).replace(/<p class="mut" style="font-size:12.5px;margin-top:6px">الأخضر محفوظ[^<]*<\/p>/, ''); }; }
const reopen = n => { if (dlg.open && S.stu[n]) dlg.innerHTML = studentHTML(S.stu[n]); };

Object.assign(A5, {
  kh(el) { return A5.khAsk(el); },
  async khAsk(el) {
    const s = S.stu[el.dataset.n], k = KH.find(x => x[0] == el.dataset.k); if (!s || !k) return;
    const r = await ask2(`<h2>${k[1]} منح وسام «${esc(k[2])}»</h2><p>للطالب <b>${esc(fullName(s))}</b>؟</p><p class="mut">لديه الآن ${(S.kh[s.num] || {})[k[0]] || 0} من هذا الوسام.</p>`, [['ok', '✔ تأكيد المنح'], ['', 'إلغاء', 'ghost']]);
    if (r.k != 'ok') return; await emit('kh', { num: s.num, k: k[0] }); reopen(s.num); toast('مُنح الوسام · يمكن سحبه بزر −');
  },
  async khUndo(el) {
    const s = S.stu[el.dataset.n], k = KH.find(x => x[0] == el.dataset.k); if (!s || !k || !((S.kh[s.num] || {})[k[0]])) return;
    const r = await ask2(`<h2>↩ سحب وسام «${esc(k[2])}»</h2><p>يُنقص وسامًا واحدًا من <b>${esc(fullName(s))}</b>.</p>`, [['ok', 'نعم، اسحب وسامًا', 'danger'], ['', 'تراجع', 'ghost']]);
    if (r.k != 'ok') return; await emit('kh', { num: s.num, k: k[0], x: 1 }); reopen(s.num); toast('سُحب الوسام');
  },
  async thAsk(el) {
    const s = S.stu[el.dataset.n], p = +el.dataset.p; if (!s || !canEdit(s)) return;
    const i = Math.floor((p - 1) / 8), j = (p - 1) % 8 + 1;
    const r = await ask2(`<h2>📖 تحديد موضع الحفظ</h2><p><b>${esc(fullName(s))}</b> أتمّ حفظ <b>الحزب ${H(i)} · الثُّمن ${j}</b>؟</p><p class="mut">موضعه الحالي: ${esc(pos(s))}. حصص الحفظ الجديدة بعد هذا التحديد تُضاف عليه.</p>`, [['ok', '✔ تأكيد'], ['', 'إلغاء', 'ghost']]);
    if (r.k != 'ok') return; await emit('stu', { num: s.num, p0: p, p0ts: Date.now() }); reopen(s.num); toast('حُدّد الموضع: ' + pos(S.stu[s.num]));
  },
  async moveS(el) {
    const s = S.stu[el.dataset.n]; if (!s) return;
    const r = await ask2(`<h2>🔁 تغيير فوج ${esc(fullName(s))}</h2><p class="mut">الفوج الحالي: ${esc(gName(s.g))}. الحضور والحفظ والفجر تبقى كما هي.</p><label class="form"><span class="mut">الفوج الجديد</span><select name="g">${Object.keys(S.groups).map(g => `<option value="${g}"${g == s.g ? ' selected' : ''}>${esc(S.groups[g].n)}</option>`).join('')}<option value=""${s.g ? '' : ' selected'}>— دون فوج (رجال الفجر فقط) —</option></select></label>`, [['ok', '✔ انقله'], ['', 'إلغاء', 'ghost']]);
    if (r.k != 'ok' || r.v.g === s.g) return;
    if (!r.v.g && ctOf(s) != 'f') await emit('stu', { num: s.num, ct: 'f' });
    await emit('stu', { num: s.num, g: r.v.g }); reopen(s.num); toast('نُقل إلى ' + gName(r.v.g)); if (VIEW && V[VIEW]) V[VIEW]();
  },
  async delS(el) {
    const s = S.stu[el.dataset.n]; if (!s) return;
    const r = await ask2(`<h2>🗑 حذف ${esc(fullName(s))}</h2><p>يختفي من القوائم والبطاقات والحضور والترتيب.</p><p class="mut">لا تُمسح بياناته من جدول المسجد: تبقى في «الطلاب ← الموقوفون والمحذوفون» ويمكن إرجاعه في أي وقت.</p>`, [['ok', 'نعم، احذفه', 'danger'], ['', 'إلغاء', 'ghost']]);
    if (r.k != 'ok') return; await emit('stu', { num: s.num, off: true, del: 1 }); dlg.close(); toast('حُذف ' + fullName(s)); if (VIEW && V[VIEW]) V[VIEW]();
  },
  async offS(el) {
    const s = S.stu[el.dataset.n]; if (!s) return;
    const r = await ask2(`<h2>إيقاف ${esc(fullName(s))}</h2><p class="mut">يُخفى من القوائم مؤقتًا، ويمكن إرجاعه من «الموقوفون والمحذوفون».</p>`, [['ok', 'أوقفه', 'danger'], ['', 'إلغاء', 'ghost']]);
    if (r.k != 'ok') return; await emit('stu', { num: s.num, off: true }); dlg.close(); toast('أُوقف الطالب'); if (VIEW && V[VIEW]) V[VIEW]();
  },
  async restS(el) { const s = S.stu[el.dataset.n]; if (!s) return; await emit('stu', { num: s.num, off: false, del: 0 }); toast('أُرجع ' + fullName(s)); V.students(); }
});

/* ---------- البطاقات: الرمز حسب النوع، دون عبارة الوقف على البطاقة ---------- */
const cardHTML = s => { const c = ctOf(s); return `<div class="card"><header><img src="logo.webp" alt="">${esc(MOSQUE())}<span class="ctis">${ctIcons(c)}</span></header><div class="in">${photo(s)}<div><b>${esc(fullName(s))}</b><small class="code">${esc(s.num)}</small>${s.g && S.groups[s.g] ? `<small>${esc(gName(s.g))}</small>` : ''}${c.includes('f') ? '<small>رجل من رجال الفجر بإذن الله</small>' : ''}</div><div class="qr">${qrSvg('QS:' + s.num)}</div></div><footer>${c == 'q' ? '📖 حلقات القرآن الكريم' : c == 'f' ? '🌙 رجال الفجر' : '📖 حلقات القرآن الكريم · 🌙 رجال الفجر'}</footer></div>`; };
V.cards = function () {
  const gs = myGroups(), adm = isAdmin(); let g = V.cards.g;
  if (!(g === '*' && adm) && !(g === '-' && adm) && !gs.includes(g)) g = gs[0] || (adm ? '*' : '');
  const t = V.cards.t || '', L = myStudents().filter(s => (g == '*' || (g == '-' ? !s.g || !S.groups[s.g] : s.g == g)) && (!t || ctOf(s) == t || (t != 'qf' && ctOf(s) == 'qf'))).sort((a, b) => a.num < b.num ? -1 : 1);
  const realG = g && g != '*' && g != '-';
  main.innerHTML = head('بطاقات الطلاب', 'رمز QR على كل بطاقة يُمسح للحضور ولصلاة الفجر · 📖 حلقات القرآن · 🌙 رجال الفجر', `<div class="tools"><select id="cg">${adm ? `<option value="*"${g == '*' ? ' selected' : ''}>كل الأفواج</option>` : ''}${gs.map(x => `<option value="${x}"${x == g ? ' selected' : ''}>${esc(S.groups[x].n)}</option>`).join('')}${adm ? `<option value="-"${g == '-' ? ' selected' : ''}>دون فوج</option>` : ''}</select><select id="ct"><option value="">كل البطاقات</option><option value="q"${t == 'q' ? ' selected' : ''}>📖 حلقات القرآن</option><option value="f"${t == 'f' ? ' selected' : ''}>🌙 رجال الفجر</option><option value="qf"${t == 'qf' ? ' selected' : ''}>📖🌙 الاثنين معًا</option></select>${realG ? `<button class="btn" data-a="shootG" data-g="${g}" data-only="1">📸 صوّر من لا صورة له</button><button class="btn ghost" data-a="shootG" data-g="${g}">📸 تصوير الفوج بالتتابع</button>` : ''}<button class="btn gold" data-a="printCards">طباعة البطاقات (${L.length})</button></div>`) +
  `<div class="grid g3" id="cardsGrid">${L.map(cardHTML).join('') || '<div class="panel mut">لا بطاقات بهذا الاختيار.</div>'}</div>`;
  $('#cg').onchange = e => { V.cards.g = e.target.value; V.cards(); }; $('#ct').onchange = e => { V.cards.t = e.target.value; V.cards(); };
};
V.cards.g = ''; V.cards.t = '';

/* ---------- طلبات التسجيل ---------- */
{ const _r = V.reqs; V.reqs = function () {
  _r(); const tb = main.querySelector('.panel.scroll table'); if (!tb) return;
  const show = V.reqs.hid, all = Object.values(S.reqs), R = all.filter(r => show || !r.hid).sort((a, b) => b.ts - a.ts), nh = all.filter(r => r.hid).length;
  const stuOf = r => r.num && S.stu[r.num] ? S.stu[r.num] : Object.values(S.stu).find(s => s.name == r.name && (s.surname || '') == (r.surname || '') && (!r.phone || !s.phone || s.phone == r.phone));
  tb.innerHTML = `<tr><th>التاريخ</th><th>الاسم واللقب</th><th>الميلاد</th><th>الأب</th><th>الهاتف</th><th>الولي</th><th>الحالة</th><th></th></tr>` + (R.map(r => { const s = r.st == 'ok' ? stuOf(r) : null;
    const stt = r.st == 'new' ? '<span class="pill warn">جديد</span>' : r.st == 'ok' ? `<span class="pill ok">✅ تم التسجيل</span>${s ? ` <span class="code click" data-s="${esc(s.num)}" style="cursor:pointer">${esc(s.num)}</span>` : ''}` : '<span class="pill bad">مرفوض</span>';
    const act = r.st == 'new' ? `<button class="btn sm" data-a="okReq" data-r="${esc(r.rid)}">سجّله</button> <button class="btn danger sm" data-a="noReq" data-r="${esc(r.rid)}">رفض</button>`
      : (r.st == 'ok' && s && s.code ? `<button class="btn sm" data-a="sendCode" data-n="${esc(s.num)}">💬 أبلغ الولي: تم التسجيل</button> ` : '') + (r.st == 'no' ? `<button class="btn ghost sm" data-a="reReq" data-r="${esc(r.rid)}">↩ تراجع عن الرفض</button> ` : '') +
        (r.hid ? `<button class="btn ghost sm" data-a="hideReq" data-r="${esc(r.rid)}" data-h="0">👁 أظهره</button>` : `<button class="btn ghost sm" data-a="hideReq" data-r="${esc(r.rid)}" data-h="1">🙈 إخفاء</button>`);
    return `<tr${r.hid ? ' class="off"' : ''}><td>${fmtD(dstr(new Date(r.ts)))}</td><td>${esc(r.name + ' ' + (r.surname || ''))}</td><td>${esc(r.birth || '')}</td><td>${esc(r.father || '')}</td><td dir="ltr">${esc(r.phone)}</td><td>${esc(r.guardian || '')}</td><td>${stt}</td><td class="nowrap">${act}</td></tr>`; }).join('') || '<tr><td>لا توجد طلبات</td></tr>');
  if (nh) tb.closest('.panel').insertAdjacentHTML('afterend', `<div><button class="btn ghost sm" data-a="showHid">${show ? 'أخفِ الطلبات المخفية' : '👁 اعرض الطلبات المخفية (' + nh + ')'}</button></div>`);
}; V.reqs.hid = false; }
Object.assign(A5, {
  async noReq(el) { const r = S.reqs[el.dataset.r]; if (!r) return;
    const a = await ask2(`<h2>رفض طلب ${esc(r.name + ' ' + (r.surname || ''))}</h2><p class="mut">يبقى الطلب في السجل، ويمكن التراجع عن الرفض أو إخفاؤه بعد ذلك.</p>`, [['ok', 'ارفض الطلب', 'danger'], ['', 'إلغاء', 'ghost']]);
    if (a.k != 'ok') return; await emit('reqdone', { rid: r.rid, st: 'no' }); V.reqs(); },
  async reReq(el) { await emit('reqdone', { rid: el.dataset.r, st: 'new' }); V.reqs(); toast('عاد الطلب جديدًا'); },
  async hideReq(el) { await emit('reqhide', { rid: el.dataset.r, h: el.dataset.h == '1' ? 1 : 0 }); V.reqs(); toast(el.dataset.h == '1' ? 'أُخفي الطلب' : 'ظهر الطلب'); },
  showHid() { V.reqs.hid = !V.reqs.hid; V.reqs(); }
});

/* ---------- البرنامج: الدروس المسائية، مسابقة رمضان، غيرها ---------- */
const PK = { dars: ['الدروس المسائية', '🕌', 'var(--emerald)'], ramadan: ['مسابقة رمضان', '🌙', 'var(--purple)'], other: ['نشاط', '📅', 'var(--blue)'] };
const progList = all => Object.values(S.prog || {}).filter(p => all || p.on !== false).sort((a, b) => (a.ord || 0) - (b.ord || 0) || a.ts - b.ts);
const progCard = (p, adm) => { const k = PK[p.kind] || PK.other;
  return `<div class="panel prog${p.on === false ? ' off' : ''}" style="--c:${k[2]}"><span class="k">${k[1]} ${k[0]}${p.on === false ? ' · غير منشور' : ''}</span><h3>${esc(p.t)}</h3>
  ${p.kind == 'ramadan' ? '' : `<div class="meta">${p.who ? `<span>👤 ${esc(p.who)}</span>` : ''}${Array.isArray(p.wd) && p.wd.length ? `<span>🗓 ${p.wd.map(i => WD[i]).join('، ')}</span>` : ''}${p.time ? `<span>⏰ ${esc(p.time)}</span>` : ''}${p.place ? `<span>📍 ${esc(p.place)}</span>` : ''}${p.book ? `<span>📚 ${esc(p.book)}</span>` : ''}</div>`}
  ${p.body ? `<div class="body" style="margin-top:6px">${postBody(String(p.body).split('\n').filter(Boolean))}</div>` : ''}
  ${adm ? `<div class="tools" style="margin-top:8px"><button class="btn ghost sm" data-a="progEdit" data-p="${esc(p.pid)}">تعديل</button><button class="btn ghost sm" data-a="progOn" data-p="${esc(p.pid)}">${p.on === false ? '📢 انشره' : '🙈 أوقف النشر'}</button><button class="btn danger sm" data-a="progDel" data-p="${esc(p.pid)}">حذف</button></div>` : ''}</div>`; };
V.program = function () {
  const adm = isAdmin(), L = progList(adm);
  main.innerHTML = back() + head('📅 البرنامج', `برنامج ${esc(THE())}: الدروس المسائية مع ${esc(SHEIKH())}، والمسابقات والأنشطة`, adm ? `<div class="tools"><button class="btn" data-a="progNew" data-k="dars">＋ درس مسائي</button><button class="btn gold" data-a="progNew" data-k="ramadan">＋ مسابقة رمضان</button><button class="btn ghost" data-a="progNew" data-k="other">＋ نشاط آخر</button></div>` : '') +
    (L.length ? `<div class="grid g2">${L.map(p => progCard(p, adm)).join('')}</div>` : `<div class="panel mut">لا برنامج منشور بعد.${adm ? ' أضيفوا الدروس المسائية أو مسابقة رمضان من الأزرار أعلاه، وتظهر للزوار في الصفحة الرئيسية.' : ''}</div>`) + (META.me && ME() ? '' : footer());
  if (!META.me) fetchPub();
};
function progForm(p, kind) {
  p = p || { kind: kind || 'dars', t: kind == 'ramadan' ? 'مسابقة رمضان' : kind == 'dars' ? 'الدروس المسائية مع ' + SHEIKH() : '', who: kind == 'dars' ? SHEIKH() : '', on: true, wd: [] };
  const r = p.kind == 'ramadan', wd = Array.isArray(p.wd) ? p.wd : [];
  dlg.innerHTML = `<form class="dl" id="prf"><h2>${p.pid ? 'تعديل' : 'إضافة'} · ${(PK[p.kind] || PK.other)[1]} ${(PK[p.kind] || PK.other)[0]}</h2><div class="form">
   <label class="wide">العنوان<input id="pr-t" required maxlength="90" value="${esc(p.t || '')}"></label>
   ${r ? '' : `<label>المحاضر أو المؤطر<input id="pr-who" maxlength="60" value="${esc(p.who || '')}"></label><label>الوقت<input id="pr-time" maxlength="40" value="${esc(p.time || '')}" placeholder="بعد صلاة المغرب"></label>
   <label>المكان<input id="pr-place" maxlength="40" value="${esc(p.place || '')}" placeholder="قاعة الصلاة"></label><label>الكتاب أو الموضوع<input id="pr-book" maxlength="60" value="${esc(p.book || '')}"></label>
   <div class="wide"><span class="mut" style="font-size:13px">الأيام</span><div class="checks">${WD.map((d, i) => `<label><input type="checkbox" value="${i}"${wd.includes(i) ? ' checked' : ''}> ${d}</label>`).join('')}</div></div>`}
   <label class="wide">${r ? 'إعلان مختصر (دون تفاصيل)' : 'ملاحظة (اختياري)'}<textarea id="pr-body" maxlength="600" placeholder="${r ? 'تنطلق مسابقة رمضان بإذن الله. التفاصيل تُعلن في المسجد.' : ''}">${esc(p.body || '')}</textarea></label>
   <label>النشر<select id="pr-on"><option value="1"${p.on !== false ? ' selected' : ''}>📢 منشور للزوار</option><option value="0"${p.on === false ? ' selected' : ''}>مسودة: للإدارة فقط</option></select></label></div>
   <div class="tools"><button class="btn" type="submit">احفظ</button><button class="btn ghost" type="button" data-a="close">إلغاء</button></div></form>`;
  dlg.showModal();
  $('#prf').onsubmit = async e => { e.preventDefault(); const v = k => { const x = $('#pr-' + k); return x ? x.value.trim() : ''; };
    const d = { pid: p.pid || 'p' + uid(), kind: p.kind, t: v('t'), body: v('body'), on: v('on') == '1' };
    if (!r) Object.assign(d, { who: v('who'), time: v('time'), place: v('place'), book: v('book'), wd: [...dlg.querySelectorAll('.checks input:checked')].map(x => +x.value) });
    await emit('prog', d); dlg.close(); toast(d.on ? 'نُشر في البرنامج' : 'حُفظ مسودة'); V.program(); };
}
Object.assign(A5, {
  progNew(el) { progForm(null, el.dataset.k); },
  progEdit(el) { progForm(S.prog[el.dataset.p]); },
  async progOn(el) { const p = S.prog[el.dataset.p]; await emit('prog', { pid: p.pid, on: p.on === false }); V.program(); },
  async progDel(el) { const p = S.prog[el.dataset.p]; const a = await ask2(`<h2>حذف «${esc(p.t)}»؟</h2><p class="mut">يُحذف من البرنامج المنشور. يمكن إيقاف النشر بدل الحذف.</p>`, [['ok', 'احذف', 'danger'], ['', 'إلغاء', 'ghost']]); if (a.k != 'ok') return; await emit('prog', { pid: p.pid, del: 1 }); V.program(); }
});

/* ---------- الحملات التطوعية وجمع التبرعات ---------- */
const CK = { vol: ['حملة تطوعية', '🤝', 'var(--teal)'], don: ['جمع تبرعات', '💝', 'var(--gold)'] };
const campList = all => Object.values(S.camp || {}).filter(c => all || c.on !== false).sort((a, b) => b.ts - a.ts);
const campMsg = c => `${CK[c.kind || 'vol'][1]} ${c.t}\n${MOSQUE()}\n\n${c.body || ''}${c.until ? '\nإلى غاية: ' + fmtD(c.until) : ''}${c.ccp ? '\nحساب CCP: ' + c.ccp : ''}${c.rip ? '\nRIP: ' + c.rip : ''}${c.phone ? '\nللتواصل: ' + c.phone : ''}\n\n${location.origin + location.pathname}#camps`;
const campCard = (c, adm) => { const k = CK[c.kind] || CK.vol, g = +c.goal || 0, got = +c.raised || 0, pc = g ? Math.min(100, Math.round(got / g * 100)) : 0, cur = S.cfg.cur || 'دج', over = c.until && c.until < today();
  return `<div class="panel camp${c.on === false || over ? ' off' : ''}" style="--c:${k[2]}"><span class="k" style="font-size:12.5px;color:${k[2]}">${k[1]} ${k[0]}${c.on === false ? ' · غير منشورة' : ''}${over ? ' · انتهت' : ''}</span><h3 style="margin:2px 0 6px">${esc(c.t)}</h3>
  ${c.body ? `<div class="body">${postBody(String(c.body).split('\n').filter(Boolean))}</div>` : ''}
  ${c.until ? `<p class="mut" style="font-size:13px">🗓 إلى غاية ${fmtD(c.until)}</p>` : ''}
  ${g ? `<div class="bar"><b style="width:${pc}%"></b></div><p style="font-size:13.5px"><b>${got.toLocaleString('en')}</b> من ${g.toLocaleString('en')} ${esc(cur)} · ${pc}%</p>` : got ? `<p style="font-size:13.5px">جُمع إلى الآن: <b>${got.toLocaleString('en')}</b> ${esc(cur)}</p>` : ''}
  ${c.ccp || c.rip || c.phone ? `<div class="acc">${c.ccp ? `<span>حساب CCP</span><span class="code" dir="ltr">${esc(c.ccp)}</span><button class="btn ghost sm" data-a="campCopy" data-t="${esc(c.ccp)}">انسخ</button>` : ''}</div><div class="acc">${c.rip ? `<span>RIP</span><span class="code" dir="ltr">${esc(c.rip)}</span><button class="btn ghost sm" data-a="campCopy" data-t="${esc(c.rip)}">انسخ</button>` : ''}</div><div class="acc">${c.phone ? `<span>للتواصل</span><a class="btn ghost sm" href="tel:${esc(c.phone)}" dir="ltr">📞 ${esc(c.phone)}</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/${waNum(c.phone)}">💬 واتساب</a>` : ''}</div>` : ''}
  <div class="tools" style="margin-top:8px"><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(campMsg(c))}">📲 شارك الحملة</a>${adm ? `<button class="btn ghost sm" data-a="campEdit" data-c="${esc(c.cid)}">تعديل / تحديث المبلغ</button><button class="btn ghost sm" data-a="campOn" data-c="${esc(c.cid)}">${c.on === false ? '📢 انشرها' : '🙈 أوقف النشر'}</button><button class="btn danger sm" data-a="campDel" data-c="${esc(c.cid)}">حذف</button>` : ''}</div></div>`; };
V.camps = function () {
  const adm = isAdmin(), L = campList(adm);
  main.innerHTML = back() + head('🤝 الحملات والتبرعات', 'حملات تطوعية وجمع تبرعات يعلنها ' + esc(THE()), adm ? '<div class="tools"><button class="btn" data-a="campNew" data-k="vol">＋ حملة تطوعية</button><button class="btn gold" data-a="campNew" data-k="don">＋ جمع تبرعات</button></div>' : '') +
    (L.length ? `<div class="grid g2">${L.map(c => campCard(c, adm)).join('')}</div>` : `<div class="panel mut">لا حملات معلنة الآن.</div>`) +
    `<p class="mut" style="font-size:12.5px">أرقام الحسابات والهواتف تضعها إدارة ${esc(THE())} وحدها. تحقّقوا منها مع الإدارة قبل التحويل.</p>` + (META.me && ME() ? '' : footer());
  if (!META.me) fetchPub();
};
function campForm(c, kind) {
  c = c || { kind: kind || 'vol', on: true }; const don = c.kind == 'don';
  dlg.innerHTML = `<form class="dl" id="cpf"><h2>${c.cid ? 'تعديل' : 'إضافة'} · ${CK[c.kind][1]} ${CK[c.kind][0]}</h2><div class="form">
   <label class="wide">العنوان<input id="cp-t" required maxlength="90" value="${esc(c.t || '')}" placeholder="${don ? 'ترميم سقف المسجد' : 'حملة تنظيف المقبرة'}"></label>
   <label class="wide">النص<textarea id="cp-body" maxlength="1000">${esc(c.body || '')}</textarea></label>
   <label>إلى غاية (اختياري)<input id="cp-until" type="date" value="${esc(c.until || '')}"></label>
   <label>هاتف التواصل<input id="cp-phone" inputmode="tel" dir="ltr" maxlength="20" value="${esc(c.phone || (CFG.supervisor || {}).phone || '')}"></label>
   ${don ? `<label>حساب CCP<input id="cp-ccp" dir="ltr" maxlength="40" value="${esc(c.ccp || '')}" placeholder="0000000000 clé 00"></label><label>RIP (اختياري)<input id="cp-rip" dir="ltr" maxlength="40" value="${esc(c.rip || '')}"></label>
   <label>المبلغ المطلوب (${esc(S.cfg.cur || 'دج')})<input id="cp-goal" type="number" min="0" value="${+c.goal || ''}"></label><label>المبلغ المجموع إلى الآن<input id="cp-raised" type="number" min="0" value="${+c.raised || ''}"></label>` : ''}
   <label>النشر<select id="cp-on"><option value="1"${c.on !== false ? ' selected' : ''}>📢 منشورة للزوار</option><option value="0"${c.on === false ? ' selected' : ''}>مسودة: للإدارة فقط</option></select></label></div>
   <div class="tools"><button class="btn" type="submit">احفظ</button><button class="btn ghost" type="button" data-a="close">إلغاء</button></div></form>`;
  dlg.showModal();
  $('#cpf').onsubmit = async e => { e.preventDefault(); const v = k => { const x = $('#cp-' + k); return x ? x.value.trim() : ''; };
    const d = { cid: c.cid || 'c' + uid(), kind: c.kind, t: v('t'), body: v('body'), until: v('until'), phone: v('phone'), on: v('on') == '1' };
    if (don) Object.assign(d, { ccp: v('ccp'), rip: v('rip'), goal: Math.max(0, +v('goal') || 0), raised: Math.max(0, +v('raised') || 0) });
    await emit('camp', d); dlg.close(); toast(d.on ? 'نُشرت الحملة' : 'حُفظت مسودة'); V.camps(); };
}
Object.assign(A5, {
  campNew(el) { campForm(null, el.dataset.k); },
  campEdit(el) { campForm(S.camp[el.dataset.c]); },
  async campOn(el) { const c = S.camp[el.dataset.c]; await emit('camp', { cid: c.cid, on: c.on === false }); V.camps(); },
  async campDel(el) { const c = S.camp[el.dataset.c]; const a = await ask2(`<h2>حذف حملة «${esc(c.t)}»؟</h2><p class="mut">يمكن إيقاف النشر بدل الحذف.</p>`, [['ok', 'احذف', 'danger'], ['', 'إلغاء', 'ghost']]); if (a.k != 'ok') return; await emit('camp', { cid: c.cid, del: 1 }); V.camps(); },
  campCopy(el) { copy(el.dataset.t, 'نُسخ الرقم'); }
});

/* ---------- القوائم والصفحة الرئيسية ---------- */
(() => {
  const ins = (L, after, item) => { const i = L.findIndex(n => n[0] == after); L.splice(i < 0 ? L.length : i + 1, 0, item); };
  ins(NAV.admin, 'blog', ['program', '📅', 'البرنامج', 'var(--emerald)']); ins(NAV.admin, 'program', ['camps', '🤝', 'الحملات والتبرعات', 'var(--teal)']);
  ins(NAV.teacher, 'blog', ['program', '📅', 'البرنامج', 'var(--emerald)']);
  if (typeof PUBV != 'undefined') PUBV.push('program', 'camps');
})();
{ const _h = V.home; V.home = function () {
  _h(); const t = main.querySelector('.tiles'); if (!t) return;
  t.insertAdjacentHTML('beforeend', `<button class="tile" style="--c:var(--emerald)" data-v="program"><i>📅</i><b>البرنامج</b><span>الدروس المسائية مع ${esc(SHEIKH())} والمسابقات</span></button><button class="tile" style="--c:var(--teal)" data-v="camps"><i>🤝</i><b>الحملات والتبرعات</b><span>شاركوا في الخير مع ${esc(THE())}</span></button>`);
  const P = progList(false).slice(0, 4), C = campList(false).filter(c => !c.until || c.until >= today()).slice(0, 2);
  if (P.length) t.insertAdjacentHTML('beforebegin', `<section><h3 class="sec" style="margin-bottom:10px">📅 البرنامج</h3><div class="grid g2">${P.map(p => progCard(p, false)).join('')}</div></section>`);
  if (C.length) t.insertAdjacentHTML('beforebegin', `<section><h3 class="sec" style="margin-bottom:10px">🤝 الحملات والتبرعات</h3><div class="grid g2">${C.map(c => campCard(c, false)).join('')}</div></section>`);
  fetchPub();
}; }
{ const _b = V.blog; V.blog = function () { _b(); if (!META.me) fetchPub(); }; }
{ const _p8 = document.getElementById('pubnav'); if (_p8 && !_p8.querySelector('[data-v="program"]')) { const b = _p8.querySelector('[data-v="blog"]'); if (b) b.insertAdjacentHTML('afterend', '<button data-v="program">📅 البرنامج</button><button data-v="camps">🤝 الحملات</button>'); } }

/* ---------- الامتحان عن بعد: بطاقة الأمانة ---------- */
const AMANA = `<div class="amana"><p class="q">﴿أَلَمْ يَعْلَم بِأَنَّ اللَّهَ يَرَىٰ﴾</p><small class="mut">سورة العلق · الآية 14</small><p class="hd" style="margin-top:8px">قال رسول الله ﷺ: «من غشّنا فليس منّا»</p><small class="mut">رواه مسلم</small></div>`;
{ const _x = A5.xTake; if (_x) A5.xTake = async function (el) {
  const x = PX.ex[el.dataset.x]; if (!x || PX.res[x.xid] || xWin(x) != 0) return _x(el);
  const r = await ask2(`<h2>🤲 قبل أن تبدأ</h2>${AMANA}<p>استحضر أن الله يراك. أجب وحدك، دون كتاب ولا هاتف آخر ولا مساعدة من أحد. الأمانة أغلى من العلامة.</p>`, [['ok', 'أتعهّد بالأمانة · ابدأ الامتحان'], ['', 'ليس الآن', 'ghost']]);
  if (r.k == 'ok') _x(el);
}; }
{ const _run = runExam; runExam = function (x, who, submit) { _run(x, who, submit); const t = main.querySelector('.xtimer'); if (t) t.insertAdjacentHTML('afterend', `<div class="panel">${AMANA}</div>`); }; }

/* ---------- الجولة التجريبية: أمثلة للبرنامج والحملات ---------- */
{ const _sd = seedDemo; seedDemo = async function () {
  await _sd(); if (EV.some(e => e.type == 'prog')) return; const now = Date.now(); let k = 0;
  const ev = (type, d) => EV.push({ id: 'demo8-' + (k++), ts: now - 5e5 + k, dev: 'demo', by: '', type, d });
  ev('prog', { pid: 'pd1', kind: 'dars', t: 'الدروس المسائية مع ' + SHEIKH(), who: SHEIKH(), wd: [0, 2, 4], time: 'بين المغرب والعشاء', place: 'قاعة الصلاة', book: 'رياض الصالحين', on: true });
  ev('prog', { pid: 'pd2', kind: 'ramadan', t: 'مسابقة رمضان', body: 'تنطلق مسابقة رمضان لحفظ القرآن بإذن الله. التفاصيل تُعلن في المسجد.', on: true });
  ev('camp', { cid: 'cd1', kind: 'don', t: 'ترميم سقف قاعة الحلقات (تجربة)', body: 'نسأل الله أن يتقبل منكم.', goal: 300000, raised: 120000, ccp: '0000000000 clé 00', phone: '0550000000', on: true });
  ev('camp', { cid: 'cd2', kind: 'vol', t: 'حملة تنظيف المسجد (تجربة)', body: 'صباح الجمعة بعد صلاة الفجر. أحضروا معكم أدوات التنظيف.', phone: '0550000000', on: true });
  ev('stu', { num: (CFG.prefix || 'Q') + '-0003', ct: 'q' }); ev('stu', { num: (CFG.prefix || 'Q') + '-0012', ct: 'f' });
  EVM = new Map(EV.map(e => [e.id, e])); rebuild(); persist();
}; }

/* ---------- الدليل ---------- */
GUIDE.splice(Math.max(0, GUIDE.findIndex(g => g[1] == 'الحضور والغياب')), 0,
 ['🗂', 'الطالب: البطاقة، الفوج، الحذف', [
  'في «الطلاب» عمود «البطاقة»: اختاروا لكل طالب 📖 حلقات القرآن، أو 🌙 رجال الفجر، أو الاثنين معًا. يظهر الرمز على بطاقته المطبوعة.',
  'من ملف الطالب: «🔁 تغيير الفوج» ينقله مع كل سجله، و«🗑 حذف الطالب» يخفيه من كل القوائم. لا تُمسح بياناته: تبقى في «الموقوفون والمحذوفون» أسفل صفحة الطلاب، وزر «↩ إرجاع» يعيده.',
  'من يحضر الفجر وحده دون حلقة: سجّلوه «دون فوج» وبطاقته «رجال الفجر».',
  'أوسمة الخُلق: الضغط على الوسام يطلب التأكيد قبل المنح، وزر «−» بجانبه يسحب وسامًا بعد التأكيد.',
  'خريطة الحفظ: كل حزب ثمانية أثمان. اضغطوا على الثُّمن الذي وصل إليه الطالب لتحديد موضعه، ثم تُضاف حصص الحفظ الجديدة عليه.']],
 ['📅', 'البرنامج والحملات', [
  'من «البرنامج» أضيفوا «درس مسائي» مع فضيلة الشيخ: الأيام والوقت والمكان والكتاب، أو «مسابقة رمضان» بإعلان مختصر، أو أي نشاط آخر. «مسودة» تبقيه للإدارة حتى تنشروه.',
  'من «الحملات والتبرعات» أعلنوا حملة تطوعية أو جمع تبرعات: النص، المدة، الهاتف، حساب CCP أو RIP، المبلغ المطلوب. حدّثوا «المبلغ المجموع» من «تعديل» فيتقدّم الشريط.',
  'ما يُنشر يظهر للزوار في الصفحة الرئيسية وفي «البرنامج» و«الحملات» بعد ربط جدول Google وتحديث سكربت Code.gs.']]);
{ const g = GUIDE.find(x => x[1] == 'الحقوق وطلبات التسجيل'); if (g) g[2].push('بعد «سجّله» يظهر الطلب «✅ تم التسجيل» مع رقم الطالب، وزر «💬 أبلغ الولي». المرفوض والمعالَج يمكن «🙈 إخفاؤه»، ويُستعاد من «اعرض الطلبات المخفية». والولي يرى حالة طلبه في صفحة «احجز مقعدًا» من هاتفه.'); }
{ const g = GUIDE.find(x => x[1] == 'الامتحان عن بعد للطالب والولي'); if (g) g[2].unshift('قبل البدء تظهر للطالب بطاقة الأمانة: ﴿أَلَمْ يَعْلَم بِأَنَّ اللَّهَ يَرَىٰ﴾ و«من غشّنا فليس منّا»، ويتعهّد بالأمانة ثم يبدأ.'); }
