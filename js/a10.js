'use strict';
/* ============================================================
   a10 · الإصدار 2.0 (28 نوفمبر 2026) · شاشة العرض في المسجد
   الرابط: #tv من جهاز طاقم مربوط بقاعدة المسجد.
   تقرأ البيانات فقط لتعرضها. لا تكتب إلا إعداداتها (cfg.tv).
   ============================================================ */
const TVS = [
  ['clock', '🕌', 'المسجد والتاريخ والساعة'],
  ['pray', '🕰', 'أوقات الصلاة والعدّ التنازلي'],
  ['prog', '📅', 'برنامج الدروس والمسابقات'],
  ['fajr', '🌙', 'ترتيب رجال الفجر'],
  ['cong', '🎉', 'تهاني الإنجازات'],
  ['camp', '🤝', 'الحملات والتبرعات'],
  ['verse', '📖', 'آية أو حديث'],
  ['urgent', '📌', 'الإعلان العاجل']
];
const TVD = { on: { clock: 1, pray: 1, prog: 1, fajr: 1, cong: 1, camp: 1, verse: 1, urgent: 1 }, dur: 12, ticker: '', urgent: '', photos: false, adhan: 5 };
const tvCfg = () => { const c = Object.assign({}, TVD, S.cfg.tv || {}); c.on = Object.assign({}, TVD.on, (S.cfg.tv || {}).on || {}); return c; };

/* تحديث رقم الإصدار وسجل التحديثات */
if (typeof CHANGES != 'undefined') {
  CHANGES.unshift(['2.0', '2026-11-28', [
    'شاشة العرض في المسجد (#tv): الساعة والتاريخ، أوقات الصلاة مع العدّ التنازلي، البرنامج، ترتيب رجال الفجر، تهاني الإنجازات، الحملات، آية أو حديث، والإعلان العاجل.',
    'تتبدّل الشرائح وحدها، وقرب الفجر تتحوّل إلى شاشة رجال الفجر، وعند الأذان تعرض «حان الآن وقت الصلاة».',
    'شريط أخبار متحرك، والتحكم في الشرائح ومدتها وصور الطلاب من الإعدادات.']]);
}
const APPV2 = '2.0', APPD2 = '2026-11-28';

document.head.insertAdjacentHTML('beforeend', `<style>
#tvroot{position:fixed;inset:0;z-index:200;background:radial-gradient(ellipse at 20% 0%,#1B5A45 0%,#0B2F25 45%,#06201A 100%);color:#FFF6DC;display:flex;flex-direction:column;overflow:hidden;font-family:var(--body);cursor:default}
#tvroot.nocur{cursor:none}
#tvroot::before{content:"";position:absolute;inset:0;background-image:radial-gradient(circle at 24px 24px,#E8C46814 2px,transparent 2.5px);background-size:48px 48px;pointer-events:none}
#tvroot.night{background:linear-gradient(175deg,#0A1430 0%,#14275A 55%,#5A3A6E 85%,#F2A65A 125%)}
.tvh{position:relative;display:flex;align-items:center;gap:1.6vw;padding:1.4vw 2.6vw;border-bottom:.25vw solid #C9962A;background:#0000002e}
.tvh img{width:5.2vw;height:5.2vw;border-radius:50%;border:.25vw solid #E8C468;background:#fff}
.tvh .nm{font-family:var(--display);font-size:2.3vw;line-height:1.25}.tvh .nm small{display:block;font-family:var(--body);font-size:1.15vw;color:#E8C468cc}
.tvh .sp{flex:1}.tvh .clk{font-family:var(--display);font-size:3.4vw;font-variant-numeric:tabular-nums;direction:ltr}.tvh .dt{text-align:end;font-size:1.15vw;color:#F6E7C4;line-height:1.5}
.tvb{position:relative;flex:1;display:flex;align-items:center;justify-content:center;padding:2vw 4vw;min-height:0}
.tvs{width:100%;max-height:100%;display:flex;flex-direction:column;align-items:center;gap:1.6vw;text-align:center}
@keyframes tvin{from{opacity:0;transform:translateY(1.2vw)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:no-preference){.tvs{animation:tvin .7s ease}}
.tvt{font-family:var(--display);font-size:3.1vw;color:#E8C468;line-height:1.3}
.tvq{font-family:var(--quran);font-size:3.4vw;line-height:1.9;color:#fff;max-width:80vw}
.tvhd{font-family:var(--quran);font-size:2.4vw;color:#F6E7C4;max-width:80vw;line-height:1.8}
.tvbig{font-family:var(--display);font-size:11vw;line-height:1;font-variant-numeric:tabular-nums;direction:ltr;color:#fff;text-shadow:0 .5vw 2vw #0006}
.tvsub{font-size:2vw;color:#F6E7C4}
.tvpr{display:grid;grid-template-columns:repeat(6,1fr);gap:1.2vw;width:100%}
.tvpr div{border:.2vw solid #E8C46866;border-radius:1.4vw;padding:1.6vw .6vw;background:#ffffff10}
.tvpr span{display:block;font-size:1.8vw;color:#E8C468}.tvpr b{display:block;font-family:var(--display);font-size:3.6vw;font-variant-numeric:tabular-nums}
.tvpr .nx{background:linear-gradient(180deg,#F7DB82,#D9A93A);color:#2B2105;border-color:#F7DB82;transform:scale(1.06)}.tvpr .nx span{color:#5A420A}
.tvcd{font-family:var(--display);font-size:3vw;background:#ffffff14;border:.2vw solid #E8C46888;border-radius:99vw;padding:.6vw 3vw}
.tvcards{display:grid;grid-template-columns:repeat(2,1fr);gap:1.4vw;width:100%}
.tvcard{background:#ffffff12;border:.15vw solid #E8C46855;border-inline-start:.6vw solid #E8C468;border-radius:1.2vw;padding:1.4vw 1.8vw;text-align:start}
.tvcard .k{font-size:1.4vw;color:#E8C468}.tvcard h3{font-family:var(--display);font-size:2.3vw;margin:.3vw 0 .6vw;color:#fff}
.tvcard .m{display:flex;flex-wrap:wrap;gap:.4vw 1.6vw;font-size:1.55vw;color:#F6E7C4}.tvcard p{font-size:1.5vw;color:#F6E7C4;margin-top:.5vw}
.tvbar{height:1.3vw;border-radius:99vw;background:#ffffff22;overflow:hidden;margin:1vw 0 .4vw}.tvbar b{display:block;height:100%;background:linear-gradient(90deg,#4FB088,#E8C468)}
.tvrank{width:min(100%,70vw);border-collapse:collapse;font-size:2.1vw}.tvrank td{padding:.6vw 1vw;border-bottom:.1vw solid #ffffff22;text-align:start;color:#FFF3D6}
.tvrank td.m{font-size:2.6vw;text-align:center;width:6vw}.tvrank td.p{font-family:var(--display);color:#E8C468;text-align:end}
.tvrank .ph,.tvrank .mini{width:3.2vw;height:4vw;border-radius:.6vw}
.tvcg{display:flex;flex-wrap:wrap;justify-content:center;gap:1.4vw;width:100%}
.tvcg div{background:linear-gradient(180deg,#FFF3D0,#F3DA94);color:#3B2B05;border-radius:1.4vw;padding:1.4vw 2vw;min-width:22vw;box-shadow:0 .6vw 2vw #0005}
.tvcg b{display:block;font-family:var(--display);font-size:2.4vw}.tvcg span{font-size:1.6vw}
.tvurg{background:linear-gradient(180deg,#B5402F,#7E2418);border:.3vw solid #F7DB82;border-radius:2vw;padding:3vw 4vw;font-family:var(--display);font-size:4vw;line-height:1.5;max-width:86vw;box-shadow:0 1vw 3vw #0007}
.tvadh{font-family:var(--display);font-size:6vw;color:#F7DB82;text-shadow:0 0 3vw #E8C46888}
.tvf{position:relative;display:flex;align-items:center;gap:1.4vw;background:#00000055;border-top:.2vw solid #C9962A;height:4.6vw;overflow:hidden}
.tvf .lb{background:#C9962A;color:#2B2105;font-family:var(--display);font-size:1.6vw;padding:0 1.6vw;height:100%;display:flex;align-items:center;white-space:nowrap;z-index:1}
.tvf .tk{flex:1;overflow:hidden;white-space:nowrap;position:relative;height:100%}
.tvf .tk span{position:absolute;top:50%;transform:translateY(-50%);font-size:1.9vw;white-space:nowrap;right:100%}
@keyframes tick{from{right:-100%}to{right:100%}}
.tvf .tk span{animation:tick var(--d,40s) linear infinite}
.tvf .dots{display:flex;gap:.5vw;padding:0 1.6vw}.tvf .dots i{width:.8vw;height:.8vw;border-radius:50%;background:#ffffff44}.tvf .dots i.on{background:#E8C468}
.tvx{position:absolute;top:.8vw;left:.8vw;z-index:3;opacity:0;transition:opacity .3s;font:inherit;font-size:1vw;background:#0008;color:#fff;border:1px solid #fff6;border-radius:99px;padding:.3vw 1vw;cursor:pointer}
#tvroot:hover .tvx,#tvroot:focus-within .tvx{opacity:1}
.tvhint{position:absolute;bottom:6vw;inset-inline:0;margin:auto;width:fit-content;background:#000a;color:#fff;border-radius:99px;padding:.5vw 1.6vw;font-size:1.2vw;z-index:3}
.tvempty{font-size:2vw;color:#F6E7C4}
.tvmsg{max-width:520px;margin:10vh auto;text-align:center}
</style>`);

/* ---------- الحالة والتشغيل ---------- */
let TV = null;
const PRN = [['fajr', 'الفجر'], ['sunrise', 'الشروق'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
function prayList() { const t = prayers(); if (!t) return []; return PRN.map(([k, n]) => ({ k, n, t: t[k] })); }
function nextPrayer() {
  const L = prayList().filter(x => x.k != 'sunrise'), now = new Date();
  let n = L.find(x => x.t > now); if (n) return n;
  const tm = prayers(addDays(today(), 1)); return tm ? { k: 'fajr', n: 'الفجر', t: tm.fajr } : null;
}
function adhanNow() { const c = tvCfg(), now = Date.now(); return prayList().find(x => x.k != 'sunrise' && now >= x.t.getTime() && now < x.t.getTime() + (+c.adhan || 5) * 60000); }
const mins = d => Math.max(0, Math.round((d.getTime() - Date.now()) / 60000));
const inMin = m => m < 1 ? 'الآن' : m < 60 ? (m == 1 ? 'دقيقة واحدة' : m == 2 ? 'دقيقتين' : m <= 10 ? m + ' دقائق' : m + ' دقيقة') : Math.floor(m / 60) + ' س ' + (m % 60) + ' د';

function tvSlides() {
  const c = tvCfg(), out = [];
  for (const [k] of TVS) { if (!c.on[k]) continue; const h = TVR[k](c); if (h) out.push([k, h]); }
  return out.length ? out : [['clock', TVR.clock(c)]];
}
const TVR = {
  clock() { return `<div class="tvs"><img src="logo.webp" alt="" style="width:11vw;height:11vw;border-radius:50%;border:.4vw solid #E8C468;background:#fff"><div class="tvt" style="font-size:4.2vw">${esc(MOSQUE())}</div><div class="tvbig" id="tvclk2">${hm(new Date())}</div><div class="tvsub">${WD[wdOf(today())]} ${fmtD(today())} · ${hijri()}</div><div class="tvhd">«خيركم من تعلّم القرآن وعلّمه»</div></div>`; },
  pray() { const L = prayList(); if (!L.length) return ''; const n = nextPrayer();
    return `<div class="tvs"><div class="tvt">🕰 أوقات الصلاة اليوم · ${esc(place().name || '')}</div><div class="tvpr">${L.map(x => `<div class="${n && x.k == n.k && x.t.toDateString() == n.t.toDateString() ? 'nx' : ''}"><span>${x.n}</span><b>${hm(x.t)}</b></div>`).join('')}</div>${n ? `<div class="tvcd">أذان ${n.n} بعد <b id="tvcd">${inMin(mins(n.t))}</b></div>` : ''}</div>`; },
  prog() { if (typeof progList != 'function') return ''; const P = progList(false).slice(0, 4); if (!P.length) return '';
    return `<div class="tvs"><div class="tvt">📅 البرنامج</div><div class="tvcards">${P.map(p => { const k = (typeof PK != 'undefined' && PK[p.kind]) || ['نشاط', '📅'];
      return `<div class="tvcard"><span class="k">${k[1]} ${k[0]}</span><h3>${esc(p.t)}</h3>${p.kind == 'ramadan' ? '' : `<div class="m">${p.who ? `<span>👤 ${esc(p.who)}</span>` : ''}${Array.isArray(p.wd) && p.wd.length ? `<span>🗓 ${p.wd.map(i => WD[i]).join('، ')}</span>` : ''}${p.time ? `<span>⏰ ${esc(p.time)}</span>` : ''}${p.place ? `<span>📍 ${esc(p.place)}</span>` : ''}${p.book ? `<span>📚 ${esc(p.book)}</span>` : ''}</div>`}${p.body ? `<p>${esc(String(p.body).split('\n')[0]).slice(0, 160)}</p>` : ''}</div>`; }).join('')}</div></div>`; },
  fajr(c) { const all = ranking(); if (!all.length) return ''; const K = typeof ranks == 'function' ? ranks(all) : all.map((x, i) => i + 1), R = all.filter((r, i) => K[i] <= 5).slice(0, 8), t = today(), n = Object.values(S.stu).filter(s => !s.off && S.fajr[s.num] && S.fajr[s.num].has(t)).length;
    const md = r => { const k = K[all.indexOf(r)]; return ['🥇', '🥈', '🥉'][k - 1] || k; };
    return `<div class="tvs"><div class="tvt">🌙 رجال الفجر</div><div class="tvsub">حضر الفجر اليوم: <b style="color:#E8C468;font-size:2.6vw">${n}</b></div><table class="tvrank">${R.map(r => `<tr><td class="m">${md(r)}</td><td>${c.photos ? mini(r.s) + ' ' : ''}${esc(fullName(r.s))}</td><td>${'🏆'.repeat(r.cups)}</td><td class="p">${r.pts} نقطة</td></tr>`).join('')}</table><div class="tvhd">«بشّر المشّائين في الظُّلَم إلى المساجد بالنور التام يوم القيامة»</div></div>`; },
  cong(c) { if (!S.certs) return ''; const from = Date.now() - 30 * 864e5, L = [];
    for (const [num, m] of Object.entries(S.certs)) { const s = S.stu[num]; if (!s || s.off) continue; for (const x of Object.values(m)) if (x.ts >= from && !x.skip) L.push([x.ts, s, x.t || '']); }
    L.sort((a, b) => b[0] - a[0]); if (!L.length) return '';
    return `<div class="tvs"><div class="tvt">🎉 ما شاء الله · تهانينا</div><div class="tvcg">${L.slice(0, 8).map(([, s, t]) => `<div>${c.photos ? photo(s) : ''}<b>${esc(fullName(s))}</b><span>${esc(t)}</span></div>`).join('')}</div><div class="tvhd">بارك الله فيهم، وجعلهم قرّة عين لوالديهم</div></div>`; },
  camp() { if (typeof campList != 'function') return ''; const C = campList(false).filter(x => !x.until || x.until >= today()).slice(0, 2); if (!C.length) return ''; const cur = S.cfg.cur || 'دج';
    return `<div class="tvs"><div class="tvt">🤝 الحملات والتبرعات</div><div class="tvcards"${C.length == 1 ? ' style="grid-template-columns:1fr;width:70%"' : ''}>${C.map(x => { const g = +x.goal || 0, got = +x.raised || 0, pc = g ? Math.min(100, Math.round(got / g * 100)) : 0;
      return `<div class="tvcard"><span class="k">${x.kind == 'don' ? '💝 جمع تبرعات' : '🤝 حملة تطوعية'}</span><h3>${esc(x.t)}</h3>${x.body ? `<p>${esc(String(x.body).split('\n')[0]).slice(0, 140)}</p>` : ''}${g ? `<div class="tvbar"><b style="width:${pc}%"></b></div><p><b>${got.toLocaleString('en')}</b> من ${g.toLocaleString('en')} ${esc(cur)} · ${pc}%</p>` : ''}<div class="m">${x.ccp ? `<span dir="ltr">CCP ${esc(x.ccp)}</span>` : ''}${x.phone ? `<span dir="ltr">📞 ${esc(x.phone)}</span>` : ''}${x.until ? `<span>🗓 إلى ${fmtD(x.until)}</span>` : ''}</div></div>`; }).join('')}</div></div>`; },
  verse() { let p = null; try { p = typeof weeklyPosts == 'function' && weeklyPosts()[0]; } catch (e) {}
    const body = p ? p.body : (typeof POSTS != 'undefined' && POSTS.length ? POSTS[Math.floor(Date.now() / 864e5) % POSTS.length][2] : null); if (!body || !body.length) return '';
    const line = body.find(x => /﴿|«/.test(x)) || body[0], q = /﴿/.test(line);
    return `<div class="tvs"><div class="tvt">📖 ${esc(p ? p.title : 'من المدونة')}</div><div class="${q ? 'tvq' : 'tvhd'}" style="${q ? '' : 'font-size:3vw'}">${esc(line)}</div></div>`; },
  urgent(c) { const t = String(c.urgent || '').trim(); if (!t) return ''; return `<div class="tvs"><div class="tvt">📌 إعلان</div><div class="tvurg">${esc(t).replace(/\n/g, '<br>')}</div></div>`; }
};

function tvFrame() {
  const r = document.createElement('div'); r.id = 'tvroot'; r.tabIndex = -1;
  r.innerHTML = `<button class="tvx" data-tvx="1">✖ خروج من الشاشة</button><header class="tvh"><img src="logo.webp" alt=""><div class="nm">${esc(MOSQUE())}<small>${esc(CFG.place || '')}</small></div><div class="sp"></div><div class="dt" id="tvdt"></div><div class="clk" id="tvclk"></div></header><main class="tvb" id="tvb"></main><footer class="tvf"><span class="lb" id="tvlb">📢 أخبار ${esc(THE())}</span><div class="tk" id="tvtk"></div><div class="dots" id="tvdots"></div></footer><div class="tvhint" id="tvhint">اضغط على الشاشة للعرض بملء الشاشة</div>`;
  document.body.append(r);
  r.addEventListener('click', e => { if (e.target.closest('[data-tvx]')) return tvExit(); try { if (!document.fullscreenElement) r.requestFullscreen().catch(() => {}); } catch (x) {} const h = $('#tvhint'); if (h) h.remove(); });
  r.addEventListener('mousemove', () => { r.classList.remove('nocur'); clearTimeout(TV.cur); TV.cur = setTimeout(() => r.classList.add('nocur'), 3000); });
  return r;
}
function tvTicker() {
  const c = tvCfg(), items = [];
  if (String(c.ticker || '').trim()) items.push(...String(c.ticker).split('\n').map(x => x.trim()).filter(Boolean));
  const n = nextPrayer(); if (n) items.push(`أذان ${n.n} على الساعة ${hm(n.t)}`);
  if (typeof progList == 'function') progList(false).slice(0, 2).forEach(p => items.push(`${p.t}${p.time ? ' · ' + p.time : ''}`));
  items.push('«خيركم من تعلّم القرآن وعلّمه»');
  const txt = items.map(esc).join('  ✦  '), tk = $('#tvtk'); if (!tk) return;
  if (tk.dataset.t != txt) { tk.dataset.t = txt; tk.innerHTML = `<span style="--d:${Math.max(25, Math.round(txt.length / 3.2))}s">${txt}</span>`; }
}
function tvClock() {
  const k = $('#tvclk'), d = $('#tvdt'); if (!k) return; const now = new Date();
  k.textContent = now.toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  d.innerHTML = `${WD[wdOf(today())]} ${fmtD(today())}<br>${hijri()}`;
  const c2 = $('#tvclk2'); if (c2) c2.textContent = hm(now);
  const cd = $('#tvcd'), n = nextPrayer(); if (cd && n) cd.textContent = inMin(mins(n.t));
}
function tvMode() {
  const a = adhanNow(); if (a) return ['adhan', a];
  const w = fajrWindow(), c = tvCfg(); if (c.on.fajr && w && w.from && w.to) { const now = new Date(); if (now >= w.from && now <= w.to) return ['fajr']; }
  return ['normal'];
}
function tvRender(force) {
  if (!TV) return; const b = $('#tvb'); if (!b) return; const [mode, a] = tvMode(), r = $('#tvroot');
  r.classList.toggle('night', mode == 'fajr');
  if (mode == 'adhan') { if (TV.mode != 'adhan' || force) b.innerHTML = `<div class="tvs"><div class="tvadh">حان الآن وقت صلاة ${a.n}</div><div class="tvbig" style="font-size:7vw">${hm(a.t)}</div><div class="tvhd">«الصلاة على وقتها» · سوّوا صفوفكم، وأغلقوا الهواتف</div></div>`; TV.mode = 'adhan'; $('#tvdots').innerHTML = ''; return; }
  if (mode == 'fajr') { const c = tvCfg(), h = TVR.fajr(c) || `<div class="tvs"><div class="tvt">🌙 رجال الفجر</div><div class="tvempty">مرحبًا بالمشّائين إلى المساجد في الظُّلَم</div></div>`; b.innerHTML = h; TV.mode = 'fajr'; $('#tvdots').innerHTML = ''; return; }
  TV.mode = 'normal'; const L = tvSlides(); TV.i = TV.i % L.length; b.innerHTML = L[TV.i][1];
  $('#tvdots').innerHTML = L.map((x, i) => `<i class="${i == TV.i ? 'on' : ''}"></i>`).join('');
}
function tvStep() { if (!TV) return; if (TV.mode == 'normal') TV.i++; tvRender(); tvTicker(); clearTimeout(TV.t); TV.t = setTimeout(tvStep, (+tvCfg().dur || 12) * 1000); }
async function tvWake() { try { if ('wakeLock' in navigator) TV.wl = await navigator.wakeLock.request('screen'); } catch (e) {} }
function tvOpen() {
  if (TV) return; TV = { i: 0, mode: '', t: 0, c: 0, cur: 0, wl: null }; stopCam(); if (dlg.open) dlg.close();
  tvFrame(); tvClock(); tvTicker(); tvRender(true); TV.c = setInterval(tvClock, 1000); TV.t = setTimeout(tvStep, (+tvCfg().dur || 12) * 1000); TV.m = setInterval(() => { if (TV && TV.mode != 'normal') tvRender(); else if (TV && tvMode()[0] != 'normal') tvRender(); }, 20000);
  tvWake(); setTimeout(() => { const h = $('#tvhint'); if (h) h.remove(); }, 8000);
  try { history.replaceState(null, '', '#tv'); } catch (e) {}
}
function tvExit() {
  if (!TV) return; clearTimeout(TV.t); clearInterval(TV.c); clearInterval(TV.m); clearTimeout(TV.cur); try { TV.wl && TV.wl.release(); } catch (e) {}
  TV = null; const r = $('#tvroot'); if (r) r.remove(); try { document.fullscreenElement && document.exitFullscreen(); } catch (e) {}
  go(META.me && ME() ? 'settings' : 'home');
}
document.addEventListener('visibilitychange', () => { if (TV && !document.hidden) { tvWake(); tvRender(true); } });
document.addEventListener('keydown', e => { if (TV && e.key == 'Escape' && !document.fullscreenElement) tvExit(); });
V.tv = function () { if (TV) tvRender(true); };

{ const _g = go; go = function (v) {
  if (v == 'tv') {
    if (!META.me || !ME()) { const r = _g('login'); main.insertAdjacentHTML('afterbegin', `<div class="panel warnbox tvmsg">📺 شاشة العرض تعمل من جهاز طاقم مربوط بقاعدة ${esc(THE())}. ادخل بحسابك (أو حساب «شاشة المسجد») ثم افتح الرابط من جديد.</div>`); return r; }
    VIEW = 'tv'; tvOpen(); return;
  }
  if (TV) tvExit(); return _g(v);
}; }

/* ---------- الإعدادات: لوحة شاشة العرض ---------- */
function tvPanel() {
  const c = tvCfg(), url = location.origin + location.pathname + '#tv', p = document.createElement('div'); p.className = 'panel dl'; p.id = 'tvp';
  p.innerHTML = `<h3>📺 شاشة العرض في ${esc(THE())}</h3>
  <p class="mut">تُفتح على تلفاز عبر صندوق Android TV مربوط بقاعدة ${esc(THE())}. الرابط: <span class="code" dir="ltr" style="font-size:13px">${esc(url)}</span></p>
  <div class="tools"><button class="btn gold" data-a="tvGo">📺 افتح الشاشة الآن</button><button class="btn ghost" data-a="tvCopy">انسخ الرابط</button></div>
  <div class="form">
   <div class="wide"><span class="mut" style="font-size:13px">الشرائح المعروضة</span><div class="checks" id="tv-on">${TVS.map(([k, i, n]) => `<label><input type="checkbox" value="${k}"${c.on[k] ? ' checked' : ''}> ${i} ${n}</label>`).join('')}</div></div>
   <label>مدة كل شريحة (ثانية)<input id="tv-dur" type="number" min="5" max="120" value="${+c.dur || 12}"></label>
   <label>شاشة الأذان (دقائق بعد الأذان)<input id="tv-adhan" type="number" min="0" max="30" value="${+c.adhan || 5}"></label>
   <label>صور الطلاب على الشاشة<select id="tv-photos"><option value="0"${c.photos ? '' : ' selected'}>مخفية (الأسماء فقط)</option><option value="1"${c.photos ? ' selected' : ''}>ظاهرة</option></select></label>
   <label class="wide">📌 إعلان عاجل (يظهر شريحةً خاصة، اتركه فارغًا لإخفائه)<textarea id="tv-urgent" maxlength="300" placeholder="صلاة الجنازة بعد صلاة العصر بإذن الله">${esc(c.urgent || '')}</textarea></label>
   <label class="wide">📢 شريط الأخبار (كل خبر في سطر)<textarea id="tv-ticker" maxlength="800" placeholder="التسجيل مفتوح في حلقات القرآن&#10;درس الجمعة بعد صلاة المغرب">${esc(c.ticker || '')}</textarea></label>
  </div>
  <div class="tools"><button class="btn" data-a="tvSave">حفظ إعدادات الشاشة</button></div>
  <p class="mut" style="font-size:12.5px">لا تظهر على الشاشة أي أرقام هواتف للأولياء ولا بيانات خاصة. قرب الفجر تتحوّل وحدها إلى «رجال الفجر»، وعند الأذان تعرض «حان الآن وقت الصلاة». للخروج: زر «خروج» أعلى الشاشة أو مفتاح Esc.</p>`;
  return p;
}
{ const _s = V.settings; V.settings = function () { _s(); if (!isAdmin()) { const h = main.querySelector('.head'); if (h) h.insertAdjacentHTML('afterend', `<div class="panel"><button class="btn gold" data-a="tvGo">📺 افتح شاشة العرض</button></div>`); return; }
  const d = $('#devp') || main.querySelector('.head'); if (d) d.after(tvPanel());
  const dp = $('#devp'); if (dp) { const v = dp.querySelector('h3 b'); if (v) v.textContent = APPV2; const h3 = dp.querySelector('h3'); if (h3 && typeof APPD != 'undefined') h3.innerHTML = h3.innerHTML.replace('(' + fmtD(APPD) + ')', '(' + fmtD(APPD2) + ')');
    dp.querySelectorAll('.devt .pill').forEach(x => { const t = x.textContent.trim(); if (t.startsWith(APPV2)) { x.className = 'pill ok'; x.textContent = APPV2; } else if (/^\d/.test(t) && !x.classList.contains('warn')) { x.className = 'pill warn'; x.textContent = t + ' · يحتاج تحديثًا'; } }); }
}; }
{ const _f = V.fajr; V.fajr = function () { _f(); const b = main.querySelector('[data-v="scr"]'); if (b && !main.querySelector('[data-a="tvGo"]')) b.insertAdjacentHTML('afterend', '<button class="btn gold sm" data-a="tvGo">📺 شاشة العرض</button>'); }; }
Object.assign(A5, {
  tvGo() { go('tv'); },
  tvCopy() { copy(location.origin + location.pathname + '#tv', 'نُسخ رابط الشاشة'); },
  async tvSave() {
    const on = {}; TVS.forEach(([k]) => on[k] = 0); main.querySelectorAll('#tv-on input:checked').forEach(x => on[x.value] = 1);
    await emit('cfg', { tv: { on, dur: Math.min(120, Math.max(5, +$('#tv-dur').value || 12)), adhan: Math.min(30, Math.max(0, +$('#tv-adhan').value || 0)), photos: $('#tv-photos').value == '1', urgent: $('#tv-urgent').value.trim(), ticker: $('#tv-ticker').value.trim() } });
    toast('حُفظت إعدادات الشاشة'); V.settings();
  }
});

/* رقم الإصدار في التذييل وسجل التحديثات */
{ const _cr = typeof credit == 'function' ? credit : null; if (_cr) credit = function () { document.querySelectorAll('.foot .credit').forEach(c => { c.innerHTML = `تطوير donialabstech · <span class="vlink" data-v="changes">الإصدار ${APPV2}</span>`; }); }; }
{ const _c = V.changes; if (_c) V.changes = function () { _c(); const p = main.querySelector('.head p'); if (p) p.textContent = `الإصدار الحالي ${APPV2} · ${fmtD(APPD2)}`; }; }
{ const _wn = typeof whatsNew == 'function' ? whatsNew : null; if (_wn) whatsNew = function () {
  if (window.QS_DEMO || !META.me || !ME() || VIEW == 'scr' || VIEW == 'tv' || dlg.open) return; let seen = ''; try { seen = localStorage.getItem('seenv') || ''; } catch (e) {}
  if (seen == APPV2) return; try { localStorage.setItem('seenv', APPV2); } catch (e) {}
  const c = CHANGES[0]; dlg.innerHTML = `<div class="dl"><h2>🆕 تحدّثت المنصة إلى الإصدار ${APPV2}</h2><ul style="margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:6px">${c[2].map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="tools"><button class="btn" data-a="close">حسنًا</button><button class="btn" data-a="tvGo">📺 جرّب شاشة العرض</button><button class="btn ghost" data-v="changes">سجل التحديثات</button></div></div>`; dlg.showModal();
}; }
{ const _rd = typeof regDev == 'function' ? regDev : null; if (_rd) regDev = function () {
  if (window.QS_DEMO || !S || !META.me || !ME()) return; const c = S.devs[META.dev] || {};
  if (c.ver != APPV2 || c.u != META.me || c.ua != uaShort() || !!c.gs != !!META.gs) emit('dev', { id: META.dev, ver: APPV2, u: META.me, ua: uaShort(), gs: META.gs ? 1 : 0 });
}; }
GUIDE.push(['📺', 'شاشة العرض في المسجد', [
  'الجهاز: صندوق Android TV يوصل بالتلفاز، فيه Chrome أو تطبيق Fully Kiosk Browser. اربطه بقاعدة المسجد برمز الربط، وادخل بحساب خاص (معلم باسم «شاشة المسجد»).',
  'افتح الرابط الذي ينتهي بـ ‎#tv أو زر «📺 افتح الشاشة الآن» في الإعدادات. اضغط مرة على الشاشة لملء الشاشة.',
  'الشرائح: الساعة والتاريخ، أوقات الصلاة مع العدّ التنازلي، البرنامج، رجال الفجر، تهاني الإنجازات، الحملات، آية أو حديث، والإعلان العاجل. تُختار ومدتها من الإعدادات.',
  'قرب الفجر تتحوّل وحدها إلى «رجال الفجر» وعدد الحاضرين، وعند كل أذان تعرض «حان الآن وقت الصلاة».',
  'صور الطلاب مخفية افتراضيًا، ولا تظهر أبدًا هواتف الأولياء ولا بياناتهم الخاصة.']]);
