// Silhouette black cat (rotoscoped from real footage): walks along the bottom of the page as you
// scroll, sits and looks at you, falls asleep, and chases the laser dot.
import { sound } from './audio.js?v=8';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;

export async function initLaserCat() {
  const cv = document.getElementById('catCv'); if (!cv) return null;
  const ctx = cv.getContext('2d');
  const coarse = matchMedia('(pointer:coarse)').matches;
  const meta = await fetch('js/cica-sprite.json?v=13').then((r) => r.json());
  const sheet = new Image(); sheet.src = 'img/cica-sprite.webp?v=13';
  await new Promise((r) => { sheet.onload = r; sheet.onerror = r; });

  const BAND = 520; let W = innerWidth, H = BAND, dpr = 1;
  const K = coarse ? 0.62 : 0.86;
  const DS = { walk: 0.5 * K, jump: 0.5 * K, sit: 0.56 * K, sleep: 0.66 * K };
  const st = { x: 60, dir: 1, mode: 'sit', t: 0, idle: 0, ph: 0, look: 0, air: 0, vy: 0, vx: 0, timer: 0, hidden: true, pause: 3, stops: 0, target: 0, pace: 1 };
  const WALK = 112; // px/s at full size, matches the stride of the footage
  const laser = { on: false, x: 0, y: 0, el: document.getElementById('laser'), off: 0 };
  const ptr = { x: -1, y: -1, t: 0 };
  let closed = false, running = false, last = performance.now(), prev = null, fade = 0;

  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; cv.width = W * dpr; cv.height = H * dpr; }
  size(); addEventListener('resize', () => { if (Math.abs(innerWidth - W) > 2) size(); });
  const floor = () => H - (coarse ? 8 : 12);
  const toLocal = (vy) => vy - (innerHeight - H);
  const pickTarget = () => { const m = coarse ? 50 : 80, minD = Math.min(220, (W - 2 * m) * 0.35); let x; do { x = m + Math.random() * (W - 2 * m); } while (Math.abs(x - st.x) < minD); return x; };

  function setDot(x, y) { laser.x = x; laser.y = y; laser.el.style.transform = `translate(${x}px,${y}px)`; }
  addEventListener('pointermove', (e) => {
    ptr.x = e.clientX; ptr.y = toLocal(e.clientY); ptr.t = performance.now(); st.idle = 0;
    if (laser.on && e.pointerType === 'mouse') setDot(e.clientX, e.clientY);
    kick();
  }, { passive: true });
  addEventListener('pointerdown', (e) => {
    st.idle = 0;
    if (laser.on && e.pointerType !== 'mouse' && !e.target.closest('button,a')) setDot(e.clientX, e.clientY);
    kick();
  }, { passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && laser.on) setLaser(false); });

  function go(mode) { if (st.mode === mode) return; prev = null; fade = 0; st.mode = mode; st.timer = 0; }
  function setLaser(v) {
    laser.on = v; document.body.classList.toggle('laser-on', v);
    document.getElementById('laserBtn')?.setAttribute('aria-pressed', String(v));
    if (v) { setDot(ptr.x > 0 ? ptr.x : innerWidth * 0.5, ptr.x > 0 ? ptr.y + innerHeight - H : innerHeight * 0.6); if (st.mode === 'sleep') go('sit'); }
    else { if (st.mode !== 'air' && st.mode !== 'land') go('sit'); st.pause = 2.5; }
    st.idle = 0; kick();
  }

  const F = meta, NW = F.walk.length, NS = F.sit.length, NJ = F.jump.length;
  const J_CROUCH0 = 6, J_CROUCH1 = 23, J_LAND0 = 27, J_LAND1 = NJ - 1;
  function curFrame() {
    switch (st.mode) {
      case 'walk': return ['walk', Math.floor(st.ph * NW) % NW];
      case 'crouch': return ['jump', J_CROUCH0 + Math.floor(Math.min(st.timer * 20, J_CROUCH1 - J_CROUCH0))];
      case 'air': return ['jump', st.vy < -600 ? [24, 25, 26][Math.min(2, Math.floor(st.timer * 25))] : 26];
      case 'land': return ['jump', Math.min(J_LAND1, J_LAND0 + Math.floor(st.timer * 22))];
      case 'sleep': return ['sleep', 0];
      default: return ['sit', clamp(Math.round(st.look * (NS - 1)), 0, NS - 1)];
    }
  }
  function drawFrame([seq, i], x, dir, lift, alpha) {
    const f = F[seq][i]; if (!f) return;
    const [fx, fy, w, h, ox, oy] = f, s = DS[seq], gy = floor() + oy * s - lift;
    ctx.save(); ctx.globalAlpha = alpha;
    if (dir > 0) ctx.drawImage(sheet, fx, fy, w, h, x + ox * s, gy - h * s, w * s, h * s);
    else { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(sheet, fx, fy, w, h, ox * s, gy - h * s, w * s, h * s); }
    ctx.restore();
  }
  function walkTo(tx, dt, maxSp, minSp = 70) {
    const dx = tx - st.x; st.dir = dx > 0 ? 1 : -1;
    const sp = clamp(Math.abs(dx) * 2.6, minSp, maxSp) * K;
    st.vx = lerp(st.vx, st.dir * sp, 1 - Math.exp(-dt * 6));
    const step = st.vx * dt; st.x += Math.abs(step) > Math.abs(dx) ? dx : step;
    st.ph = (st.ph + Math.abs(step) / (230 * K)) % 1;
  }
  function lookAt(tx, dt) {
    const dx = (tx - st.x) * st.dir;
    if (dx < -90 && !laser.on) { st.dir *= -1; return; }
    st.look = lerp(st.look, dx > 60 ? clamp((dx - 60) / 260, 0, 1) : 0, 1 - Math.exp(-dt * 5));
  }
  function leap(tx, ty) {
    const g = 2400, h = clamp(floor() - ty - 120 * K, 60, BAND - 160);
    st.vy = -Math.sqrt(2 * g * h); const tA = -st.vy / g;
    st.vx = clamp((tx - (st.x + st.dir * 40 * K)) / tA, -520, 520); st.air = 0.01; go('air');
  }
  function update(dt) {
    st.t += dt; st.timer += dt; st.idle += dt; laser.off = Math.max(0, laser.off - dt);
    const f = floor();
    if (st.mode === 'air') {
      st.vy += 2400 * dt; st.air -= st.vy * dt; st.x += st.vx * dt;
      if (laser.on && laser.off <= 0) {
        const hx = st.x + st.dir * 50 * K, hy = f - st.air - 150 * K;
        if (Math.hypot(hx - laser.x, hy - toLocal(laser.y)) < 48 * K) { laser.off = 0.7; laser.el.style.opacity = '0'; setTimeout(() => laser.el.style.opacity = '', 650); sound.chirp(); }
      }
      if (st.air <= 0) { st.air = 0; st.vx = 0; go('land'); }
    } else if (st.mode === 'land') {
      if (st.timer > (J_LAND1 - J_LAND0) / 22 + 0.05) { go('sit'); st.pause = 1.5 + Math.random() * 2; }
    } else if (laser.on) {
      const tx = laser.x, ty = toLocal(laser.y), dx = tx - st.x;
      if (st.mode === 'crouch') { st.dir = dx >= 0 ? 1 : -1; if (Math.abs(dx) > 90) go('walk'); else if (st.timer > 0.55) leap(tx, ty); }
      else if (Math.abs(dx) > 50) { if (st.mode !== 'walk') go('walk'); walkTo(tx, dt, 360); }
      else { const h = f - ty; if (h > 40 && h < BAND - 60 && laser.off <= 0) go('crouch'); else { if (st.mode !== 'sit') go('sit'); lookAt(tx, dt); } }
    } else {
      // on its own: walk somewhere, sit a while, look at the visitor, sometimes nap
      if (st.mode === 'crouch') { go('sit'); st.pause = 1.5; }
      if (st.mode === 'walk') {
        walkTo(st.target, dt, WALK * st.pace, WALK * st.pace);
        if (Math.abs(st.target - st.x) < 1.5) { st.vx = 0; go('sit'); st.pause = 1.6 + Math.random() * 3.4; st.stops++; }
      } else if (st.mode === 'sleep') {
        st.pause -= dt;
        const poked = ptr.x >= 0 && performance.now() - ptr.t < 200 && Math.hypot(ptr.x - st.x, ptr.y - f) < 160;
        if (st.pause <= 0 || poked) { go('sit'); st.pause = 1.2 + Math.random() * 1.5; }
      } else if (st.mode === 'sit') {
        st.pause -= dt;
        if (ptr.x >= 0 && performance.now() - ptr.t < 4000) lookAt(ptr.x, dt); else st.look = lerp(st.look, 0, 1 - Math.exp(-dt * 2));
        if (st.pause <= 0) {
          if (st.stops >= 5 && Math.random() < 0.3) { go('sleep'); st.pause = 5 + Math.random() * 4; st.stops = 0; }
          else { st.target = pickTarget(); st.pace = 1; go('walk'); }
        }
      }
    }
    st.x = clamp(st.x, 40, W - 40);
    fade = Math.max(0, fade - dt * 9);
  }
  let dirty = null;
  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (dirty) ctx.clearRect(dirty[0], dirty[1], dirty[2], dirty[3]); else ctx.clearRect(0, 0, W, H);
    dirty = st.mode === 'air' || st.mode === 'land' ? null : [st.x - 260 * K, 0, 520 * K, H];
    if (st.hidden) return;
    const eve = document.documentElement.classList.contains('este');
    if (eve) { ctx.shadowColor = 'rgba(241,230,212,.55)'; ctx.shadowBlur = 7; } else { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; }
    const f = floor(), sw = (st.mode === 'sleep' ? 70 : 62) * K * Math.max(0.35, 1 - st.air / 400);
    const g = ctx.createRadialGradient(st.x, f + 2, 0, st.x, f + 2, sw);
    g.addColorStop(0, document.documentElement.classList.contains('este') ? 'rgba(0,0,0,.45)' : 'rgba(40,26,14,.24)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    const sb = ctx.shadowBlur; ctx.shadowBlur = 0; ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(st.x, f + 2, sw, 7 * K, 0, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = sb;
    if (prev && fade > 0) drawFrame(prev.frame, prev.x, prev.dir, prev.y, fade);
    drawFrame(curFrame(), st.x, st.dir, st.air + (st.mode === 'sleep' ? Math.sin(st.t * 1.6) * 0.8 : 0), prev && fade > 0 ? 1 - fade * 0.5 : 1);
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt); render();
    if (document.hidden) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function kick() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  return { show() { st.x = W * (coarse ? 0.75 : 0.82); st.dir = -1; st.mode = 'sit'; st.pause = 1.2; st.hidden = false; kick(); }, hide() { st.hidden = true; kick(); }, toggleLaser() { setLaser(!laser.on); }, setClosed(v) { closed = v; kick(); } };
}

// Black cat sitting on the footer edge: the tail hangs and swings, the eyes follow the pointer.
export async function initLedgeCat() {
  const cv = document.getElementById('ledgeCv'); if (!cv) return;
  const ctx = cv.getContext('2d');
  const meta = await fetch('js/parkany-cica.json').then((r) => r.json());
  const img = new Image(); img.src = 'img/parkany-cica.webp';
  await new Promise((r) => { img.onload = r; img.onerror = r; });
  let W, H, dpr, vis = false, running = false, last = 0, t = 0, ang = 0, vel = 0, mx = -1, my = -1, pmx = -1, lx = 0, ly = 0, blinkAt = 2.5, blink = 0;
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }
  size(); addEventListener('resize', size);
  addEventListener('pointermove', (e) => {
    if (!vis) return; const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
    if (pmx >= 0 && Math.abs(mx - W * 0.85) < 160 && my > H * 0.55) vel += (mx - pmx) * 0.0016; pmx = mx; kick();
  }, { passive: true });
  function draw(dt) {
    t += dt;
    const s = W / meta.w, L = meta.ledge + 10;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.drawImage(img, 0, 0, meta.w, L, 0, 0, W, L * s);
    // tail: pendulum spring + idle sway, drawn in thin bent strips
    vel += (-ang * 9 + Math.sin(t * 1.1) * 0.35 + Math.sin(t * 0.37) * 0.2) * dt; vel *= Math.pow(0.35, dt); ang += vel * dt * 6;
    ang = clamp(ang, -0.5, 0.5);
    const len = meta.h - L;
    for (let y = 0; y < len; y += 2) {
      const u = y / len, off = Math.sin(ang) * len * u * u * 0.9 * s;
      ctx.drawImage(img, 0, L + y, meta.w, 2.4, off, (L + y) * s, W, 2.4 * s);
    }
    // eyes
    if (mx >= 0) { const ex = meta.eyes[0][0] * s, ey = meta.eyes[0][1] * s, dx = mx - ex, dy = my - ey, d = Math.hypot(dx, dy) || 1; lx = lerp(lx, dx / d * Math.min(1, d / 200), 0.12); ly = lerp(ly, dy / d * Math.min(1, d / 200), 0.12); }
    blinkAt -= dt; if (blinkAt <= 0) { blink = 1; blinkAt = 3 + Math.random() * 4; } blink = Math.max(0, blink - dt * 7);
    const open = 1 - Math.sin(blink * Math.PI) * 0.95;
    meta.eyes.forEach(([x, y]) => {
      const cx = x * s, cy = y * s, rx = 5.4 * s, ry = 4.4 * s * open;
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = '#E7CF5A'; ctx.fill(); ctx.clip();
      ctx.fillStyle = '#1b130d'; ctx.beginPath(); ctx.ellipse(cx + lx * rx * 0.45, cy + ly * ry * 0.3, 1.5 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(cx - rx * 0.35, cy - ry * 0.35, 0.9 * s, 0, 7); ctx.fill();
      ctx.restore();
    });
  }
  function frame(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; draw(dt); if (vis && !document.hidden) requestAnimationFrame(frame); else running = false; }
  function kick() { if (running || !vis) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) kick(); }).observe(cv);
}
