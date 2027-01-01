import { THREE, Bolsa, esf, caja, cil, cono, toro, caps, cubo } from './kit.js';
import { PIELES } from './data.js';
const PI = Math.PI;
const osc = (c, t) => '#' + new THREE.Color(c).lerp(new THREE.Color(t > 0 ? '#000' : '#fff'), Math.abs(t)).getHexString();
const casquete = {}; const cap$ = a => casquete[a] ||= Object.assign(new THREE.SphereGeometry(1, 24, 14, 0, PI * 2, 0, a), { fijo: 1 });

function pelo(b, p) {
  const c = p.cpelo, c2 = osc(c, -.045), H = (s = 1, a = 1.75, r = -.42, y = .03) => b.add(cap$(a), 'mate', c, { p: [0, y, -.02], r: [r, 0, 0], s: [.325 * s, .335 * s, .33 * s] });
  const e = (x, y, z, r, k = c, sy = r, sz = r) => b.add(esf(14, 10), 'mate', k, { p: [x, y, z], s: [r, sy, sz] });
  const pincho = (x, y, z, rx, rz, l = .26, r = .09, k = c) => b.add(cono(8), 'mate', k, { p: [x, y, z], r: [rx, 0, rz], s: [r, l, r] });
  const tapado = p.comp === 'casco' || p.comp === 'gorra';
  if (p.pelo === 'rapado') { H(.975, 1.5); return; }
  if (p.pelo === 'cresta') { b.add(cap$(1.6), 'mate', osc(c, .6), { p: [0, .03, -.02], r: [-.42, 0, 0], s: [.316, .327, .322] }); } else
  H();
  if (p.pelo === 'afro') { if (tapado) { for (const s of [1, -1]) for (let i = 0; i < 3; i++) e(s * .31, -.02 - i * .05, -.06 - i * .07, .12); } else for (let i = 0; i < 34; i++) { const a = i * 2.4, y = 1 - i / 34 * 1.25, r = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.cos(a) * r; if (z > .55 && y < .55) continue; e(Math.sin(a) * r * .38, .1 + y * .36, z * .36 - .05, .15, i % 3 ? c : c2); } return; }
  if (p.pelo === 'rizos') for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1 - i / 26 * 1.1, r = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.cos(a) * r; if (z > .5 && y < .5) continue; if (tapado && y > .2) continue; e(Math.sin(a) * r * .33, .06 + y * .31, z * .32 - .03, .085, i % 2 ? c : c2); }
  if (p.pelo === 'largo') { b.add(cubo(.45), 'mate', c, { p: [0, -.2, -.17], s: [.62, .78, .3] }); b.par(caps(.07, .36), 'mate', c, { p: [.285, -.14, .06], r: [.08, 0, .06] }); }
  if (p.pelo === 'coleta') { e(0, .2, -.33, .1, c2); for (let i = 0; i < 6; i++) e(0, .2 - i * .1, -.43 - Math.sin(i * .5) * .1, .125 - i * .014, i % 2 ? c : c2); }
  if (p.pelo === 'monos') { for (const s of [1, -1]) { e(s * .25, .31, -.07, .145); b.add(toro(.2), 'mate', c2, { p: [s * .22, .25, -.06], r: [PI / 2 - .2, s * .6, 0], s: .09 }); } }
  if (tapado) return;
  if (p.pelo === 'corto') { for (let i = 0; i < 5; i++) b.add(esf(12, 8), 'mate', i % 2 ? c : c2, { p: [-.18 + i * .09, .25 + Math.sin(i) * .01, .18], r: [.5, 0, -.5], s: [.1, .07, .13] }); }
  if (p.pelo === 'largo' || p.pelo === 'coleta' || p.pelo === 'monos') { b.par(esf(14, 10), 'mate', c, { p: [.13, .235, .16], r: [.6, 0, -.55], s: [.17, .06, .14] }); }
  if (p.pelo === 'punta') for (const [x, y, z, rx, rz, l] of [[0, .37, .12, .7, 0, .34], [.14, .34, .1, .6, -.4, .32], [-.14, .34, .1, .6, .4, .32], [0, .41, -.05, -.1, 0, .32], [.18, .34, -.08, -.1, -.6, .32], [-.18, .34, -.08, -.1, .6, .32], [0, .32, -.24, -.9, 0, .32], [.17, .22, -.24, -1, -.6, .3], [-.17, .22, -.24, -1, .6, .3]]) pincho(x, y, z, rx, rz, l, .115, l > .32 ? c2 : c);
  if (p.pelo === 'cresta') for (let i = 0; i < 7; i++) { const a = -.75 + i * .42; b.add(cono(6), 'mate', i % 2 ? c : c2, { p: [0, Math.cos(a) * .42, -Math.sin(a) * .42], r: [-a, 0, 0], s: [.085, .42, .15] }); }
}

// Cabeza sola (también va dentro del coche). Origen en el centro de la cabeza; mira a +z
export function cabeza(p) {
  const G = new THREE.Group(), b = new Bolsa(), v = p.villano, pk = v ? '#b9c49a' : PIELES[p.piel] || p.piel, os = osc(pk, .22);
  b.add(esf(28, 20), 'piel', pk, { s: [.3, v ? .34 : .315, .29] }); b.add(esf(20, 14), 'piel', pk, { p: [0, v ? -.2 : -.12, .035], s: [v ? .17 : .225, v ? .2 : .2, .18] });
  b.par(esf(14, 10), 'piel', pk, { p: [.3, -.03, 0], s: [.045, .08, .06] });
  b.add(esf(12, 10), 'piel', osc(pk, .07), { p: [0, -.06, .3], s: v ? [.05, .05, .15] : [.038, .034, .04] });
  if (!v) b.par(esf(12, 8), 'piel', '#' + new THREE.Color(pk).lerp(new THREE.Color('#ff6a5a'), .28).getHexString(), { p: [.17, -.105, .215], r: [0, .6, 0], s: [.045, .03, .02] });
  // boca
  if (v) { b.add(toro(.16, PI, 16), 'mate', '#3a1020', { p: [0, -.2, .245], r: [.15, 0, PI], s: [.1, .07, .1] }); b.add(caja(), 'brillo', '#f4ecc8', { p: [0, -.215, .24], s: [.15, .035, .03] }); }
  else { b.add(toro(.13, PI, 16), 'mate', osc(pk, .62), { p: [.01, -.155, .248], r: [.12, 0, PI + .08], s: [.075, .055, .06] }); }
  pelo(b, p);
  if (v) {   // bigote, ojo-engranaje y chistera abollada
    for (const s of [1, -1]) { b.add(toro(.17, PI * .95, 18), 'mate', p.cpelo, { p: [s * .15, -.12, .3], r: [0, s * .25, s > 0 ? PI * 1.05 : PI], s: [.14, .1, .12] }); b.add(cono(10), 'mate', p.cpelo, { p: [s * .305, -.06, .25], r: [0, 0, s * -.15], s: [.022, .14, .022] }); }
    b.add(cil(1, 1, 24), 'mate', '#2b1740', { p: [0, .25, -.02], r: [-.1, 0, 0], s: [.46, .035, .46] }); b.add(cil(1.15, .9, 24), 'mate', '#2b1740', { p: [.02, .52, -.05], r: [-.1, 0, -.06], s: [.28, .52, .28] }); b.add(cil(1, 1, 24), 'cromo', p.c2, { p: [0, .32, -.03], r: [-.1, 0, 0], s: [.275, .09, .275] });
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; b.add(caja(), 'cromo', p.c2, { p: [.16 + Math.cos(a) * .075, .36 + Math.sin(a) * .075, .24], r: [0, 0, a], s: [.04, .03, .03] }); } b.add(toro(.35), 'cromo', p.c2, { p: [.16, .36, .24], s: .055 });
  }
  const k = p.comp, c1 = p.c1, c2 = p.c2;
  if (k === 'gafas') { b.add(toro(.07), 'mate', '#22242b', { p: [0, .16, -.01], r: [PI / 2 - .22, 0, 0], s: [.335, .33, .33] }); b.par(cil(1, 1, 18), 'cromo', '#dfe3ea', { p: [.115, .215, .285], r: [PI / 2 - .42, 0, -.22], s: [.1, .07, .085] }); b.par(esf(14, 10), 'brillo', c2 === '#ffffff' ? '#ffb020' : c2, { p: [.118, .229, .318], r: [-.42, .2, 0], s: [.08, .066, .02] }); }
  if (k === 'gorra') { b.add(cap$(1.6), 'mate', c1, { p: [0, .06, -.02], r: [-.12, 0, 0], s: [.355, .34, .36] }); b.add(cil(1, 1, 24), 'mate', c2, { p: [0, .11, .27], r: [.16, 0, 0], s: [.25, .03, .25] }); b.add(esf(8, 6), 'mate', c2, { p: [0, .4, -.05], s: .035 }); }
  if (k === 'cascos') { b.add(toro(.07, PI, 20), 'brillo', c1, { p: [0, .0, -.02], s: [.37, .39, .5] }); b.par(cil(1, 1, 18), 'brillo', c2, { p: [.35, -.02, -.02], r: [0, 0, PI / 2], s: [.12, .09, .12] }); b.par(cil(1, 1, 18), 'mate', '#22242b', { p: [.31, -.02, -.02], r: [0, 0, PI / 2], s: [.13, .05, .13] }); }
  if (k === 'panuelo') { b.add(toro(.16), 'mate', c1, { p: [0, .14, -.01], r: [PI / 2 - .2, 0, 0], s: [.315, .31, .22] }); b.add(caps(.035, .2), 'mate', c1, { p: [.07, .03, -.36], r: [.5, 0, .5] }); b.add(caps(.035, .2), 'mate', c1, { p: [-.05, .0, -.36], r: [.4, 0, -.3] }); }
  if (k === 'casco') { b.add(cap$(1.95), 'brillo', c1, { p: [0, .03, -.03], r: [-.5, 0, 0], s: [.375, .385, .385] }); b.add(toro(.05, PI * 1.1, 24), 'brillo', c2, { p: [0, .02, 0], r: [0, 0, -.16], s: [.375, .4, .9] }); b.add(cubo(.4), 'brillo', c2, { p: [0, .4, -.05], r: [-.1, 0, 0], s: [.1, .06, .55] }); b.par(cil(1, 1, 14), 'cromo', c2, { p: [.37, .02, 0], r: [0, 0, PI / 2], s: [.06, .04, .06] }); }
  G.add(b.malla());
  // ojos aparte para que parpadeen
  const o = new Bolsa(), iris = v ? '#9bff4a' : p.cojos || '#3a2a1c', x = .112, tam = v ? .8 : 1;
  o.par(esf(18, 14), 'brillo', v ? '#fff3b0' : '#ffffff', { p: [x, 0, .232], r: [0, .3, 0], s: [.08 * tam, .098 * tam, .05] });
  o.par(esf(14, 10), 'mate', iris, { p: [x - .004, 0, .272], r: [0, .2, 0], s: [.045, .054, .016] });
  o.par(esf(10, 8), 'mate', '#0b0b0e', { p: [x - .005, 0, .284], s: [.024, .03, .01] });
  for (const s of [1, -1]) o.add(esf(8, 6), 'luz', '#ffffff', { p: [s * x + .016, .022, .291], s: [.013, .013, .006] });
  const og = o.malla(); og.position.y = .03; G.add(og); G.ojos = og;
  const ce = new Bolsa(), cc = p.pelo === 'rapado' && !v ? '#2a1c14' : p.cpelo === '#f2f2f2' ? '#b9bcc4' : osc(p.cpelo, .2);
  ce.par(caps(.018, .085), 'mate', cc, { p: [x + .005, v ? .125 : .165, .262], r: [0, .3, PI / 2 + (v ? .45 : -.14)] }); const cg = ce.malla(); G.add(cg); G.cejas = cg;
  return G;
}

// Cuerpo entero: unos 1,75 de alto, pies en y=0
export function crearPiloto(p) {
  const G = new THREE.Group(), v = p.villano, b = new Bolsa(), { c1, c2, traje } = p, pk = v ? '#b9c49a' : PIELES[p.piel] || p.piel;
  const osc1 = osc(c1, .3), L = v ? .92 : .66, pant = { mono: c1, neon: c1, cazadora: '#2b3550', taller: c1, baron: '#1d1426' }[traje], man = { mono: c1, neon: c1, cazadora: c1, taller: c2, baron: c1 }[traje], bota = traje === 'cazadora' ? '#f4f4f4' : traje === 'neon' ? c2 : '#1d1f26';
  const T = L + .02, H = v ? .58 : .46;
  b.par(caps(.088, L - .26), 'mate', pant, { p: [.11, L / 2 + .07, 0], r: [0, 0, .04] });
  b.par(esf(14, 10), 'brillo', bota, { p: [.13, .075, .05], s: [.1, .085, .165] }); b.par(cubo(), 'mate', traje === 'cazadora' ? c2 : '#f4f4f4', { p: [.13, .022, .05], s: [.19, .045, .33] }); b.par(cil(1, 1, 14), 'mate', bota, { p: [.118, .17, 0], s: [.1, .12, .1] });
  const tor = new THREE.LatheGeometry([[0, 0], [.17, 0], [.19, .06], [.172, .18], [.205, .34], [.19, .42], [.1, .47], [0, .47]].map(q => new THREE.Vector2(q[0], q[1] * H / .46)), 24);
  b.add(tor, 'mate', man, { p: [0, T, 0], s: [1.06, 1, .8] });
  b.add(cil(1, 1, 12), 'piel', pk, { p: [0, T + H + .05, 0], s: [.07, .14, .07] });
  const cin = (c, m = 'mate') => b.add(toro(.16), m, c, { p: [0, T + .05, 0], r: [PI / 2, 0, 0], s: [.196, .15, .2] });
  if (traje === 'mono') { b.add(cubo(), 'mate', c2, { p: [0, T + .25, .145], r: [-.07, 0, 0], s: [.11, .4, .05] }); b.par(cubo(), 'mate', c2, { p: [.185, T + .2, 0], r: [0, 0, -.1], s: [.05, .3, .12] }); b.add(toro(.25), 'mate', c2, { p: [0, T + H, 0], r: [PI / 2, 0, 0], s: [.1, .09, .12] }); cin('#1d1f26'); b.add(cubo(), 'cromo', '#ffc400', { p: [0, T + .05, .17], s: [.09, .06, .03] }); }
  if (traje === 'cazadora') { b.add(cubo(.3), 'mate', '#ffffff', { p: [0, T + .22, .12], r: [-.06, 0, 0], s: [.15, .44, .09] }); b.par(cubo(.3), 'mate', c2, { p: [.08, T + H - .05, .12], r: [-.3, 0, .5], s: [.05, .17, .06] }); cin(c2); b.par(toro(.2), 'mate', c2, { p: [.19, T + H * .8, 0], r: [0, PI / 2, .3], s: [.08, .08, .08] }); }
  if (traje === 'taller') { b.add(cubo(.25), 'mate', c1, { p: [0, T + .2, .135], r: [-.06, 0, 0], s: [.25, .28, .06] }); b.par(cubo(.3), 'mate', c1, { p: [.1, T + .36, .07], r: [-.4, 0, -.1], s: [.055, .24, .05] }); b.par(cil(1, 1, 12), 'cromo', '#ffc400', { p: [.1, T + .31, .172], r: [PI / 2, 0, 0], s: [.022, .02, .022] }); b.add(cil(1.04, 1, 20), 'mate', c1, { p: [0, T + .05, 0], s: [.2, .14, .16] }); b.add(cubo(), 'mate', osc1, { p: [0, T + .17, .17], s: [.13, .1, .02] }); b.add(caps(.014, .14), 'cromo', '#dfe3ea', { p: [.03, T + .24, .19], r: [0, 0, .2] }); }
  if (traje === 'neon') { for (const y of [.12, .3]) b.add(toro(.07), 'luz', c2, { p: [0, T + y, 0], r: [PI / 2, 0, 0], s: [.2, .155, .2] }); b.add(cubo(), 'luz', c2, { p: [0, T + .22, .155], r: [0, 0, PI / 4], s: [.07, .07, .03] }); b.par(caps(.012, L - .3), 'luz', c2, { p: [.195, L / 2 + .07, 0] }); }
  if (v) {
    b.add(cubo(.3), 'mate', '#f0e6d2', { p: [0, T + .34, .12], s: [.14, .36, .1] }); b.par(cubo(.3), 'mate', c2, { p: [.09, T + .42, .13], r: [-.2, 0, .4], s: [.07, .32, .05] }); cin(c2, 'cromo');
    const capa = new THREE.CylinderGeometry(.2, .5, 1.25, 20, 6, true, PI * .58, PI * .84), q = capa.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getX(i), q.getZ(i)), k = (.6 - q.getY(i)) * .06; q.setX(i, q.getX(i) + Math.sin(a * 9) * k); q.setZ(i, q.getZ(i) + Math.cos(a * 9) * k); } capa.computeVertexNormals();
    b.add(capa, 'capa', '#8c1f2e', { p: [0, T + H - .6, -.02] }); b.add(toro(.3), 'mate', '#8c1f2e', { p: [0, T + H - .02, -.02], r: [PI / 2, 0, 0], s: [.16, .14, .2] });
    b.par(cil(1, 1, 8), 'cromo', c2, { p: [.27, T + H - .08, 0], r: [0, 0, .5], s: [.13, .06, .13] }); b.par(cono(8), 'cromo', '#aab0bc', { p: [.31, T + H + .02, 0], r: [0, 0, -.6], s: [.045, .18, .045] });
  }
  const capaM = v ? { capa: new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .8 }) } : {};
  const cuerpo = b.malla(capaM); G.add(cuerpo);
  G.brazos = [1, -1].map(s => {
    const h = new THREE.Group(), a = new Bolsa(), cod = new THREE.Group(), c = new Bolsa(), l = v ? .3 : .24;
    a.add(esf(14, 10), 'mate', man, { s: [.085, .085, .085] }); a.add(caps(.066, l - .06), 'mate', man, { p: [0, -l / 2, 0] });
    const corta = traje === 'taller'; c.add(caps(corta ? .052 : .062, l - .08), corta ? 'piel' : 'mate', corta ? pk : man, { p: [0, -l / 2 + .02, 0] }); if (corta) a.add(cil(1, 1.1, 12), 'mate', man, { p: [0, -l + .03, 0], s: [.07, .08, .07] });
    if (traje === 'mono' || traje === 'neon') c.add(toro(.2), traje === 'neon' ? 'luz' : 'mate', c2, { p: [0, -l * .62, 0], r: [PI / 2, 0, 0], s: .062 });
    const g = v ? '#f0e6d2' : traje === 'cazadora' ? pk : c2 === '#ffffff' ? '#22242b' : c2; c.add(esf(14, 10), v || traje !== 'cazadora' ? 'mate' : 'piel', g, { p: [0, -l - .035, 0], s: [.066, .078, .062] }); c.add(caps(.022, .05), v || traje !== 'cazadora' ? 'mate' : 'piel', g, { p: [-s * .045, -l - .02, .035], r: [.5, 0, -s * .7] });
    h.add(a.malla()); cod.add(c.malla()); cod.position.y = -l; h.add(cod); h.position.set(s * (v ? .25 : .225), T + H - .07, 0); h.cod = cod; h.s = s; G.add(h); return h;
  });
  const c = cabeza(p); c.scale.setScalar(v ? 1 : 1.12); c.position.set(0, T + H + (v ? .36 : .35), .01); G.add(c); G.cabeza = c; G.yc = c.position.y; G.fase = Math.random() * 9; G.p = p; G.pose = 'quieto';
  return G;
}
export function animarPiloto(G, t) {
  t += G.fase; const r = Math.sin(t * 2), [I, D] = G.brazos, q = G.pose;
  G.cabeza.position.y = G.yc + r * .008; G.cabeza.rotation.set(Math.sin(t * .9) * .05, Math.sin(t * .6) * .16, Math.sin(t * .8) * .05);
  G.cabeza.ojos.scale.y = (t % 3.4) < .12 ? .12 : 1;
  const br = (b, x, z, c, cz = 0) => { b.rotation.set(x, 0, b.s * z); b.cod.rotation.set(c, 0, b.s * cz); };
  if (q === 'saludo') { br(I, 0, 2.5 + Math.sin(t * 7) * .12, 0, .3 + Math.sin(t * 7) * .35); br(D, .1, .75, -.2, -1.75); }
  else if (q === 'fiesta') { const s = Math.abs(Math.sin(t * 5)); G.position.y = s * .16; br(I, 0, 2.6 + s * .2, 0, .2); br(D, 0, 2.6 + s * .2, 0, .2); }
  else if (q === 'malo') { br(I, -.6, .25, -1.9 + Math.sin(t * 5) * .1, -.75); br(D, -.6, .25, -1.9 - Math.sin(t * 5) * .1, -.75); G.cabeza.rotation.x = Math.sin(t * 9) * .05; }
  else { br(I, .05, .62 + r * .02, -.15, -1.55); br(D, r * .05, .14 + r * .02, -.2); }
}
