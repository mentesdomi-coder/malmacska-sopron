// Small synthesized sounds: door bell, purr, chirp. No audio files.
let ctx = null, master = null, enabled = true;
try { enabled = localStorage.getItem('mm-sound') !== '0'; } catch (e) {}

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export const sound = {
  get on() { return enabled; },
  set(v) { enabled = v; try { localStorage.setItem('mm-sound', v ? '1' : '0'); } catch (e) {} if (!v) purrStop(); },
  unlock() { if (enabled) ac(); },
  bell() {
    if (!enabled || !ac()) return;
    const t = ctx.currentTime;
    // two strikes, like a shop door bell swinging
    [0, 0.19, 0.42].forEach((dt, k) => {
      const base = 1318 * (k === 1 ? 0.995 : 1);
      const amp = [0.5, 0.32, 0.18][k];
      [[1, 1], [2.76, 0.42], [5.40, 0.22], [8.93, 0.1], [0.5, 0.18]].forEach(([r, a]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = base * r;
        g.gain.setValueAtTime(0, t + dt);
        g.gain.linearRampToValueAtTime(amp * a, t + dt + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dt + (r < 1 ? 1.6 : 2.4 / r + 0.3));
        o.connect(g); g.connect(master); o.start(t + dt); o.stop(t + dt + 2.6);
      });
    });
  },
  chirp() {
    if (!enabled || !ac()) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'triangle'; f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 1.4;
    o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(980, t + 0.09); o.frequency.exponentialRampToValueAtTime(700, t + 0.2);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3);
  },
  purr(level) { if (!enabled) return; purrSet(level); },
  purrStop
};

let purrNodes = null;
function purrSet(level) {
  if (!ac()) return;
  if (!purrNodes) {
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { last = last * 0.96 + (Math.random() * 2 - 1) * 0.04; d[i] = last * 6; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
    const am = ctx.createGain(); am.gain.value = 0;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 24; const lfoG = ctx.createGain(); lfoG.gain.value = 0.5;
    const bias = ctx.createConstantSource ? ctx.createConstantSource() : null;
    lfo.connect(lfoG); lfoG.connect(am.gain);
    if (bias) { bias.offset.value = 0.5; bias.connect(am.gain); bias.start(); }
    const out = ctx.createGain(); out.gain.value = 0;
    src.connect(lp); lp.connect(am); am.connect(out); out.connect(master);
    src.start(); lfo.start();
    purrNodes = { out, lfo };
  }
  const t = ctx.currentTime;
  purrNodes.out.gain.cancelScheduledValues(t);
  purrNodes.out.gain.setTargetAtTime(Math.min(1, level) * 0.9, t, 0.25);
  purrNodes.lfo.frequency.setTargetAtTime(22 + level * 5, t, 0.4);
}
function purrStop() {
  if (!purrNodes || !ctx) return;
  purrNodes.out.gain.setTargetAtTime(0, ctx.currentTime, 0.35);
}
