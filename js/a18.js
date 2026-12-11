'use strict';
/* ============================================================
   a18 · الإصدار 2.7 (11 ديسمبر 2026)
   حقن إضافي: لا شيء في جدول Google ولا في قاعدة المنصة.
   1) «🎬 الاستوديو»: تسجيل الدروس. المشهد: شاشة مشتركة أو صورة أو خلفية المسجد،
      والإمام في دائرة كاليوتيوب (أو الكاميرا كاملة)، مع شريط العنوان. الفيديو ينزل ملفًا على الجهاز.
   2) «🔊 استمع» في دليل الاستخدام: قراءة كل فقرة أو الدليل كله بالصوت العربي.
   ============================================================ */
const APPV9 = '2.7', APPD9 = '2026-12-11';
if (typeof CHANGES != 'undefined') CHANGES.unshift([APPV9, APPD9, [
  '🎬 «الاستوديو» لتسجيل الدروس: الإمام في دائرة فوق شاشة مشتركة أو صورة (صفحة مصحف أو كتاب) أو خلفية المسجد، مع عنوان الدرس واسم الشيخ. الفيديو ينزل ملفًا على الجهاز ليُرفع إلى يوتيوب أو فيسبوك.',
  '🔊 قراءة دليل الاستخدام بالصوت: زر «استمع» لكل فقرة، و«اقرأ الدليل كله».']]);

document.head.insertAdjacentHTML('beforeend', `<style>
.st18{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:14px;align-items:start}@media(max-width:900px){.st18{grid-template-columns:1fr}}
.st18 .stage{position:relative;background:#0b1f16;border-radius:14px;overflow:hidden}.st18 canvas{width:100%;height:auto;display:block;touch-action:none;cursor:grab}
.st18 .ctl label{display:flex;flex-direction:column;gap:4px;margin-bottom:10px;font-size:14px}.st18 .ctl input[type=text],.st18 .ctl select{width:100%}
.st18 .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.st18 .recbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px}
.st18 .tmr{font-size:26px;font-weight:700;font-variant-numeric:tabular-nums}.st18 .live{color:var(--red);font-weight:700}.st18 .live::before{content:'';display:inline-block;width:11px;height:11px;border-radius:50%;background:var(--red);margin-inline-end:6px;animation:bl 1s infinite}
.st18 .mlv{height:8px;border-radius:9px;background:var(--line);overflow:hidden}.st18 .mlv i{display:block;height:100%;width:0;background:var(--emerald)}
.st18 video{width:100%;border-radius:12px;margin-top:8px;background:#000}
@keyframes bl{50%{opacity:.2}}
.gtts{margin-inline-start:8px;font-size:13px}#guideBody summary h3{display:inline}
</style>`);

/* ---------- 1) الاستوديو ---------- */
const STU = {
  W: 1280, H: 720, cv: null, cx: null, cam: null, camV: null, scr: null, scrV: null, img: null, mic: null, mixed: null,
  mr: null, chunks: [], t0: 0, el: 0, state: 'idle', worker: null, an: null, ac: null, url: '', blob: null,
  o: { title: '', sub: '', bg: 'brand', layout: 'bubble', pos: 'br', size: .26, mirror: true, cam: true, bx: null, by: null, aspect: '16:9' },
  logo: null
};
try { Object.assign(STU.o, JSON.parse(localStorage.getItem('stu18') || '{}')); } catch (e) {}
const stSave = () => { try { const { title, sub, bg, layout, pos, size, mirror, cam, aspect } = STU.o; localStorage.setItem('stu18', JSON.stringify({ title, sub, bg, layout, pos, size, mirror, cam, aspect })); } catch (e) {} };
(() => { const i = new Image(); i.src = 'logo.webp'; i.onload = () => { STU.logo = i; }; })();
const vMime = () => { if (!window.MediaRecorder) return ''; for (const m of ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']) try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) {} return ''; };
const canScreen = () => !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) && !/Android|iPhone|iPad/i.test(navigator.userAgent);
function stSize() { const v = STU.o.aspect == '9:16'; STU.W = v ? 720 : 1280; STU.H = v ? 1280 : 720; if (STU.cv) { STU.cv.width = STU.W; STU.cv.height = STU.H; } }
function wrapLines(cx, t, maxW) { const w = String(t || '').split(/\s+/), L = []; let cur = ''; for (const x of w) { const tt = cur ? cur + ' ' + x : x; if (cx.measureText(tt).width > maxW && cur) { L.push(cur); cur = x; } else cur = tt; } if (cur) L.push(cur); return L; }
function cover(cx, src, sw, sh, x, y, w, h) { const r = Math.max(w / sw, h / sh), dw = sw * r, dh = sh * r; cx.drawImage(src, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); }
function contain(cx, src, sw, sh, x, y, w, h) { const r = Math.min(w / sw, h / sh), dw = sw * r, dh = sh * r; cx.drawImage(src, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); }
function bubbleRect() {
  const o = STU.o, W = STU.W, H = STU.H, d = Math.round(Math.min(W, H) * o.size * (W < H ? 1.5 : 1.6)), m = Math.round(Math.min(W, H) * .04), lb = o.bg == 'brand' && o.layout != 'full' ? 0 : Math.round(H * .15);
  if (o.bx != null && o.by != null) return { x: Math.max(0, Math.min(W - d, o.bx * W - d / 2)), y: Math.max(0, Math.min(H - d, o.by * H - d / 2)), d };
  const x = o.pos[1] == 'r' ? W - d - m : m, y = o.pos[0] == 'b' ? H - d - lb - m * .5 : m; return { x, y, d };
}
function stDraw() {
  const cx = STU.cx; if (!cx) return; const W = STU.W, H = STU.H, o = STU.o;
  cx.fillStyle = '#0b1f16'; cx.fillRect(0, 0, W, H);
  const camOk = o.cam && STU.camV && STU.camV.readyState >= 2, full = o.layout == 'full';
  // الخلفية
  if (full && camOk) { cx.save(); if (o.mirror) { cx.translate(W, 0); cx.scale(-1, 1); } cover(cx, STU.camV, STU.camV.videoWidth, STU.camV.videoHeight, 0, 0, W, H); cx.restore(); }
  else if (o.bg == 'screen' && STU.scrV && STU.scrV.readyState >= 2) { cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H); contain(cx, STU.scrV, STU.scrV.videoWidth, STU.scrV.videoHeight, 0, 0, W, H); }
  else if (o.bg == 'image' && STU.img) { cx.fillStyle = '#F7F1E3'; cx.fillRect(0, 0, W, H); contain(cx, STU.img, STU.img.naturalWidth, STU.img.naturalHeight, W * .02, H * .02, W * .96, H * .8); }
  else { const g = cx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0d3b26'); g.addColorStop(1, '#1b5e3b'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    cx.globalAlpha = .07; cx.strokeStyle = '#E8C468'; cx.lineWidth = 2; for (let i = -H; i < W; i += 60) { cx.beginPath(); cx.moveTo(i, 0); cx.lineTo(i + H, H); cx.stroke(); } cx.globalAlpha = 1;
    let tx = W / 2, tw = W * .8; if (camOk && W > H) { const b = bubbleRect(); if (b.x + b.d / 2 > W / 2) { tx = b.x / 2; tw = b.x * .88; } else { tx = (b.x + b.d + W) / 2; tw = (W - b.x - b.d) * .88; } }
    const ty = W > H ? .5 : .42; if (STU.logo) { const s = Math.min(W, H) * .22; cx.drawImage(STU.logo, tx - s / 2, H * (ty - .36), s, s); }
    cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.direction = 'rtl'; let fs = Math.round(Math.min(W, H) * .075); cx.font = `700 ${fs}px Tajawal, Amiri, sans-serif`;
    let L = wrapLines(cx, o.title || 'درس في ' + MOSQUE(), tw); if (L.length > 2) { fs = Math.round(fs * .8); cx.font = `700 ${fs}px Tajawal, Amiri, sans-serif`; L = wrapLines(cx, o.title || '', tw); }
    L.slice(0, 3).forEach((l, i) => cx.fillText(l, tx, H * ty + i * fs * 1.25));
    cx.fillStyle = '#E8C468'; cx.font = `500 ${Math.round(Math.min(W, H) * .045)}px Tajawal, sans-serif`; cx.fillText(o.sub || SHEIKH(), tx, H * ty + Math.min(L.length, 3) * fs * 1.25 + Math.min(W, H) * .05);
    cx.font = `400 ${Math.round(Math.min(W, H) * .032)}px Tajawal, sans-serif`; cx.fillStyle = 'rgba(255,255,255,.75)'; cx.fillText(MOSQUE(), tx, H * .93); }
  // الإمام في دائرة
  if (!full && camOk) { const b = bubbleRect(), r = b.d / 2, cxm = b.x + r, cym = b.y + r;
    cx.save(); cx.beginPath(); cx.arc(cxm, cym, r, 0, Math.PI * 2); cx.closePath(); cx.clip(); if (o.mirror) { cx.translate(cxm * 2, 0); cx.scale(-1, 1); } cover(cx, STU.camV, STU.camV.videoWidth, STU.camV.videoHeight, b.x, b.y, b.d, b.d); cx.restore();
    cx.beginPath(); cx.arc(cxm, cym, r, 0, Math.PI * 2); cx.lineWidth = Math.max(4, b.d * .025); cx.strokeStyle = '#E8C468'; cx.stroke(); }
  // شريط العنوان
  const lb = Math.round(H * .13), y0 = H - lb; if (o.bg != 'brand' || full) {
    const g = cx.createLinearGradient(0, y0, 0, H); g.addColorStop(0, 'rgba(13,59,38,.88)'); g.addColorStop(1, 'rgba(13,59,38,.97)'); cx.fillStyle = g; cx.fillRect(0, y0, W, lb);
    cx.fillStyle = '#E8C468'; cx.fillRect(0, y0, W, Math.max(3, H * .005)); cx.direction = 'rtl'; cx.textAlign = 'right';
    cx.fillStyle = '#fff'; cx.font = `700 ${Math.round(lb * .34)}px Tajawal, sans-serif`; cx.fillText((o.title || 'درس').slice(0, 70), W - W * .03, y0 + lb * .45);
    cx.fillStyle = '#E8C468'; cx.font = `500 ${Math.round(lb * .24)}px Tajawal, sans-serif`; cx.fillText((o.sub || SHEIKH()) + ' · ' + MOSQUE(), W - W * .03, y0 + lb * .8); }
  if (STU.logo) { const s = Math.round(Math.min(W, H) * .085); cx.globalAlpha = .92; cx.drawImage(STU.logo, W * .02, H * .025, s, s); cx.globalAlpha = 1; }
  if (STU.state == 'rec') { cx.fillStyle = 'rgba(0,0,0,0)'; }
}
function stTimer(on) { // مؤقت في Worker حتى يستمر الرسم إذا انتقل الإمام إلى نافذة أخرى
  if (STU.worker) { STU.worker.terminate(); STU.worker = null; } if (!on) return;
  try { STU.worker = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'], { type: 'text/javascript' }))); STU.worker.onmessage = stDraw; }
  catch (e) { const t = setInterval(() => { if (!STU.cx) return clearInterval(t); stDraw(); }, 33); STU.worker = { terminate: () => clearInterval(t) }; }
}
async function stCam(on) {
  if (STU.cam) { STU.cam.getTracks().forEach(t => t.stop()); STU.cam = null; } if (!on) { STU.camV = null; return; }
  try { STU.cam = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false });
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = STU.cam; await v.play(); STU.camV = v; } catch (e) { STU.camV = null; toast('تعذّر فتح الكاميرا: اسمحوا لها من رمز القفل بجانب عنوان الموقع'); }
}
async function stMic() {
  if (STU.mic) return true;
  try { STU.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { toast('تعذّر فتح الميكروفون: اسمحوا له من رمز القفل بجانب عنوان الموقع'); return false; }
  try { STU.ac = new (window.AudioContext || window.webkitAudioContext)(); const src = STU.ac.createMediaStreamSource(STU.mic); STU.an = STU.ac.createAnalyser(); STU.an.fftSize = 512; src.connect(STU.an); const buf = new Uint8Array(512);
    const loop = () => { if (!STU.an) return; STU.an.getByteTimeDomainData(buf); let mx = 0; for (const v of buf) mx = Math.max(mx, Math.abs(v - 128)); const e = $('#st-mlv'); if (e) e.style.width = Math.min(100, mx * 1.6) + '%'; requestAnimationFrame(loop); }; loop(); } catch (e) {}
  return true;
}
async function stScreen() {
  if (!canScreen()) return toast('مشاركة الشاشة متاحة على الحاسوب فقط');
  try { if (STU.scr) STU.scr.getTracks().forEach(t => t.stop()); STU.scr = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false });
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = STU.scr; await v.play(); STU.scrV = v; STU.o.bg = 'screen'; stSync();
    STU.scr.getVideoTracks()[0].onended = () => { STU.scrV = null; STU.scr = null; if (STU.o.bg == 'screen') { STU.o.bg = 'brand'; stSync(); } }; } catch (e) {}
}
function stRelease() {
  stTimer(false); for (const k of ['cam', 'scr', 'mic']) if (STU[k]) { STU[k].getTracks().forEach(t => t.stop()); STU[k] = null; }
  STU.camV = STU.scrV = null; STU.an = null; try { STU.ac && STU.ac.close(); } catch (e) {} STU.ac = null; STU.cx = null; STU.cv = null;
}
function stSync() { const f = $('#st-bg'); if (f) f.value = STU.o.bg; stSave(); }
V.studio = function () {
  if (!ME()) return go('login'); stRelease(); const o = STU.o, mm = vMime();
  main.innerHTML = head('🎬 استوديو الدروس', 'سجّلوا الدرس: الإمام في دائرة فوق الشاشة أو صورة أو خلفية ' + esc(THE()) + '، والفيديو ينزل على هذا الجهاز') + (!mm || !navigator.mediaDevices ? '<div class="panel">هذا المتصفح لا يدعم تسجيل الفيديو. استعملوا Chrome أو Edge على الحاسوب، أو Chrome على أندرويد.</div>' :
  `<div class="st18"><div><div class="stage"><canvas id="st-cv"></canvas></div>
   <div class="recbar"><button class="btn danger" id="st-rec">⏺ ابدأ التسجيل</button><button class="btn ghost" id="st-pause" hidden>⏸ إيقاف مؤقت</button><button class="btn" id="st-stop" hidden>⏹ إنهاء</button><span class="tmr" id="st-tm">0:00</span><span id="st-live"></span></div>
   <div class="mut" style="font-size:12.5px;margin-top:6px">🎤 الميكروفون <div class="mlv"><i id="st-mlv"></i></div></div><div id="st-out"></div></div>
   <div class="panel ctl"><label>عنوان الدرس<input type="text" id="st-title" maxlength="90" value="${esc(o.title)}" placeholder="مثل: شرح الأربعين النووية · الحديث الأول"></label>
   <label>اسم الشيخ أو سطر ثانٍ<input type="text" id="st-sub" maxlength="70" value="${esc(o.sub)}" placeholder="${esc(SHEIKH())}"></label>
   <label>الخلفية<select id="st-bg"><option value="brand">🕌 خلفية ${esc(THE())} والعنوان</option>${canScreen() ? '<option value="screen">🖥 شاشة أو نافذة مشتركة (مصحف، شرائح، كتاب)</option>' : ''}<option value="image">🖼 صورة (صفحة مصحف أو كتاب)</option></select></label>
   <div class="row" style="margin:-4px 0 10px">${canScreen() ? '<button class="btn ghost sm" id="st-share">🖥 اختر الشاشة</button>' : ''}<label class="btn ghost sm">🖼 اختر صورة<input type="file" id="st-img" accept="image/*" hidden></label></div>
   <label>الكاميرا<select id="st-lay"><option value="bubble"${o.layout == 'bubble' ? ' selected' : ''}>⭕ الإمام في دائرة (كاليوتيوب)</option><option value="full"${o.layout == 'full' ? ' selected' : ''}>🎥 الكاميرا كاملة</option><option value="none"${!o.cam ? ' selected' : ''}>🚫 دون كاميرا (صوت فقط)</option></select></label>
   <label>مكان الدائرة<select id="st-pos">${[['br', 'أسفل اليمين'], ['bl', 'أسفل اليسار'], ['tr', 'أعلى اليمين'], ['tl', 'أعلى اليسار']].map(([k, n]) => `<option value="${k}"${o.pos == k && o.bx == null ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
   <label>حجم الدائرة<input type="range" id="st-size" min=".14" max=".42" step=".01" value="${o.size}"></label>
   <div class="row"><label style="flex-direction:row"><input type="checkbox" id="st-mir"${o.mirror ? ' checked' : ''}> مرآة</label><label style="flex-direction:row">المقاس <select id="st-asp"><option value="16:9"${o.aspect != '9:16' ? ' selected' : ''}>أفقي 16:9 (يوتيوب)</option><option value="9:16"${o.aspect == '9:16' ? ' selected' : ''}>عمودي 9:16 (ريلز وستوري)</option></select></label></div>
   <p class="mut" style="font-size:12.5px">اسحب الدائرة بالفأرة أو بالإصبع لتضعها حيث تشاء. يُحفظ الفيديو ملفًا على هذا الجهاز (${/mp4/.test(mm) ? 'MP4' : 'WebM'})، ثم يُرفع إلى قناة ${esc(THE())} ويُوضع رابطه في «البرنامج» أو «المدونة». لا شيء يُرفع تلقائيًا.</p></div></div>`);
  if (!mm || !navigator.mediaDevices) return;
  STU.cv = $('#st-cv'); STU.cx = STU.cv.getContext('2d'); stSize(); $('#st-bg').value = o.bg == 'screen' && !STU.scrV ? 'brand' : o.bg; o.bg = $('#st-bg').value;
  const ch = () => { o.title = $('#st-title').value; o.sub = $('#st-sub').value; o.size = +$('#st-size').value; o.mirror = $('#st-mir').checked; stSave(); };
  ['st-title', 'st-sub', 'st-size', 'st-mir'].forEach(i => $('#' + i).addEventListener('input', ch));
  $('#st-bg').onchange = e => { o.bg = e.target.value; if (o.bg == 'screen' && !STU.scrV) stScreen(); if (o.bg == 'image' && !STU.img) $('#st-img').click(); stSave(); };
  if ($('#st-share')) $('#st-share').onclick = stScreen;
  $('#st-img').onchange = e => { const f = e.target.files[0]; if (!f) return; const i = new Image(); i.onload = () => { STU.img = i; o.bg = 'image'; stSync(); }; i.src = URL.createObjectURL(f); };
  $('#st-lay').onchange = async e => { const v = e.target.value; o.cam = v != 'none'; if (v != 'none') o.layout = v; stSave(); if (o.cam && !STU.cam) await stCam(true); if (!o.cam) stCam(false); };
  $('#st-pos').onchange = e => { o.pos = e.target.value; o.bx = o.by = null; stSave(); };
  $('#st-asp').onchange = e => { if (STU.state != 'idle') return; o.aspect = e.target.value; o.bx = o.by = null; stSave(); stSize(); };
  // سحب الدائرة
  let drag = false; const pt = e => { const r = STU.cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  STU.cv.onpointerdown = e => { if (o.layout != 'bubble' || !o.cam) return; const [x, y] = pt(e), b = bubbleRect(), cxm = (b.x + b.d / 2) / STU.W, cym = (b.y + b.d / 2) / STU.H; if (Math.hypot((x - cxm) * STU.W, (y - cym) * STU.H) < b.d / 2) { drag = true; STU.cv.setPointerCapture(e.pointerId); } };
  STU.cv.onpointermove = e => { if (!drag) return; const [x, y] = pt(e); o.bx = x; o.by = y; };
  STU.cv.onpointerup = () => { if (drag) { drag = false; stSave(); } };
  $('#st-rec').onclick = stStart; $('#st-pause').onclick = stPause; $('#st-stop').onclick = stStop;
  stTimer(true); if (o.cam) stCam(true); stMic();
};
async function stStart() {
  if (!(await stMic())) return; const mm = vMime(); const vs = STU.cv.captureStream(30), tr = [...vs.getVideoTracks(), ...STU.mic.getAudioTracks()];
  STU.mixed = new MediaStream(tr); STU.chunks = []; if (STU.url) { URL.revokeObjectURL(STU.url); STU.url = ''; }
  try { STU.mr = new MediaRecorder(STU.mixed, { mimeType: mm, videoBitsPerSecond: STU.W * STU.H > 900000 ? 2500000 : 1800000, audioBitsPerSecond: 96000 }); } catch (e) { STU.mr = new MediaRecorder(STU.mixed); }
  STU.mr.ondataavailable = e => { if (e.data && e.data.size) STU.chunks.push(e.data); };
  STU.mr.onstop = stDone; STU.mr.start(1000); STU.t0 = Date.now(); STU.el = 0; STU.state = 'rec';
  $('#st-rec').hidden = true; $('#st-pause').hidden = false; $('#st-stop').hidden = false; $('#st-live').className = 'live'; $('#st-live').textContent = 'تسجيل'; $('#st-asp').disabled = true;
  clearInterval(STU.tk); STU.tk = setInterval(() => { if (STU.state == 'rec') STU.el = (Date.now() - STU.t0) / 1000; const t = $('#st-tm'); if (t) t.textContent = fmtDur(STU.el); }, 500);
  window.onbeforeunload = () => 'التسجيل جارٍ';
  try { navigator.wakeLock && navigator.wakeLock.request('screen').then(l => { STU.wl = l; }).catch(() => {}); } catch (e) {}
}
function stPause() { const b = $('#st-pause'); if (STU.state == 'rec') { STU.mr.pause(); STU.el = (Date.now() - STU.t0) / 1000; STU.state = 'pause'; b.textContent = '▶ متابعة'; $('#st-live').className = ''; $('#st-live').textContent = 'متوقف مؤقتًا'; } else if (STU.state == 'pause') { STU.t0 = Date.now() - STU.el * 1000; STU.mr.resume(); STU.state = 'rec'; b.textContent = '⏸ إيقاف مؤقت'; $('#st-live').className = 'live'; $('#st-live').textContent = 'تسجيل'; } }
function stStop() { if (STU.mr && STU.mr.state != 'inactive') { if (STU.state == 'rec') STU.el = (Date.now() - STU.t0) / 1000; STU.mr.stop(); } }
function stDone() {
  clearInterval(STU.tk); STU.state = 'idle'; window.onbeforeunload = null; try { STU.wl && STU.wl.release(); } catch (e) {}
  const type = (STU.mr.mimeType || vMime() || 'video/webm').split(';')[0]; STU.blob = new Blob(STU.chunks, { type }); STU.url = URL.createObjectURL(STU.blob);
  const ext = /mp4/.test(type) ? 'mp4' : 'webm', name = `درس-${(STU.o.title || 'بدون-عنوان').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-').slice(0, 60)}-${today()}.${ext}`; STU.fname = name;
  if ($('#st-rec')) { $('#st-rec').hidden = false; $('#st-rec').textContent = '⏺ تسجيل جديد'; $('#st-pause').hidden = true; $('#st-stop').hidden = true; $('#st-live').className = ''; $('#st-live').textContent = ''; $('#st-asp').disabled = false; }
  const out = $('#st-out'); if (out) out.innerHTML = `<div class="panel" style="margin-top:10px"><b>✔ انتهى التسجيل</b> · ${fmtDur(STU.el)} · ${fmtSz(STU.blob.size)}<video controls src="${STU.url}"></video>
   <div class="tools"><button class="btn" id="st-dl">⬇ نزّل الفيديو</button><button class="btn ghost" id="st-sh">📤 أرسل أو شارك</button></div>
   <p class="mut" style="font-size:12.5px">${ext == 'webm' ? 'الملف بصيغة WebM: يقبله يوتيوب وفيسبوك مباشرة. لإرساله بواتساب حوّلوه إلى MP4 أو ارفعوه إلى يوتيوب وأرسلوا الرابط. ' : ''}نزّلوا الفيديو قبل مغادرة الصفحة: لا يُحفظ داخل المنصة.</p></div>`;
  const dl = () => { const a = document.createElement('a'); a.href = STU.url; a.download = STU.fname; document.body.append(a); a.click(); a.remove(); };
  if ($('#st-dl')) $('#st-dl').onclick = dl;
  if ($('#st-sh')) $('#st-sh').onclick = async () => { const f = new File([STU.blob], STU.fname, { type: STU.blob.type }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], title: STU.o.title || 'درس' }); } catch (e) { if (e.name == 'AbortError') return; } dl(); toast('نُزّل الفيديو'); };
}
{ const _go = go; go = function (v) { if (VIEW == 'studio' && v != 'studio') { if (STU.state != 'idle' && !confirm('التسجيل جارٍ. هل تريد إيقافه ومغادرة الاستوديو؟')) return; if (STU.state != 'idle') stStop(); setTimeout(stRelease, 400); } return _go.apply(this, arguments); }; }
{ for (const r of Object.keys(NAV)) { const N = NAV[r]; if (!Array.isArray(N) || N.some(n => n[0] == 'studio')) continue; const i = N.findIndex(n => n[0] == 'program'); N.splice(i >= 0 ? i + 1 : N.length, 0, ['studio', '🎬', 'الاستوديو', '#B23A48']); } }

/* ---------- 2) قراءة الدليل بالصوت ---------- */
const GT = { on: false, q: [], gen: 0 };
function gtSpeak(parts) {
  try { speechSynthesis.cancel(); } catch (e) {} const my = ++GT.gen; GT.on = true; gtBtns();
  const L = []; for (const p of parts) for (const s of String(p).replace(/[«»"]/g, '').split(/(?<=[.؟!:،])\s+|\n/)) { const t = s.trim(); if (t) L.push(t); }
  (async () => { for (const t of L) { if (GT.gen != my) return; await TTS.say(t, .95); } if (GT.gen == my) { GT.on = false; gtBtns(); } })();
}
function gtStop() { GT.gen++; GT.on = false; try { speechSynthesis.cancel(); } catch (e) {} gtBtns(); }
function gtBtns() { const b = $('#gt-all'); if (b) b.textContent = GT.on ? '⏹ أوقف القراءة' : '🔊 اقرأ الدليل كله'; }
wrapV('guide', o => {
  o(); if (!TTS.ok) return; const h = main.querySelector('.head .tools') || main.querySelector('.head');
  if (h && !$('#gt-all')) h.insertAdjacentHTML('beforeend', `<button class="btn gold sm" id="gt-all" type="button">🔊 اقرأ الدليل كله</button>`);
  main.querySelectorAll('#guideBody details').forEach((d, i) => { const s = d.querySelector('summary'); if (s && !s.querySelector('.gtts')) s.insertAdjacentHTML('beforeend', `<button class="btn ghost sm gtts" type="button" data-gi="${i}">🔊 استمع</button>`); });
  $('#gt-all').onclick = () => { if (GT.on) return gtStop(); gtSpeak(GUIDE.flatMap(g => [g[1] + '.', ...g[2]])); };
  main.querySelectorAll('.gtts').forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); const g = GUIDE[+b.dataset.gi]; if (!g) return; const d = b.closest('details'); if (d) d.open = true; gtSpeak([g[1] + '.', ...g[2]]); });
  if (!TTS.voice()) h && h.insertAdjacentHTML('afterend', '<p class="mut" style="font-size:12.5px">إن لم يُسمع صوت: على Windows أضيفوا العربية من الإعدادات ← الوقت واللغة ← الكلام. على أندرويد يعمل صوت Google العربي.</p>');
});
{ const _go = go; go = function (v) { if (GT.on && v != 'guide') gtStop(); return _go.apply(this, arguments); }; }

/* ---------- الإصدار والدليل ---------- */
{ const _s = V.settings; V.settings = function () {
  _s(); const dp = $('#devp'); if (!dp) return; const v = dp.querySelector('h3 b'); if (v) v.textContent = APPV9; const h3 = dp.querySelector('h3'); if (h3) h3.innerHTML = h3.innerHTML.replace(/\(\d+ [^)]*2026\)/, '(' + fmtD(APPD9) + ')');
  dp.querySelectorAll('.devt .pill').forEach(x => { const t = x.textContent.replace(' · يحتاج تحديثًا', '').trim(); if (!/^\d/.test(t)) return; if (t == APPV9) { x.className = 'pill ok'; x.textContent = t; } else { x.className = 'pill warn'; x.textContent = t + ' · يحتاج تحديثًا'; } });
}; }
credit = function () { document.querySelectorAll('.foot .credit').forEach(c => { c.innerHTML = `تطوير donialabstech · <span class="vlink" data-v="changes">الإصدار ${APPV9}</span>`; }); };
{ const _c = V.changes; V.changes = function () { _c(); const p = main.querySelector('.head p'); if (p) p.textContent = `الإصدار الحالي ${APPV9} · ${fmtD(APPD9)}`; }; }
whatsNew = function () {
  if (window.QS_DEMO || !META.me || !ME() || VIEW == 'scr' || VIEW == 'tv' || dlg.open) return; let seen = ''; try { seen = localStorage.getItem('seenv') || ''; } catch (e) {}
  if (seen == APPV9) return; try { localStorage.setItem('seenv', APPV9); } catch (e) {}
  const L = CHANGES.filter(c => ['2.5', '2.6', APPV9].includes(c[0]) && !(seen >= c[0])).flatMap(c => c[2]);
  dlg.innerHTML = `<div class="dl"><h2>🆕 تحدّثت المنصة إلى الإصدار ${APPV9}</h2><ul style="margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:6px">${(L.length ? L : CHANGES[0][2]).map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="tools"><button class="btn" data-a="close">حسنًا</button><button class="btn ghost" data-v="changes">سجل التحديثات</button></div></div>`; dlg.showModal();
};
regDev = function () {
  if (window.QS_DEMO || !S || !META.me || !ME()) return; const c = S.devs[META.dev] || {};
  if (c.ver != APPV9 || c.u != META.me || c.ua != uaShort() || !!c.gs != !!META.gs) emit('dev', { id: META.dev, ver: APPV9, u: META.me, ua: uaShort(), gs: META.gs ? 1 : 0 });
};
GUIDE.push(['🎬', 'استوديو تسجيل الدروس', [
  'من القائمة «🎬 الاستوديو». اكتب عنوان الدرس واسم الشيخ.',
  'اختر الخلفية: خلفية المسجد مع العنوان، أو «🖥 شاشة أو نافذة مشتركة» على الحاسوب (مصحف إلكتروني، شرائح، كتاب PDF)، أو «🖼 صورة» لصفحة مصحف أو كتاب.',
  'الكاميرا: «الإمام في دائرة» كاليوتيوب، أو «الكاميرا كاملة»، أو دون كاميرا. اسحب الدائرة بالفأرة أو الإصبع، وغيّر حجمها ومكانها. المقاس أفقي ليوتيوب أو عمودي للريلز.',
  '«⏺ ابدأ التسجيل»، ثم «⏸ إيقاف مؤقت» أو «⏹ إنهاء». بعدها شاهد الفيديو، ثم «⬇ نزّل الفيديو» وارفعه إلى قناة المسجد، وضع رابطه في «البرنامج» أو «المدونة».',
  'الفيديو لا يُحفظ داخل المنصة ولا يُرفع تلقائيًا: نزّله قبل مغادرة الصفحة. أفضل نتيجة على الحاسوب بمتصفح Chrome أو Edge، مع ميكروفون قريب من الإمام.',
  'قراءة الدليل بالصوت: في «دليل الاستخدام» زر «🔊 استمع» بجانب كل فقرة، و«🔊 اقرأ الدليل كله» في الأعلى.']]);
