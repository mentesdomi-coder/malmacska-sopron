import { sound } from './audio.js?v=8';
import { initLaserCat, initLedgeCat } from './laser-cat.js?v=13';
import { t, H, getLang, onLang, applyLang, initLangSwitch } from './i18n.js?v=1';

document.documentElement.lang = 'hu';
const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer:coarse)').matches;
const rich = !reduce && matchMedia('(hover:hover) and (pointer:fine)').matches;
const wide = () => innerWidth > 900;
const hash = location.hash.replace('#', '');
if (rich) document.body.classList.add('rich');
gsap.registerPlugin(ScrollTrigger); gsap.defaults({ ease: 'expo.out', duration: 1.3 });
const NS = 'http://www.w3.org/2000/svg';

/* =========================================================
   Opening hours, daylight, weather
   ========================================================= */
const LAT = 47.6784, LON = 16.5403;
// opening hours per weekday (0 = Sunday): Wed–Fri 14–19, Sat 10–19, Sun 10–18, Mon–Tue closed
const HOURS = { 0: [10, 18], 3: [14, 19], 4: [14, 19], 5: [14, 19], 6: [10, 19] };
const OPEN_DAYS = Object.keys(HOURS).map(Number);
function bpNow() {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Budapest', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const g = (t) => f.find((p) => p.type === t)?.value;
  return { wd: { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g('weekday')], h: +g('hour') % 24, m: +g('minute') };
}
function openState() {
  const { wd, h, m } = bpNow(), mins = h * 60 + m;
  const L = H[getLang()], today = HOURS[wd];
  let open = !!today && mins >= today[0] * 60 && mins < today[1] * 60;
  if (hash === 'zarva') open = false; if (hash === 'nyitva') open = true;
  let text, short;
  if (open) [text, short] = L.openTill((today || [10, 18])[1]);
  else if (today && mins < today[0] * 60) [text, short] = L.opensToday(today[0]);
  else { let d = 1; while (!HOURS[(wd + d) % 7]) d++; const nd = (wd + d) % 7; [text, short] = L.closed(nd, HOURS[nd][0], d === 1); }
  return { open, text, short, wd, h, m };
}
function sunTimes(d = new Date()) {
  const n = Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5);
  const decl = 23.44 * Math.sin(2 * Math.PI * (284 + n) / 365) * Math.PI / 180, lat = LAT * Math.PI / 180;
  const h0 = Math.acos(clamp((Math.sin(-0.833 * Math.PI / 180) - Math.sin(lat) * Math.sin(decl)) / (Math.cos(lat) * Math.cos(decl)), -1, 1)) * 180 / Math.PI;
  const B = 2 * Math.PI * (n - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const noon = 12 - LON / 15 - eot / 60; return { rise: noon - h0 / 15, set: noon + h0 / 15 };
}
const fmtUTC = (hU) => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setTime(d.getTime() + hU * 3600e3); return new Intl.DateTimeFormat('hu-HU', { timeZone: 'Europe/Budapest', hour: '2-digit', minute: '2-digit' }).format(d); };
const WX = (c) => c === 0 ? 'derült' : c <= 2 ? 'gyengén felhős' : c === 3 ? 'borult' : c <= 48 ? 'köd' : c <= 57 ? 'szitálás' : c <= 67 ? 'eső' : c <= 77 ? 'havazás' : c <= 82 ? 'zápor' : c <= 86 ? 'hózápor' : 'zivatar';
const WXK = (c) => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95 ? 'rain' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : 'none';
let laserCat = null, isClosed = false, weatherKind = 'none', wxText = '';
function applyTime() {
  const s = sunTimes(), now = new Date(), hU = now.getUTCHours() + now.getUTCMinutes() / 60;
  let night = hU > s.set - 0.2 || hU < s.rise + 0.1;
  if (hash === 'este') night = true; if (hash === 'nappal') night = false;
  // the page always stays in its light look (no automatic evening theme)
  document.documentElement.classList.remove('este');
  const st = openState(); isClosed = !st.open;
  const chip = $('#status'); chip.classList.toggle('open', st.open); chip.classList.toggle('closed', !st.open); chip.querySelector('span').textContent = st.short;
  laserCat?.setClosed(isClosed);
  const sunTxt = hU < s.set && hU > s.rise ? `${H[getLang()].sunset} ${fmtUTC(s.set)}` : `${H[getLang()].sunrise} ${fmtUTC(s.rise)}`;
  $('#heroLive').textContent = [st.text, wxText ? `Sopron ${wxText}` : '', sunTxt].filter(Boolean).join(' · ');
  renderHours(st);
}
async function loadWeather() {
  return; // weather effects removed on request: the photo never shows rain or snow
  if (hash === 'eso') { weatherKind = 'rain'; wxText = 'eső'; return; }
  if (hash === 'ho') { weatherKind = 'snow'; wxText = 'havazás'; return; }
  try {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 4500);
    const j = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code&timezone=Europe%2FBudapest`, { signal: ctl.signal })).json();
    const c = j.current.weather_code; wxText = `${Math.round(j.current.temperature_2m)} °C, ${WX(c)}`; weatherKind = WXK(c);
  } catch (e) { /* preview without network: time of day only */ }
}
function initWeather() {
  const cv = $('#weatherCv'), ctx = cv.getContext('2d');
  let W, H, dpr, drops = [], flakes = [], vis = true, running = false, last = 0, t = 0;
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
    drops = Array.from({ length: Math.round(W * H / 2400) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 3, v: 0, slide: Math.random() < 0.1 }));
    flakes = Array.from({ length: Math.round(W * H / 5000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 2.2, s: 18 + Math.random() * 40, p: Math.random() * 6 })); }
  function drop(x, y, r) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.55, 'rgba(220,235,245,.16)'); g.addColorStop(1, 'rgba(40,50,60,.32)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r * .85, r, 0, 0, 7); ctx.fill(); }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (weatherKind === 'rain') {
      ctx.strokeStyle = 'rgba(220,232,240,.25)'; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < 60; i++) { const x = (i * 97 + t * 240) % (W + 40) - 20, y = ((i * 211) % H + t * 900 * (0.7 + (i % 5) * 0.08)) % (H + 60) - 30; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 15); } ctx.stroke();
      for (const d of drops) { if (d.slide) { d.v = Math.min(d.v + dt * 60, 110); d.y += d.v * dt; if (Math.random() < 0.02) d.v *= 0.2; if (d.y > H + 10) { d.y = -10; d.x = Math.random() * W; } } drop(d.x, d.y, d.r); }
    } else if (weatherKind === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      for (const f of flakes) { f.y += f.s * dt; f.x += Math.sin(t + f.p) * 12 * dt; if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); }
    }
    if (weatherKind !== 'none' && vis && !document.hidden) requestAnimationFrame(frame); else running = false;
  }
  const kick = () => { if (running || weatherKind === 'none' || !vis) return; running = true; last = performance.now(); requestAnimationFrame(frame); };
  size(); addEventListener('resize', size); new IntersectionObserver((e) => { vis = e[0].isIntersecting; kick(); }).observe(cv);
  return { kick, size };
}

/* =========================================================
   Wheel-cat logo (after the iron sign) with eyes that follow
   ========================================================= */
function buildWheelcat(svg, big) {
  const R = 58;
  const el = (tag, attrs, parent = svg) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
  const g = el('g', { class: 'wc', fill: 'none', stroke: 'currentColor', 'stroke-linejoin': 'miter', 'stroke-linecap': 'butt' });
  const P = (a, r = R) => [Math.cos(a * Math.PI / 180) * r, Math.sin(a * Math.PI / 180) * r];
  // ears: open triangular frames rising from the rim
  const earL = [P(-142), [-47, -88], P(-104)], earR = [P(-38), [47, -88], P(-76)];
  const ears = [earL, earR].map((e) => el('path', { class: 'wc-ear', d: `M${e[0][0].toFixed(1)} ${e[0][1].toFixed(1)} L${e[1][0]} ${e[1][1]} L${e[2][0].toFixed(1)} ${e[2][1].toFixed(1)}`, 'stroke-width': 5.2 }, g));
  const spk = el('g', { class: 'wc-spk' }, g);
  const spokes = [];
  for (let i = 0; i < 16; i++) { const a = i * 22.5; const [x1, y1] = P(a, 9), [x2, y2] = P(a, R - 3); spokes.push(el('line', { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1) }, spk)); }
  const wh = el('g', { class: 'wc-whisk' }, g); const whisk = [];
  [157.5, 180, 202.5, -22.5, 0, 22.5].forEach((a) => { const [x1, y1] = P(a, R + 4), [x2, y2] = P(a, R + 22); whisk.push(el('line', { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1) }, wh)); });
  const rim = el('circle', { class: 'wc-rim', r: R, 'stroke-width': 7 }, g);
  const eyes = el('g', { class: 'wc-eyes' });
  const eyeData = [[-25, -22], [25, -22]].map(([x, y]) => {
    const eg = el('g', { transform: `translate(${x} ${y})` }, eyes);
    el('path', { class: 'wc-eye', d: 'M-13 0 Q0 -11 13 0 Q0 11 -13 0 Z' }, eg);
    const clip = el('clipPath', { id: 'ec' + Math.random().toString(36).slice(2, 8) }, eg);
    el('path', { d: 'M-12 0 Q0 -10 12 0 Q0 10 -12 0 Z' }, clip);
    const inner = el('g', { 'clip-path': `url(#${clip.id})` }, eg);
    const iris = el('circle', { class: 'wc-iris', r: 7.2 }, inner);
    const pupil = el('ellipse', { class: 'wc-pupil', rx: 1.8, ry: 6.2 }, inner);
    const shine = el('circle', { class: 'wc-shine', r: 1.4, cx: -2.4, cy: -2.6 }, inner);
    return { eg, iris, pupil, shine };
  });
  const nose = el('path', { class: 'wc-nose', d: 'M-9 -5 L9 -5 L0 8 Z' });
  return { svg, ears, spokes, whisk, rim, eyes, eyeData, nose };
}
const logos = [];
function initLogos() {
  $$('.wheelcat').forEach((svg) => logos.push(buildWheelcat(svg, svg.id === 'heroLogo')));
  const ptr = { x: innerWidth / 2, y: innerHeight * 0.3, t: 0 };
  addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = performance.now(); }, { passive: true });
  let blinkAt = performance.now() + 2600, blinkT = -1;
  logos.forEach((L) => { L.cur = [0, 0]; L.eyes.style.transformBox = 'fill-box'; L.eyes.style.transformOrigin = '50% 50%'; });
  gsap.ticker.add(() => {
    const now = performance.now();
    let tx = ptr.x, ty = ptr.y;
    if (document.body.classList.contains('laser-on')) { const r = $('#laser').getBoundingClientRect(); tx = r.left + 6; ty = r.top + 6; }
    else if (coarse && now - ptr.t > 2500) { tx = innerWidth / 2 + Math.sin(now / 1900) * innerWidth * 0.45; ty = innerHeight * 0.5 + Math.cos(now / 2600) * 160; }
    for (const L of logos) {
      const r = L.svg.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height * 0.42, dx = tx - cx, dy = ty - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
      L.cur[0] += (dx / d * 4.6 * k - L.cur[0]) * 0.16; L.cur[1] += (dy / d * 3.2 * k - L.cur[1]) * 0.16;
      const dil = 1.8 + (1 - Math.min(1, d / 420)) * 1.6 + (document.documentElement.classList.contains('este') ? 1.6 : 0);
      L.eyeData.forEach((E) => { E.iris.setAttribute('cx', L.cur[0].toFixed(2)); E.iris.setAttribute('cy', L.cur[1].toFixed(2)); E.pupil.setAttribute('cx', L.cur[0].toFixed(2)); E.pupil.setAttribute('cy', L.cur[1].toFixed(2)); E.pupil.setAttribute('rx', dil.toFixed(2)); });
    }
    if (now > blinkAt) { blinkT = now; blinkAt = now + 2800 + Math.random() * 4200; }
    if (blinkT > 0) { const u = (now - blinkT) / 170, s = u < 1 ? 1 - Math.sin(u * Math.PI) * 0.94 : 1; logos.forEach((L) => L.eyes.style.transform = `scaleY(${s})`); if (u >= 1) blinkT = -1; }
  });
}
// the drawing-in of the logo (opening sequence)
function logoIntro(L) {
  const tl = gsap.timeline();
  const len = 2 * Math.PI * 58;
  gsap.set(L.rim, { strokeDasharray: len, strokeDashoffset: len, rotate: -90, svgOrigin: '0 0' });
  L.ears.forEach((e) => { const l = e.getTotalLength(); gsap.set(e, { strokeDasharray: l, strokeDashoffset: l }); });
  gsap.set(L.spokes, { scale: 0, svgOrigin: '0 0' });
  gsap.set(L.whisk, { opacity: 0, x: (i) => (i < 3 ? 10 : -10) });
  gsap.set(L.nose, { scale: 0, svgOrigin: '0 0' });
  gsap.set(L.eyes, { scaleY: 0, transformOrigin: '50% 50%' });
  tl.to(L.rim, { strokeDashoffset: 0, duration: 1.3, ease: 'power3.inOut' }, 0)
    .to(L.spokes, { scale: 1, duration: 0.9, stagger: { each: 0.035, from: 'start' }, ease: 'power3.out' }, 0.35)
    .to(L.ears, { strokeDashoffset: 0, duration: 0.7, stagger: 0.12, ease: 'power2.out' }, 1.0)
    .to(L.whisk, { opacity: 1, x: 0, duration: 0.7, stagger: 0.04 }, 1.15)
    .to(L.nose, { scale: 1, duration: 0.6, ease: 'back.out(3)' }, 1.25)
    .to(L.eyes, { scaleY: 1, duration: 0.35, ease: 'power2.out' }, 1.55)
    .set(L.eyes, { clearProps: 'transform' })
    .set(L.rim, { clearProps: 'strokeDasharray,strokeDashoffset' });
  // a little mill-wheel spin while it is drawn
  tl.fromTo(L.svg, { rotate: -40 }, { rotate: 0, duration: 1.8, ease: 'expo.out' }, 0);
  return tl;
}

/* =========================================================
   Opening: the logo draws itself, then we go through the wheel
   ========================================================= */
function initIntro(done) {
  const intro = $('#intro'), L = logos.find((x) => x.svg.id === 'introLogo');
  const finishNow = () => { intro.classList.add('done'); document.body.classList.remove('lock'); lenis?.start(); done(); };
  if (reduce || hash === 'nointro' || !L) { finishNow(); return; }
  document.body.classList.add('lock'); lenis?.stop();
  gsap.set(['#top', '.hero__text > *', '.ar--r .ar__in', '#arCap', '#archC .ar__in', '#heroFull'], { opacity: 0 });
  const hole = $('#imHole'), photo = $('#introPhoto'), pimg = $('img', photo), word = $('.intro__word');
  if (heroFullMode) {
    const fitIntro = () => { const inn = $('#introIn'), a = pimg.naturalWidth ? pimg.naturalWidth / pimg.naturalHeight : 1.515, W = photo.clientWidth, H = photo.clientHeight, w = Math.max(W, H * a), h = w / a;
      Object.assign(inn.style, { right: 'auto', bottom: 'auto', width: w + 'px', height: h + 'px', left: (W - w) / 2 + 'px', top: (H - h) / 2 + 'px' }); };
    fitIntro(); pimg.addEventListener('load', fitIntro); addEventListener('resize', fitIntro);
  }
  const imgs = [pimg, $('#heroFull img') || $('#archC img')].map((im) => im.decode ? im.decode().catch(() => {}) : Promise.resolve());
  const logoBox = () => L.svg.getBoundingClientRect();
  const rimR = () => logoBox().height / 170 * 58;
  let killed = false, tlA = null, tlB = null;
  Promise.race([Promise.all(imgs), new Promise((r) => setTimeout(r, 2500))]).then(() => {
    if (killed) return;
    const tl = tlA = gsap.timeline({ onComplete: land });
    tl.add(logoIntro(L), 0.1)
      .from(word, { opacity: 0, letterSpacing: '1em', duration: 1.6 }, 0.9)
      // the wheel turns, the hub opens a window onto the room
      .to(L.spokes, { rotation: '+=120', svgOrigin: '0 0', duration: 1.5, ease: 'power2.inOut' }, 2.0)
      .to([L.eyes, L.nose], { opacity: 0, duration: 0.3 }, 2.1)
      .to(word, { opacity: 0, y: 14, duration: 0.5, ease: 'power2.in' }, 2.1)
      .fromTo(hole, { attr: { r: 0 } }, { attr: { r: () => rimR() * 0.93 }, duration: 0.9, ease: 'power3.inOut' }, 2.1)
      // fly through the wheel
      .add('through', 3.05)
      .to(L.svg, { scale: 9, opacity: 0, duration: 1.25, ease: 'power3.in' }, 'through')
      .to(hole, { attr: { r: () => Math.hypot(innerWidth, innerHeight) * 0.62 }, duration: 1.15, ease: 'power3.in' }, 'through+=0.08')
      .fromTo(pimg, { scale: 1.3 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 2.1);
  });
  function land() {
    // the full-screen room shrinks into the arch of the hero
    $('#introMask').style.display = 'none'; L.svg.style.display = 'none';
    const box = $('#archC .ar__in').getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    const r = getComputedStyle($('#archC .ar__in')).borderTopLeftRadius;
    if (killed) return;
    const tl = tlB = gsap.timeline({ onComplete: () => { gsap.set(['#archC .ar__in', '#heroFull'], { opacity: 1 }); gsap.set(['.ar--r .ar__in', '.hero__text > *'], { clearProps: 'clipPath,transform' }); finishNow(); } });
    if (heroFullMode) {
      const o = { p: 1 }; gsap.set(pimg, { scale: 1 });
      tl.to(o, { p: 0, duration: 1.25, ease: 'expo.inOut', onUpdate: () => { photo.style.clipPath = archClip(o.p); } }, 0)
        .set('#heroFull', { opacity: 1 }, 1.25).to(photo, { opacity: 0, duration: 0.01 }, 1.26);
    } else {
      tl.to(photo, { left: box.left, top: box.top, width: box.width, height: box.height, borderTopLeftRadius: `${box.width / 2}px ${box.height * 0.32}px`, borderTopRightRadius: `${box.width / 2}px ${box.height * 0.32}px`, duration: 1.25, ease: 'expo.inOut' }, 0)
        .to(pimg, { scale: 1.0, duration: 1.25, ease: 'expo.inOut' }, 0)
        .to(photo, { opacity: 0, duration: 0.35 }, 1.2);
    }
    tl
      .to('#top', { opacity: 1, duration: 0.8 }, 0.6)
      .fromTo('.hero__text > *', { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: 0.07, ease: 'expo.out' }, 0.5)
      .fromTo('.ar--r .ar__in', { opacity: 1, clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' }, 0.7)
      .to('#arCap', { opacity: 1, duration: 0.6 }, 1.4);
    if (!heroFullMode) gsap.set(photo, { borderTopLeftRadius: '0px 0px', borderTopRightRadius: '0px 0px' });
  }
  $('#introSkip').addEventListener('click', () => { killed = true; tlA?.kill(); tlB?.kill(); gsap.set(['#archC .ar__in', '.hero__text > *', '.ar--r .ar__in'], { clearProps: 'all' }); gsap.to(intro, { opacity: 0, duration: 0.4, onComplete: () => { gsap.set(['#top', '.hero__text > *', '.ar--r .ar__in', '#arCap', '#archC .ar__in', '#heroFull'], { opacity: 1, y: 0 }); gsap.set(['.hero__text > *', '.ar--r .ar__in'], { clearProps: 'clipPath' }); finishNow(); } }); });
}

/* =========================================================
   Smooth scroll, header, rail
   ========================================================= */
let lenis = null;
function initRail() {
  // rail
  const secs = $$('[data-rail]'), list = $('#railList');
  $('#railTot').textContent = String(secs.length).padStart(2, '0');
  const items = secs.map((s) => { const li = document.createElement('li'); li.innerHTML = `<a href="#${s.id}" aria-label="${s.dataset.rail}" data-ta="aria-label"><span data-t>${s.dataset.rail}</span><svg class="paw" aria-hidden="true"><use href="#i-paw"/></svg></a>`; list.appendChild(li);
    $('a', li).addEventListener('click', (e) => { e.preventDefault(); const y = s.id === 'kezdo' ? 0 : s.getBoundingClientRect().top + scrollY - 70; if (lenis) lenis.scrollTo(y, { duration: 1.6 }); else scrollTo({ top: y, behavior: 'smooth' }); });
    return li; });
  const navLinks = $$('.nav a');
  secs.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', onToggle: (self) => { if (!self.isActive) return;
    items.forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('past', k < i); }); $('#railNum').textContent = String(i + 1).padStart(2, '0');
    navLinks.forEach((l) => l.classList.toggle('on', l.getAttribute('href') === '#' + s.id)); } }));
}
function initAwning() {
  if (reduce) return;
  const top = $('#top'); let lastY = scrollY, v = 0, a = 0;
  gsap.ticker.add((t, dms) => {
    const y = scrollY, dy = y - lastY; lastY = y; const dt = Math.min(0.05, dms / 1000);
    v += (clamp(Math.abs(dy) * 0.012, 0, 0.45) - a) * 14 * dt - v * 6 * dt; a += v * dt * 10; a = clamp(a, -0.2, 0.5);
    if (Math.abs(a) > 0.002 || Math.abs(v) > 0.002) top.style.setProperty('--flap', a.toFixed(3));
  });
}
function initScroll() {
  if (rich && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    lenis.on('scroll', ScrollTrigger.update);
  }
  const mb = $('#menuBtn'), nav = $('#nav');
  const closeMenu = () => { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); };
  mb.addEventListener('click', () => { const o = !nav.classList.contains('open'); nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', String(o)); });
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (id.length < 2) return; const el = $(id); if (!el) return;
    e.preventDefault(); closeMenu();
    const y = el.getBoundingClientRect().top + scrollY - 70;
    if (lenis) lenis.scrollTo(id === '#kezdo' ? 0 : y, { duration: 1.6 }); else scrollTo({ top: id === '#kezdo' ? 0 : y, behavior: reduce ? 'auto' : 'smooth' });
  }));
  const top = $('#top'); let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY; top.classList.toggle('solid', y > 40);
    if (y > innerHeight && y > lastY + 3 && !nav.classList.contains('open')) top.classList.add('hide'); else if (y < lastY - 3) top.classList.remove('hide');
    lastY = y;
  }, { passive: true });
  ScrollTrigger.create({ start: 200, end: 'max', onToggle: (self) => $('#rail').classList.toggle('on', self.isActive) });
}

/* =========================================================
   Hero: arches, parallax, scroll expand
   ========================================================= */
const heroFullMode = rich && wide();
function setupHeroFull() {
  if (!heroFullMode) return;
  document.body.classList.add('hero-full');
  const arch = $('#archC .ar__in'), full = document.createElement('div');
  full.className = 'hero__full'; full.id = 'heroFull';
  const inner = document.createElement('div'); inner.className = 'hf__in';
  const img = $('img', arch), night = $('.night', arch), cv = $('#weatherCv');
  img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.src = 'img/hero-2400.webp';
  inner.append(img, night); full.append(inner, cv);
  $('#heroPin').prepend(full);
  const fit = () => { coverFull(); full.style.clipPath = archClip(0); };
  if (img.complete) fit(); else img.addEventListener('load', fit);
  fit(); addEventListener('resize', fit);
}
function initHero(L) {
  setupHeroFull();
  // side arches cycle their photos
  const caps = ['Max, a ragdoll', 'A cicafa lakója', 'A logó a boltíves fülkében', 'A pult'];
  $$('.ar--r').forEach((ar) => {
    const imgs = $$('img', ar), cap = $('#arCap'); let i = 0;
    setInterval(() => { if (document.hidden) return; imgs[i].classList.remove('on'); i = (i + 1) % imgs.length; imgs[i].classList.add('on');
      gsap.to(cap, { opacity: 0, duration: 0.4, onComplete: () => { cap.__k = caps[i]; cap.textContent = t(caps[i]); gsap.to(cap, { opacity: 1, duration: 0.6 }); } }); }, 6000);
  });
  // scroll: the arch is a window onto a full-size photo; scrolling only opens the window.
  // The photo itself never scales or moves, so nothing is re-sampled while scrolling.
  if (heroFullMode) {
    const pin = $('#heroPin'), full = $('#heroFull');
    const st = { p: 0 };
    const apply = () => { full.style.clipPath = archClip(st.p); };
    addEventListener('resize', apply);
    ScrollTrigger.addEventListener('refresh', apply);
    const tl = gsap.timeline({ scrollTrigger: { trigger: pin, start: 'top top', end: '+=110%', pin: true, scrub: 0.6, invalidateOnRefresh: true } });
    tl.to(st, { p: 1, ease: 'power2.inOut', duration: 1, onUpdate: apply }, 0)
      .to('.ar--r', { xPercent: 60, opacity: 0, ease: 'power2.in', duration: 0.6 }, 0)
      .to('.hero__text', { xPercent: -30, opacity: 0, ease: 'power2.in', duration: 0.5 }, 0)
      .to({}, { duration: 0.25 });
    apply();
  }
}
// clip-path for the arch window at progress p (0 = arch, 1 = full pin)
function archClip(p) {
  const pin = $('#heroPin').getBoundingClientRect(), r = $('#archC .ar__in').getBoundingClientRect();
  const W = pin.width, H = pin.height, q = 1 - p;
  const t = (r.top - pin.top) * q, l = (r.left - pin.left) * q, rr = (pin.right - r.right) * q, b = (pin.bottom - r.bottom) * q;
  const rx = (r.width / 2) * q, ry = (r.height * 0.32) * q;
  return `inset(${t.toFixed(2)}px ${rr.toFixed(2)}px ${b.toFixed(2)}px ${l.toFixed(2)}px round ${rx.toFixed(2)}px ${rx.toFixed(2)}px 0px 0px / ${ry.toFixed(2)}px ${ry.toFixed(2)}px 0px 0px)`;
}
// size the photo like object-fit: cover, so the night-time lamp glows stay on the lamps
function coverFull() {
  const pin = $('#heroPin'), inner = $('#heroFull .hf__in'), img = $('img', inner);
  const a = (img.naturalWidth && img.naturalHeight) ? img.naturalWidth / img.naturalHeight : 1.515;
  const W = pin.clientWidth, H = pin.clientHeight, w = Math.max(W, H * a), h = w / a;
  Object.assign(inner.style, { width: w + 'px', height: h + 'px', left: (W - w) / 2 + 'px', top: (H - h) / 2 + 'px' });
}

/* =========================================================
   Reveals, mill wheel
   ========================================================= */
function initReveals() {
  if (reduce) return;
  $$('.reveal-lines').forEach((h) => { h.innerHTML = `<span class="ln"><span>${h.innerHTML}</span></span>`; gsap.from($('.ln>span', h), { yPercent: 110, duration: 1.4, scrollTrigger: { trigger: h, start: 'top 86%', once: true } }); });
  $$('.pic__in').forEach((p) => { const img = $('img', p);
    gsap.from(p, { clipPath: 'inset(100% 0 0 0)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: p, start: 'top 88%', once: true } });
    gsap.from(img, { yPercent: 18, scale: 1.3, duration: 1.8, scrollTrigger: { trigger: p, start: 'top 88%', once: true } }); });
  gsap.from('.timeline li', { y: 30, opacity: 0, duration: 1.2, stagger: 0.08, scrollTrigger: { trigger: '.timeline', start: 'top 86%', once: true } });
  gsap.from('.rules li', { y: 40, opacity: 0, duration: 1.3, stagger: 0.09, scrollTrigger: { trigger: '.rules', start: 'top 86%', once: true } });
  gsap.from('.prog li', { y: 30, opacity: 0, duration: 1.2, stagger: 0.08, scrollTrigger: { trigger: '.prog', start: 'top 86%', once: true } });
  gsap.from('.contact div', { y: 24, opacity: 0, duration: 1.2, stagger: 0.07, scrollTrigger: { trigger: '.contact', start: 'top 92%', once: true } });
}
function initWheel() {
  const g = $('#millWheel .w-spk'), rot = $('#wheelRot'), pour = $('#wheelPour'), water = $('#wheelWater');
  let s = '';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 8; s += `<line x1="${(Math.cos(a) * -86).toFixed(1)}" y1="${(Math.sin(a) * -86).toFixed(1)}" x2="${(Math.cos(a) * 86).toFixed(1)}" y2="${(Math.sin(a) * 86).toFixed(1)}"/>`; }
  for (let i = 0; i < 24; i++) s += `<path d="M-6 -107 L6 -107 L4 -88 L-4 -88 Z" transform="rotate(${i * 15})"/>`;
  g.innerHTML = s;
  pour.innerHTML = Array.from({ length: 9 }, () => '<circle r="2.2"/>').join('');
  const drops = $$('circle', pour);
  let ang = 0, lastY = scrollY, v = 0, vis = false, t = 0;
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(rot.ownerSVGElement);
  gsap.ticker.add((tt, dt) => {
    const y = scrollY, dy = y - lastY; lastY = y; if (!vis) return; t += dt / 1000;
    v += ((reduce ? 0 : dy * 0.16) - v) * 0.1; ang += v + (reduce ? 0 : 0.12 * dt / 16.7);
    rot.setAttribute('transform', `rotate(${ang.toFixed(2)})`);
    drops.forEach((d, i) => { const u = (t * 1.4 + i / drops.length) % 1; d.setAttribute('cx', (8 + u * 14 + (i % 3)).toFixed(1)); d.setAttribute('cy', (-102 + u * u * 70).toFixed(1)); d.style.opacity = (1 - u).toFixed(2); });
    let w = 'M-120 112'; for (let x = -120; x <= 120; x += 12) w += ` L${x} ${(112 + Math.sin(x / 16 + t * 2.4) * 2.2).toFixed(1)}`; water.setAttribute('d', w + ' L120 130 L-120 130 Z');
  });
}

/* =========================================================
   Picture wall: frames hanging on strings, swinging
   ========================================================= */
// strings: from the nail straight to two hooks that sit on the frame's real edge
const NAIL_Y = 46; // nail sits this far above the frame top (also the swing pivot)
function hookY(fr, w, h, x) {
  // y of the frame's outer edge at horizontal position x (box coordinates)
  if (fr.classList.contains('fr--round')) { const r = w / 2, dx = x - r; return r - Math.sqrt(Math.max(0, r * r - dx * dx)); }
  if (fr.classList.contains('fr--arch')) {
    const f = Math.min(1, w / 1998, h / (0.46 * h + 6)), rx = 999 * f, ry = 0.46 * h * f; // CSS radius scaling
    const d = Math.min(x, w - x); if (d >= rx) return 0;
    const dx = rx - d; return ry * (1 - Math.sqrt(Math.max(0, 1 - (dx / rx) ** 2)));
  }
  return 0;
}
function drawStrings() {
  $$('#wall .fr').forEach((fr) => {
    const box = $('.fr__box', fr), str = $('.fr__str', fr), w = box.offsetWidth, h = box.offsetHeight;
    const k = fr.classList.contains('fr--round') ? 0.27 : fr.classList.contains('fr--arch') ? 0.24 : 0.16;
    const xs = [w * k, w * (1 - k)], ys = xs.map((x) => hookY(fr, w, h, x) + 5);
    const top = NAIL_Y + 10, H = top + Math.max(...ys) + 6;
    Object.assign(str.style, { top: -top + 'px', height: H + 'px', left: '0px', right: '0px' });
    const ny = top - NAIL_Y;
    str.innerHTML = `<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" aria-hidden="true"><defs><radialGradient id="nailG" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#e9d6b0"/><stop offset="1" stop-color="#5a3b22"/></radialGradient></defs>
      <path d="M${xs[0].toFixed(1)} ${(top + ys[0]).toFixed(1)} L${(w / 2).toFixed(1)} ${ny + 1} L${xs[1].toFixed(1)} ${(top + ys[1]).toFixed(1)}"/>
      <circle class="hook" cx="${xs[0].toFixed(1)}" cy="${(top + ys[0] + 2).toFixed(1)}" r="3.6"/><circle class="hook" cx="${xs[1].toFixed(1)}" cy="${(top + ys[1] + 2).toFixed(1)}" r="3.6"/>
      <circle class="nail" cx="${(w / 2).toFixed(1)}" cy="${ny}" r="4.6"/></svg>`;
    fr.style.transformOrigin = `50% ${-NAIL_Y}px`;
  });
}
function initWall() {
  const frs = $$('#wall .fr'); if (!frs.length) return;
  drawStrings(); new ResizeObserver(() => drawStrings()).observe($('#wall'));
  const P = frs.map((el, i) => ({ el, a: 0, v: 0, k: 18 + (i % 3) * 4, sign: i % 2 ? 1 : -1, hov: 0 }));
  if (!reduce) {
    gsap.set(frs, { y: -90, opacity: 0 });
    ScrollTrigger.create({ trigger: '#wall', start: 'top 80%', once: true, onEnter: () => {
      gsap.to(frs, { y: 0, opacity: 1, duration: 1.4, ease: 'elastic.out(1,.55)', stagger: 0.1 });
      P.forEach((p, i) => setTimeout(() => { p.v += p.sign * (2.4 + Math.random()); }, 200 + i * 100));
    } });
  }
  P.forEach((p) => {
    p.el.addEventListener('pointerenter', () => { p.hov = 1; gsap.to($('.fr__box', p.el), { scale: 1.025, duration: 0.6 }); });
    p.el.addEventListener('pointerleave', () => { p.hov = 0; gsap.to($('.fr__box', p.el), { scale: 1, duration: 0.8 }); });
    p.el.addEventListener('pointermove', (e) => { p.v += (e.movementX || 0) * 0.004; });
    p.el.addEventListener('click', () => { p.v += p.sign * 3; sound.unlock(); });
  });
  let vis = false, lastY = scrollY, t = 0;
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; }, { rootMargin: '100px' }).observe($('#wall'));
  gsap.ticker.add((tt, dms) => {
    const y = scrollY, dy = y - lastY; lastY = y; if (!vis || reduce) return;
    const dt = Math.min(0.05, dms / 1000); t += dt;
    P.forEach((p, i) => {
      p.v += (-p.k * p.a) * dt - p.v * 1.6 * dt + dy * 0.0009 * p.sign + Math.sin(t * 0.8 + i * 1.7) * 0.012;
      p.a = clamp(p.a + p.v * dt, -0.32, 0.32);
      p.el.style.transform = `rotate(${(p.a * 18).toFixed(3)}deg)`;
    });
  });
}

/* =========================================================
   Drinks that fill up, the cake under its glass dome
   ========================================================= */
const wave = (y, a, ph) => { let d = `M-10 ${y.toFixed(1)}`; for (let x = -10; x <= 230; x += 10) d += ` L${x} ${(y + Math.sin(x / 18 + ph) * a).toFixed(2)}`; return d + ` L230 ${(y + 6).toFixed(1)} L-10 ${(y + 6).toFixed(1)} Z`; };
const DRINKS = [
  { name: 'Kávékülönlegességek', note: 'Helyben pörkölt kávéból', hot: true, top: 40, bot: 222,
    glass: 'M70 40 L150 40 L143 214 Q142 222 134 222 L86 222 Q78 222 77 214 Z',
    layers: [['#6B3E1F', 0.22], ['url(#gLatte)', 0.5], ['#F3E4CC', 0.28]],
    under: '<ellipse class="shadow" cx="110" cy="230" rx="62" ry="6"/><ellipse cx="110" cy="227" rx="60" ry="7" class="gfill"/><ellipse cx="110" cy="227" rx="60" ry="7" class="gl"/>',
    over: '<path class="shine" d="M83 56 L79 206"/><path class="gl-thin" d="M156 12 L128 120"/><circle cx="157" cy="9" r="4" class="gl-thin"/>' },
  { name: 'Forró csoki', note: 'Tejszínhabbal is', hot: true, top: 78, bot: 216,
    glass: 'M60 78 L154 78 L148 206 Q147 216 137 216 L77 216 Q67 216 66 206 Z',
    layers: [['url(#gChoc)', 1]],
    under: '<ellipse class="shadow" cx="108" cy="222" rx="54" ry="5"/>',
    over: '<path class="gl" d="M154 100 Q186 102 183 138 Q180 172 149 174"/><path class="shine" d="M73 92 L70 196"/><g class="cream"><path d="M60 80 Q62 58 86 62 Q96 44 116 54 Q140 46 152 64 Q160 70 154 80 Z" fill="#FBF6EE"/><path d="M84 62 Q100 58 112 66 M118 56 Q130 58 136 66" fill="none" stroke="#E9DCC6" stroke-width="1.6"/><circle cx="96" cy="60" r="1.6" fill="#6b3a1c"/><circle cx="112" cy="56" r="1.4" fill="#6b3a1c"/><circle cx="128" cy="60" r="1.5" fill="#6b3a1c"/><circle cx="104" cy="66" r="1.2" fill="#6b3a1c"/><circle cx="138" cy="66" r="1.2" fill="#6b3a1c"/></g>' },
  { name: 'Teák', note: 'Gyümölcs- és fekete teák', hot: true, top: 104, bot: 200,
    glass: 'M44 104 Q46 196 110 200 Q174 196 176 104 Z',
    layers: [['url(#gTea)', 1]],
    under: '<ellipse class="shadow" cx="110" cy="214" rx="80" ry="6"/><ellipse cx="110" cy="209" rx="78" ry="8" class="gfill"/><ellipse cx="110" cy="209" rx="78" ry="8" class="gl"/>',
    over: '<path class="gl" d="M176 116 Q204 118 200 146 Q196 170 168 168"/><path class="shine" d="M58 120 Q62 170 86 186"/><g class="lemon"><circle cx="128" cy="106" r="15" fill="#F6E27A" stroke="#E5C43A" stroke-width="2"/><g stroke="#E5C43A" stroke-width="1.2"><path d="M128 92 V120 M114 106 H142 M118 96 L138 116 M138 96 L118 116"/></g></g>' },
  { name: 'Üdítők', note: 'Hűsítő, jéggel', top: 30, bot: 224, bubbles: true,
    glass: 'M72 30 L148 30 L140 218 Q139 224 132 224 L88 224 Q81 224 80 218 Z',
    layers: [['url(#gLem)', 1]],
    under: '<ellipse class="shadow" cx="110" cy="229" rx="44" ry="5"/>',
    inner: '<g class="ice"><rect x="84" y="52" width="26" height="24" rx="5" fill="rgba(255,255,255,.55)" stroke="rgba(255,255,255,.9)" transform="rotate(10 97 64)"/><rect x="106" y="66" width="26" height="24" rx="5" fill="rgba(255,255,255,.45)" stroke="rgba(255,255,255,.9)" transform="rotate(-12 119 78)"/></g>',
    over: '<path d="M126 4 L104 150" stroke="#C98E16" stroke-width="6" stroke-linecap="round"/><path d="M126 4 L104 150" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="7 9" opacity=".7"/><path class="shine" d="M84 46 L90 204"/><path d="M142 28 Q160 10 168 28 Q156 34 142 28 Z" fill="#6E9A4E"/>' },
  { name: 'Sütemények', note: 'Köztük nyers vegán torták', cake: true }
];
const DEFS = `<defs>
  <linearGradient id="gEsp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C79C70"/><stop offset=".5" stop-color="#7B4A28"/><stop offset="1" stop-color="#C6A07A"/></linearGradient>
  <linearGradient id="gLatte" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9AE7C"/><stop offset=".55" stop-color="#A86C3C"/><stop offset="1" stop-color="#7A4524"/></linearGradient>
  <linearGradient id="gChoc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A3A1E"/><stop offset="1" stop-color="#3B1D0E"/></linearGradient>
  <linearGradient id="gTea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D99238"/><stop offset="1" stop-color="#9C4F17"/></linearGradient>
  <linearGradient id="gLem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7DE73"/><stop offset="1" stop-color="#E7B530"/></linearGradient>
  <linearGradient id="gDome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient>
</defs>`;
function cakeSVG() {
  return `<ellipse class="shadow" cx="110" cy="228" rx="64" ry="6"/>
  <path d="M96 224 L124 224 L118 208 L102 208 Z" fill="#D9CDBB" stroke="var(--fg)" stroke-width="1.6"/>
  <ellipse cx="110" cy="205" rx="82" ry="9" fill="#EFE8DC" stroke="var(--fg)" stroke-width="1.8"/>
  <g class="cakebody">
    <path d="M52 136 L52 196 Q110 210 168 196 L168 136 Z" fill="#E5C79A"/>
    <path d="M52 156 Q110 168 168 156 L168 164 Q110 176 52 164 Z" fill="#FFF3DF"/>
    <path d="M52 178 Q110 190 168 178 L168 186 Q110 198 52 186 Z" fill="#FFF3DF"/>
    <path d="M52 136 L52 196 Q110 210 168 196 L168 136" fill="none" stroke="var(--fg)" stroke-width="1.8"/>
    <ellipse cx="110" cy="136" rx="58" ry="10" fill="#4A2616"/>
    <path d="M52 136 Q52 150 58 150 Q62 150 62 142 Q66 156 72 156 Q78 156 78 144 Q84 150 90 150 Q96 150 98 146 Q102 160 108 160 Q114 160 116 146 Q122 152 128 152 Q134 152 136 143 Q140 158 146 158 Q152 158 154 146 Q160 150 164 148 Q168 146 168 136 Q110 152 52 136 Z" fill="#4A2616"/>
    <circle cx="94" cy="128" r="6" fill="#B8273A"/><circle cx="110" cy="124" r="6.5" fill="#C43046"/><circle cx="126" cy="128" r="6" fill="#B8273A"/>
    <path d="M108 118 Q112 112 118 114" fill="none" stroke="#6E9A4E" stroke-width="2.4" stroke-linecap="round"/>
  </g>
  <g class="dome"><path d="M30 204 Q30 76 110 70 Q190 76 190 204" fill="url(#gDome)" stroke="var(--fg)" stroke-width="1.8"/><path class="shine" d="M48 170 Q50 108 92 88"/><ellipse cx="110" cy="64" rx="10" ry="7" fill="#D9CDBB" stroke="var(--fg)" stroke-width="1.6"/></g>`;
}
function initDrinks() {
  const wrap = $('#drinks');
  DRINKS.forEach((d, i) => {
    const el = document.createElement('div'); el.className = 'drink';
    let body = '';
    if (d.cake) body = cakeSVG();
    else {
      const h = d.bot - d.top; let y = d.bot, layers = '';
      d.layers.forEach(([c, f]) => { const hh = f * h; y -= hh; layers += `<rect x="0" y="${y.toFixed(1)}" width="220" height="${(hh + 1).toFixed(1)}" fill="${c}"/>`; });
      const topCol = d.layers[d.layers.length - 1][0];
      const bub = d.bubbles ? Array.from({ length: 11 }, (_, k) => `<circle class="bub" cx="${86 + (k * 37) % 50}" cy="210" r="${1.4 + (k % 3) * 0.8}" fill="rgba(255,255,255,.8)"/>`).join('') : '';
      body = `${d.under || ''}<path d="${d.glass}" class="gfill"/><clipPath id="dc${i}"><path d="${d.glass}"/></clipPath>
        <g clip-path="url(#dc${i})"><g class="liq">${layers}<path class="wv" d="${wave(d.top - 1, 2, 0)}" fill="${topCol}"/>${bub}${d.inner || ''}</g></g>
        <path d="${d.glass}" class="gl"/>${d.over || ''}
        ${d.hot ? '<g class="steam"><path d="M92 26 q-8 -12 0 -22 q8 -10 0 -22"/><path d="M110 22 q-8 -12 0 -22 q8 -10 0 -22"/><path d="M128 26 q-8 -12 0 -22 q8 -10 0 -22"/></g>' : ''}`;
    }
    el.innerHTML = `<svg viewBox="0 -30 220 270" aria-hidden="true">${i === 0 ? DEFS : ''}${body}</svg><h3 data-t>${d.name}</h3><p data-t>${d.note}</p>`;
    wrap.appendChild(el); d.el = el; d.fill = 0;
  });
  // move shared defs to the first svg (ids are global in the document)
  const setFill = (d, p) => {
    d.fill = p;
    if (d.cake) {
      const dome = $('.dome', d.el), u = clamp((p - 0.35) / 0.65, 0, 1), e = 1 - Math.pow(1 - u, 3);
      dome.style.transform = `translate(${e * 46}px,${-e * 62}px) rotate(${e * 14}deg)`; dome.style.transformOrigin = '190px 204px'; dome.style.opacity = String(1 - e * 0.35);
      $('.cakebody', d.el).style.transform = `translateY(${(1 - Math.min(1, p * 2)) * 6}px)`;
      return;
    }
    $('.liq', d.el).style.transform = `translateY(${((1 - p) * (d.bot - d.top + 4)).toFixed(1)}px)`;
    const cream = $('.cream', d.el); if (cream) { const c = clamp((p - 0.85) / 0.15, 0, 1); cream.style.transform = `scale(${0.6 + c * 0.4})`; cream.style.transformOrigin = '107px 80px'; cream.style.opacity = c; }
    const lemon = $('.lemon', d.el); if (lemon) { const c = clamp((p - 0.88) / 0.12, 0, 1); lemon.style.opacity = c; lemon.style.transform = `translateY(${(1 - c) * -24}px)`; }
    const ice = $('.ice', d.el); if (ice) ice.style.transform = `translateY(${(1 - p) * -30}px)`;
  };
  DRINKS.forEach((d) => setFill(d, reduce ? 1 : 0));
  let vis = false, t = 0;
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(wrap);
  gsap.ticker.add((tt, dt) => {
    if (!vis) return; t += dt / 1000;
    DRINKS.forEach((d, i) => {
      if (d.cake) return;
      $('.wv', d.el).setAttribute('d', wave(d.top - 1, 1.6 + (1 - d.fill) * 2.2, t * 2.2 + i));
      if (d.hot) $$('.steam path', d.el).forEach((p, k) => { const u = (t * 0.42 + k / 3) % 1; p.style.opacity = d.fill > 0.95 ? (Math.sin(u * Math.PI) * 0.65).toFixed(2) : 0; p.style.transform = `translateY(${(-u * 16).toFixed(1)}px)`; });
      if (d.bubbles) $$('.bub', d.el).forEach((b, k) => { const u = (t * 0.55 + k * 0.137) % 1; b.setAttribute('cy', (218 - u * 170 * d.fill).toFixed(1)); b.style.opacity = d.fill > 0.3 ? (1 - u).toFixed(2) : 0; });
    });
  });
  if (reduce) return;
  if (rich) DRINKS.forEach((d, i) => { const o = { p: 0 }; gsap.to(o, { p: 1, ease: 'none', onUpdate: () => setFill(d, o.p), scrollTrigger: { trigger: wrap, start: `top ${90 - i * 3}%`, end: `center ${55 - i * 3}%`, scrub: 0.6 } }); });
  else ScrollTrigger.create({ trigger: wrap, start: 'top 75%', once: true, onEnter: () => DRINKS.forEach((d, i) => { const o = { p: 0 }; gsap.to(o, { p: 1, duration: 2.4, delay: i * 0.16, ease: 'power2.inOut', onUpdate: () => setFill(d, o.p) }); }) });
}

/* =========================================================
   Programmes: floating photo follows the pointer
   ========================================================= */
function initProg() {
  if (!rich) return;
  const fl = $('#float'), img = $('#floatImg'); let x = 0, y = 0, cx = 0, cy = 0, on = false;
  $$('#prog li').forEach((li) => {
    li.addEventListener('pointerenter', () => { if (!img.src.endsWith(li.dataset.img)) img.src = li.dataset.img; fl.classList.add('on'); on = true; gsap.to(fl, { scale: 1, duration: 0.6 }); });
    li.addEventListener('pointerleave', () => { fl.classList.remove('on'); on = false; gsap.to(fl, { scale: 0.6, duration: 0.5 }); });
  });
  addEventListener('pointermove', (e) => { x = e.clientX + 40; y = e.clientY; }, { passive: true });
  gsap.ticker.add(() => { if (!on && !fl.classList.contains('on')) return; cx += (x - cx) * 0.14; cy += (y - cy) * 0.14; gsap.set(fl, { x: cx, y: cy, xPercent: 0, yPercent: -50, rotate: (x - cx) * 0.03 }); });
}

/* =========================================================
   Visit: the wheel-cat clock and the opening hours
   ========================================================= */
const A = (h) => h / 24 * 360 - 90; // 0h at the top
const PT = (h, r) => { const a = A(h) * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; };
let dialHand = null;
function buildDial() {
  const svg = $('#dial'); if (!svg) return;
  const R = 110; let h = '';
  const P = (deg, r) => [Math.cos(deg * Math.PI / 180) * r, Math.sin(deg * Math.PI / 180) * r];
  const e1 = [P(-142, R), [-90, -164], P(-104, R)], e2 = [P(-38, R), [90, -164], P(-76, R)];
  for (let i = 0; i < 8; i++) { const [x, y] = P(i * 22.5, 92); h += `<line class="d-spk" x1="${-x}" y1="${-y}" x2="${x}" y2="${y}"/>`; }
  for (let i = 0; i < 24; i++) { const [x1, y1] = PT(i, 92), [x2, y2] = PT(i, i % 6 ? 98 : 102); h += `<line class="d-tick${i % 6 ? '' : ' maj'}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`; }
  [0, 6, 12, 18].forEach((n) => { const [x, y] = PT(n, 78); h += `<text class="d-num" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${n}</text>`; });
  const st0 = openState(); let dd = st0.wd; while (!HOURS[dd]) dd = (dd + 1) % 7;
  const [OPEN_H, CLOSE_H] = HOURS[dd];
  const [ax, ay] = PT(OPEN_H, 110), [bx, by] = PT(CLOSE_H, 110);
  h += `<path id="dOpen" class="d-open" d="M${ax.toFixed(1)} ${ay.toFixed(1)} A110 110 0 0 1 ${bx.toFixed(1)} ${by.toFixed(1)}"/>`;
  h += `<path id="dOpenTxt" d="M${PT(OPEN_H + 0.6, 110).map((v) => v.toFixed(1)).join(' ')} A110 110 0 0 1 ${PT(CLOSE_H - 0.6, 110).map((v) => v.toFixed(1)).join(' ')}" fill="none"/>`;
  h += `<circle class="d-rim" r="${R}"/>`;
  h += `<path class="d-ear" d="M${e1[0][0].toFixed(1)} ${e1[0][1].toFixed(1)} L${e1[1][0]} ${e1[1][1]} L${e1[2][0].toFixed(1)} ${e1[2][1].toFixed(1)}"/><path class="d-ear" d="M${e2[0][0].toFixed(1)} ${e2[0][1].toFixed(1)} L${e2[1][0]} ${e2[1][1]} L${e2[2][0].toFixed(1)} ${e2[2][1].toFixed(1)}"/>`;
  h += `<text class="d-openlbl" dy="3.5"><textPath id="dOpenLbl" href="#dOpenTxt" startOffset="50%" text-anchor="middle">${({ hu: 'NYITVA', en: 'OPEN', de: 'GEÖFFNET' })[getLang()]}</textPath></text>`;
  h += `<g id="dHand"><line class="d-hand" x1="0" y1="10" x2="0" y2="-84"/><g transform="translate(0 -88)"><ellipse class="d-paw" cx="0" cy="0" rx="5.2" ry="4.4"/><circle class="d-paw" cx="-5.6" cy="-5.4" r="1.9"/><circle class="d-paw" cx="-1.9" cy="-7.4" r="1.9"/><circle class="d-paw" cx="1.9" cy="-7.4" r="1.9"/><circle class="d-paw" cx="5.6" cy="-5.4" r="1.9"/></g></g>`;
  h += `<circle class="d-hub" r="13"/><path class="d-nose" d="M-6 -3.5 L6 -3.5 L0 5 Z"/>`;
  svg.innerHTML = h; dialHand = $('#dHand');
  if (!reduce) {
    const op = $('#dOpen'), len = op.getTotalLength();
    gsap.set(op, { strokeDasharray: len, strokeDashoffset: len });
    ScrollTrigger.create({ trigger: svg, start: 'top 82%', once: true, onEnter: () => {
      gsap.to(op, { strokeDashoffset: 0, duration: 1.6, ease: 'power3.inOut' });
      const st = openState(); gsap.fromTo(dialHand, { rotation: 0, svgOrigin: '0 0' }, { rotation: (st.h + st.m / 60) / 24 * 360, svgOrigin: '0 0', duration: 2.2, ease: 'expo.inOut' });
    } });
  }
}
function renderHours(st) {
  const ul = $('#hours'); if (!ul) return;
  const order = [1, 2, 3, 4, 5, 6, 0];
  const L = H[getLang()];
  ul.innerHTML = order.map((wd) => `<li class="${wd === st.wd ? 'today' : ''}"><span>${L.day(wd)}</span><span>${HOURS[wd] ? `${HOURS[wd][0]}:00–${HOURS[wd][1]}:00` : L.closedDay}</span></li>`).join('');
  const vn = $('#visitNow'); vn.className = 'visit__now' + (st.open ? ' open' : ''); vn.innerHTML = `<i></i>${st.text}`;
  const cap = $('#dialCap'); if (cap) cap.innerHTML = `${String(st.h).padStart(2, '0')}:${String(st.m).padStart(2, '0')}<small>${st.open ? L.nowOpen : L.nowClosed} · Sopron</small>`;
  if (dialHand && !gsap.isTweening(dialHand) && dialHand._done !== false) gsap.set(dialHand, { rotation: (st.h + st.m / 60) / 24 * 360, svgOrigin: '0 0' });
}

/* =========================================================
   Cursor, magnetic buttons, buttons, copy, modal
   ========================================================= */
function initCursor() {
  if (!rich) return;
  const c = $('#cursor'); let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
  gsap.ticker.add(() => { cx += (x - cx) * 0.22; cy += (y - cy) * 0.22; c.style.transform = `translate(${cx}px,${cy}px)`; });
  document.addEventListener('pointerover', (e) => c.classList.toggle('big', !!e.target.closest('a,button,.copy')));
  $$('.magnet').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.6 }); });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,.4)' }));
  });
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800); }
function initButtons() {
  const sb = $('#soundBtn'); sb.setAttribute('aria-pressed', String(sound.on));
  sb.addEventListener('click', () => { sound.set(!sound.on); sb.setAttribute('aria-pressed', String(sound.on)); if (sound.on) { sound.unlock(); sound.chirp(); } });
  $('#laserBtn').addEventListener('click', () => { sound.unlock(); laserCat?.toggleLaser(); if (document.body.classList.contains('laser-on')) toast(t(coarse ? 'Koppintson valahová, a cica utánamegy' : 'Mozgassa az egeret, a cica utánamegy')); });
  $$('.copy').forEach((c) => c.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(c.dataset.copy); toast(t('Kimásolva: ') + c.textContent); }
    catch (e) { const r = document.createRange(); r.selectNodeContents(c); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast(t('Kijelölve, másolható')); }
  }));
  const modal = (title, html) => {
    const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="modal__box" role="dialog" aria-modal="true" aria-label="${title}"><button type="button" aria-label="${t('Bezárás')}">×</button><h3>${title}</h3>${html}</div>`;
    document.body.appendChild(m); m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('button')) m.remove(); });
  };
  $('#impLink').addEventListener('click', (e) => { e.preventDefault(); modal(t('Impresszum'), t('IMP')); });
  $('#privLink').addEventListener('click', (e) => { e.preventDefault(); modal(t('Adatkezelés'), t('PRIV')); });
}


/* =========================================================
   Rail tone: each paw/label reads the colour of what is behind it
   (dark photo or chalkboard -> light ink, sand or mustard -> dark ink)
   ========================================================= */
function initRailTone() {
  const rail = $('#rail'); if (!rail) return;
  const imgLum = new Map(), cv = document.createElement('canvas'); cv.width = cv.height = 12;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lumRGB = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const lumOfImg = (img) => {
    const k = img.currentSrc || img.src; if (imgLum.has(k)) return imgLum.get(k);
    if (!img.complete || !img.naturalWidth) return 0.12;
    let L = 0.12; try { cx.drawImage(img, 0, 0, 12, 12); const d = cx.getImageData(0, 0, 12, 12).data; let a = 0; for (let i = 0; i < d.length; i += 4) a += lumRGB(d[i], d[i + 1], d[i + 2]); L = a / 144; } catch (e) { /* tainted */ }
    imgLum.set(k, L); return L;
  };
  const toneAt = (x, y) => {
    for (const el of document.elementsFromPoint(x, y)) {
      if (rail.contains(el) || el.id === 'cursor' || el.id === 'pawCv') continue;
      if (el.tagName === 'IMG') return lumOfImg(el) < 0.22;
      const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (m && (m[3] === undefined || +m[3] > 0.5)) return lumRGB(+m[0], +m[1], +m[2]) < 0.22;
    }
    return false;
  };
  let lastY = -1, acc = 0;
  const run = () => {
    if (!rail.classList.contains('on') && getComputedStyle(rail).opacity === '0') return;
    [$('.rail__count', rail), ...$$('#railList li', rail)].forEach((el) => {
      const r = (el.querySelector('.paw') || el).getBoundingClientRect(); if (!r.width) return;
      el.classList.toggle('inv', toneAt(r.right - 6, r.top + r.height / 2));
    });
  };
  gsap.ticker.add((tm, dms) => { acc += dms; if (scrollY === lastY && acc < 600) return; if (acc < 90) return; acc = 0; lastY = scrollY; run(); });
}

/* =========================================================
   Paw cursor that leaves fading paw prints behind it
   ========================================================= */
const PAW = (() => {
  const p = new Path2D('M12 13.2c3.1 0 5.6 2.6 5.6 5.1 0 1.8-1.4 2.7-3 2.7-1.1 0-1.7-.5-2.6-.5s-1.5.5-2.6.5c-1.6 0-3-.9-3-2.7 0-2.5 2.5-5.1 5.6-5.1z');
  [[5.2, 10.4, 2.1, 2.7, -18], [9.3, 6.2, 2.2, 2.9, -6], [14.7, 6.2, 2.2, 2.9, 6], [18.8, 10.4, 2.1, 2.7, 18]].forEach(([x, y, rx, ry, r]) => { p.moveTo(x + rx, y); p.ellipse(x, y, rx, ry, r * Math.PI / 180, 0, Math.PI * 2); });
  return p;
})();
function initPawTrail() {
  if (!rich) return;
  const cv = document.createElement('canvas'); cv.id = 'pawCv'; cv.className = 'pawtrail'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const g = cv.getContext('2d'); let W = 0, Hh = 0, dpr = 1;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; Hh = innerHeight; cv.width = W * dpr; cv.height = Hh * dpr; };
  size(); addEventListener('resize', size);
  const prints = []; let lx = null, ly = null, dist = 0, side = 1, dirty = false;
  const STEP = 30, LIFE = 950;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || document.body.classList.contains('laser-on')) { lx = null; return; }
    const x = e.clientX, y = e.clientY;
    if (lx === null) { lx = x; ly = y; return; }
    const dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy); if (d < 0.5) return;
    dist += d; lx = x; ly = y;
    if (dist >= STEP) { dist = 0; side = -side; const a = Math.atan2(dy, dx);
      prints.push({ x: x - Math.cos(a) * 16 + Math.cos(a + Math.PI / 2) * side * 7, y: y - Math.sin(a) * 16 + Math.sin(a + Math.PI / 2) * side * 7, a: a + Math.PI / 2, t: performance.now() });
      if (prints.length > 40) prints.shift(); }
  }, { passive: true });
  const col = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#C98E16';
  gsap.ticker.add(() => {
    if (!prints.length && !dirty) return;
    const now = performance.now();
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, Hh); dirty = false;
    for (let i = prints.length - 1; i >= 0; i--) {
      const P = prints[i], k = (now - P.t) / LIFE; if (k >= 1) { prints.splice(i, 1); continue; }
      const e = 1 - k, sc = 0.62 * (0.45 + 0.55 * e * e);
      g.save(); g.translate(P.x, P.y); g.rotate(P.a); g.scale(sc, sc); g.translate(-12, -14);
      g.globalAlpha = 0.7 * e * e; g.fillStyle = col; g.fill(PAW); g.restore(); dirty = true;
    }
  });
}

/* =========================================================
   Gate to the mill's own site: a little line of paw prints walks to the door
   ========================================================= */
function initGate() {
  const svg = $('#gateTrail'); if (!svg) return;
  let h = '';
  for (let i = 0; i < 9; i++) { const x = 572 - i * 64, y = i % 2 ? 36 : 18;
    h += `<g transform="rotate(-90 ${x} ${y})"><use href="#i-paw" x="${x - 9}" y="${y - 9}" width="18" height="18" style="--i:${i}"/></g>`; }
  svg.innerHTML = h;
  if (reduce) { svg.classList.add('still'); return; }
  ScrollTrigger.create({ trigger: svg, start: 'top 90%', end: 'bottom 5%', onToggle: (self) => svg.classList.toggle('on', self.isActive) });
}

/* =========================================================
   Boot (scroll triggers are created in page order)
   ========================================================= */
applyLang(); initLangSwitch();
initLogos();
const wx = initWeather();
initScroll(); initButtons(); initCursor();
initHero(logos.find((L) => L.svg.id === 'heroLogo'));
initWheel(); initWall(); initDrinks(); initProg(); buildDial();
applyTime(); setInterval(applyTime, 30000);
initReveals(); initRail(); applyLang(); initRailTone(); initPawTrail(); initGate();
onLang(() => { applyTime(); const lb = $('#dOpenLbl'); if (lb) lb.textContent = ({ hu: 'NYITVA', en: 'OPEN', de: 'GEÖFFNET' })[getLang()]; ScrollTrigger.refresh(); });
initLaserCat().then((c) => { laserCat = c; laserCat?.setClosed(isClosed); if (window.__introDone) laserCat?.show(); });
initLedgeCat();
initIntro(() => { window.__introDone = true; laserCat?.show(); ScrollTrigger.refresh(); });
loadWeather().then(() => { applyTime(); wx.kick(); });
const refresh = () => ScrollTrigger.refresh();
document.fonts?.ready.then(refresh);
if (document.readyState === 'complete') setTimeout(refresh, 50); else addEventListener('load', refresh);
