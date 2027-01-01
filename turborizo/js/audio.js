// Sonido sintetizado: motor, efectos y una música sencilla
let ac, master, mus, motor, activo = true;
export const son = {
  get activo() { return activo; },
  poner(v) { activo = v; if (master) master.gain.value = v ? .5 : 0; },
  abrir() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => { }); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = activo ? .5 : 0;
      const c = ac.createDynamicsCompressor(); master.connect(c); c.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .32; mus.connect(master);
      const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; son.ruido = b;
      prox = ac.currentTime + .1; setInterval(musica, 90);
    } catch (e) { ac = null; }
  },
  nota(f, t = .15, tipo = 'square', v = .2, f2 = 0, cu = 0, dest) {
    if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t0 = cu || ac.currentTime; o.type = tipo; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + t);
    g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + t); o.connect(g); g.connect(dest || master); o.start(t0); o.stop(t0 + t + .02);
  },
  aire(t = .3, v = .3, f = 900, f2 = 0, cu = 0, dest) {
    if (!ac) return; const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(), t0 = cu || ac.currentTime; s.buffer = son.ruido; q.type = 'bandpass'; q.frequency.setValueAtTime(f, t0); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t0 + t); q.Q.value = .8;
    g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + t); s.connect(q); q.connect(g); g.connect(dest || master); s.start(t0, Math.random() * .5); s.stop(t0 + t + .02);
  },
  toc() { son.nota(520, .07, 'triangle', .25, 760); }, tuerca(n = 0) { son.nota(880 + n * 60, .09, 'square', .09, 1320 + n * 60); },
  turbo() { son.aire(.7, .5, 400, 3200); son.nota(110, .5, 'sawtooth', .14, 420); }, golpe() { son.aire(.22, .6, 300, 90); son.nota(120, .2, 'square', .2, 45); },
  cuenta(f) { son.nota(f ? 880 : 440, f ? .6 : .2, 'square', .22); }, volante() { [523, 659, 784, 1047, 1319].forEach((f, i) => son.nota(f, .3, 'triangle', .3, 0, ac && ac.currentTime + i * .08)); },
  malo() { son.nota(300, .5, 'sawtooth', .2, 70); }, caja() { [660, 880, 1100].forEach((f, i) => son.nota(f, .1, 'square', .12, 0, ac && ac.currentTime + i * .05)); },
  motor(v) { // v<0 = parar
    if (!ac) return; if (v < 0) { if (motor) { motor.g.gain.setTargetAtTime(0, ac.currentTime, .1); } return; }
    if (!motor) { const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), q = ac.createBiquadFilter(); o.type = 'sawtooth'; o2.type = 'square'; q.type = 'lowpass'; q.frequency.value = 700; g.gain.value = 0; o.connect(q); o2.connect(q); q.connect(g); g.connect(master); o.start(); o2.start(); motor = { o, o2, g, q }; }
    const r = (v % 17) / 17, f = 48 + v * 1.25 + r * 38, t = ac.currentTime; motor.o.frequency.setTargetAtTime(f, t, .05); motor.o2.frequency.setTargetAtTime(f / 2, t, .05); motor.q.frequency.setTargetAtTime(350 + v * 16, t, .1); motor.g.gain.setTargetAtTime(.07, t, .1);
  },
  modo: 'menu'
};
let prox = 0, paso = 0;
const BAJO = { menu: [40, 40, 43, 45, 40, 40, 47, 45], carrera: [40, 40, 40, 43, 45, 45, 43, 38], jefe: [37, 37, 38, 37, 40, 40, 38, 36] }, MEL = { menu: [64, 0, 67, 71, 0, 69, 67, 0, 64, 0, 62, 64, 0, 0, 59, 0], carrera: [76, 76, 0, 74, 76, 0, 79, 0, 74, 74, 0, 71, 69, 71, 74, 0], jefe: [73, 0, 74, 73, 0, 70, 0, 69, 73, 0, 76, 74, 0, 73, 0, 0] };
const hz = n => 440 * 2 ** ((n - 69) / 12);
function musica() {
  if (!ac || !activo || ac.state !== 'running') { if (ac) prox = ac.currentTime + .1; return; } if (prox < ac.currentTime) prox = ac.currentTime + .05;
  const dur = 60 / (son.modo === 'menu' ? 116 : son.modo === 'jefe' ? 156 : 148) / 4;
  while (prox < ac.currentTime + .25) {
    const k = paso % 16, comp = (paso >> 4) % 8, b = BAJO[son.modo][comp];
    if (k % 2 === 0) son.nota(hz(b + (k % 8 === 6 ? 12 : 0)), dur * 1.7, 'sawtooth', .2, 0, prox, mus);
    if (k % 8 === 0) son.nota(150, .14, 'sine', .8, 42, prox, mus); if (k % 8 === 4) son.aire(.13, .42, 1800, 900, prox, mus); if (k % 4 === 2) son.aire(.04, .16, 7500, 0, prox, mus);
    const m = MEL[son.modo][(k + (comp % 2) * 5) % 16]; if (m && comp % 4 !== 3) son.nota(hz(m + (comp > 3 ? 12 : 0) - 12), dur * 1.5, 'square', .085, 0, prox, mus);
    prox += dur; paso++;
  }
}
addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
