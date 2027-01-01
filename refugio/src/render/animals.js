// Un modelo por especie, construido desde cero. Mira hacia +Z y pisa y=0. Devuelve {body, parts, legs}: piezas con su eje para animarlas.
import * as T from '../../vendor/three.module.min.js';
import { kit, MAT } from './mesh.js';
const eyes = (k, x, y, z, r, white) => { for (const s of [-1, 1]) { if (white) k.ball('#fff', s * x, y, z - r * .2, r * 1.35, undefined, undefined, 0, 0, 0, 10); k.ball('#1d1a22', s * x * 1.03, y, z + r * .35, r, undefined, undefined, 0, 0, 0, 10).ball('#fff', s * x * 1.03 + r * .35, y + r * .4, z + r * 1.15, r * .32, undefined, undefined, 0, 0, 0, 6); } return k; };
const leg = (h, r, col, foot, fr = r * 1.15) => kit().limb(col, [0, 0, 0], [0, -h * .82, 0], r, r * .8).soft(foot, 0, -h * .92, fr * .15, fr * 2, h * .17, fr * 2.3);
const M = {
  capibara() {
    const c = '#a8764a', d = '#7d5433';
    return { y: .3, legH: .2, legs: [[.13, .22], [-.13, .22], [.13, -.24], [-.13, -.24]], leg: leg(.2, .065, d, '#4e3424'),
      body: kit().ball(c, 0, .1, -.04, .25, .23, .42).ball('#b98757', 0, .03, 0, .22, .18, .34).ball(d, 0, .2, -.22, .17, .13, .2),
      head: [[0, .22, .3], kit().soft(c, 0, .06, .12, .27, .27, .4).soft('#8d6040', 0, .03, .3, .23, .22, .16).soft('#3c2a22', 0, .09, .385, .13, .07, .03).ball(d, .11, .2, -.02, .045, .05, .03).ball(d, -.11, .2, -.02, .045, .05, .03)] , eye: [.125, .13, .13, .026] };
  },
  flamenco() {
    const p = '#ff8a9c', d = '#f0607c';
    return { y: .62, legH: .6, biped: true, legs: [[.06, 0], [-.06, 0]], leg: kit().limb('#ff9fa5', [0, 0, 0], [0, -.28, .03], .018, .015).ball('#f0607c', 0, -.29, .03, .026).limb('#ff9fa5', [0, -.29, .03], [0, -.57, 0], .014, .013).soft('#e0506a', 0, -.585, .05, .11, .03, .15),
      body: kit().ball(p, 0, .05, 0, .17, .16, .25, -.25).ball(d, .13, .07, -.05, .06, .11, .21, -.25).ball(d, -.13, .07, -.05, .06, .11, .21, -.25).cone('#3b2a35', 0, .02, -.29, .07, .18, -1.9),
      head: [[0, .12, .2], kit().limb(p, [0, 0, 0], [0, .16, .1], .05, .04).limb(p, [0, .15, .1], [0, .33, .02], .042, .036).limb(p, [0, .32, .02], [0, .47, .05], .037, .035).ball(p, 0, .5, .09, .07, .065, .085).limb('#ffe3dc', [0, .49, .15], [0, .46, .23], .035, .028).limb('#2b2029', [0, .465, .225], [0, .39, .25], .03, .008)], eye: [.058, .515, .1, .014] };
  },
  cebra() {
    const st = (x, y, z) => Math.sin((z * 1.0 + Math.abs(x) * .25 + Math.sin(y * 9) * .025) * 34) > .05 ? '#2a2630' : '#fbf6ee';
    const k = kit(); k.ball(st, 0, .06, -.02, .2, .22, .42, 0, 0, 0, 44); k.ball(st, 0, .09, -.28, .18, .2, .19, 0, 0, 0, 32);
    const h = kit().add(new T.CylinderGeometry(.085, .14, .42, 20, 22), (x, y) => Math.sin(y * 48) > 0 ? '#2a2630' : '#fbf6ee', 0, .15, .08, 1, 1, 1, .5).ball((x, y, z) => Math.sin(z * 46 + y * 20) > .2 ? '#2a2630' : '#fbf6ee', 0, .37, .22, .095, .1, .17, .55, 0, 0, 28).soft('#39323e', 0, .29, .36, .13, .12, .12, .5);
    for (const s of [-1, 1]) h.ball('#fbf6ee', s * .07, .5, .13, .03, .075, .02, 0, 0, -s * .3).ball('#2a2630', s * .078, .55, .13, .018, .03, .015);
    for (let i = 0; i < 7; i++) h.box(i % 2 ? '#fbf6ee' : '#2a2630', 0, .06 + i * .068, -.055 + i * .03, .035, .09, .09, .5);
    const l = kit(); l.add(new T.CylinderGeometry(.06, .038, .42, 10, 14), (x, y) => Math.sin(y * 62) > .1 ? '#2a2630' : '#fbf6ee', 0, -.21, 0).soft('#2a2630', 0, -.45, .01, .1, .08, .12);
    return { y: .5, legH: .5, legs: [[.1, .25], [-.1, .25], [.1, -.27], [-.1, -.27]], leg: l, body: k, head: [[0, .12, .3], h], eye: [.085, .41, .23, .022], tail: [[0, .14, -.44], kit().limb('#fbf6ee', [0, 0, 0], [0, -.22, -.06], .018).ball('#2a2630', 0, -.28, -.07, .035, .08, .035)] };
  },
  tortuga() {
    const sk = '#8b8f5a', shell = (x, y, z) => { const a = Math.atan2(z, x) * 4, r = Math.hypot(x, z) * 20; return Math.abs(Math.sin(a)) < .25 || Math.abs(Math.sin(r * .55)) < .2 ? '#4a3d26' : '#8a7040'; };
    return { y: .22, legH: .2, splay: true, legs: [[.27, .24], [-.27, .24], [.27, -.24], [-.27, -.24]], leg: kit().limb(sk, [0, .03, 0], [0, -.15, 0], .085, .1).soft('#6c7046', 0, -.17, .02, .22, .07, .24),
      body: kit().ball(shell, 0, .09, 0, .38, .33, .42, 0, 0, 0, 40).ball('#c9b377', 0, .03, 0, .36, .08, .4).ring('#5b4a2c', 0, .05, 0, .385, .032, Math.PI / 2),
      head: [[0, .1, .36], kit().limb(sk, [0, -.02, -.05], [0, .1, .15], .075, .06).ball(sk, 0, .14, .21, .09, .085, .11).soft('#d8c98e', 0, .1, .28, .1, .05, .08)], eye: [.078, .165, .23, .018], tail: [[0, .02, -.4], kit().cone(sk, 0, -.02, -.05, .035, .13, -2)] };
  },
  zorro() {
    const o = '#e2702f', w = '#fff3e4', b = '#33262b';
    return { y: .28, legH: .27, legs: [[.07, .16], [-.07, .16], [.07, -.17], [-.07, -.17]], leg: kit().limb(o, [0, .02, 0], [0, -.13, 0], .042, .032).limb(b, [0, -.12, 0], [0, -.24, 0], .033, .028).soft(b, 0, -.25, .015, .07, .05, .09),
      body: kit().ball(o, 0, .05, -.02, .12, .12, .27).ball(w, 0, .03, .18, .09, .11, .09),
      head: [[0, .12, .2], kit().ball(o, 0, .1, .09, .125, .11, .12).cone(w, 0, .06, .235, .07, .2, 1.57).ball(w, .07, .055, .12, .07, .06, .075).ball(w, -.07, .055, .12, .07, .06, .075).ball('#1d1a22', 0, .065, .33, .024).cone(o, .075, .235, .06, .05, .14, 0, 0, -.18, 4).cone(o, -.075, .235, .06, .05, .14, 0, 0, .18, 4).cone(b, .08, .28, .055, .026, .06, 0, 0, -.18, 4).cone(b, -.08, .28, .055, .026, .06, 0, 0, .18, 4)], eye: [.055, .125, .185, .018],
      tail: [[0, .1, -.26], kit().ball(o, 0, .0, -.16, .075, .075, .18, .25).ball(w, 0, .045, -.32, .05, .05, .09, .25)] };
  },
  jirafa() {
    const cell = (x, y, z) => { const a = Math.sin(y * 27 + Math.sin(z * 19) * 1.2) * Math.sin(z * 25 + Math.sin(y * 17) + x * 13); return a > .12 || a < -.35 ? '#b8672c' : '#fbdf9f'; };
    const h = kit().add(new T.CylinderGeometry(.062, .13, 1, 18, 34), cell, 0, .48, .17, 1, 1, 1, .3).ball('#f3c985', 0, .99, .37, .085, .085, .13, .35).soft('#fbe6bb', 0, .94, .5, .11, .1, .13, .35);
    for (const s of [-1, 1]) h.limb('#f3c985', [s * .04, 1.05, .33], [s * .05, 1.17, .31], .015).ball('#4b2f22', s * .05, 1.18, .31, .027).ball('#f3c985', s * .12, 1.03, .31, .06, .025, .03, 0, 0, s * .3);
    for (let i = 0; i < 9; i++) h.box('#8a4a24', 0, .08 + i * .1, -.04 + i * .033, .025, .1, .06, .3);
    return { y: .78, legH: .78, legs: [[.11, .2], [-.11, .2], [.11, -.24], [-.11, -.24]], leg: kit().add(new T.CylinderGeometry(.065, .038, .7, 12, 18), (x, y, z) => y > -.4 ? cell(x, y, z) : '#fbe6bb', 0, -.35, 0).soft('#5a3a28', 0, -.73, .01, .11, .09, .13),
      body: kit().ball(cell, 0, .1, .02, .2, .22, .37, -.18, 0, 0, 44), head: [[0, .2, .26], h], eye: [.08, 1.01, .41, .022], tail: [[0, .1, -.34], kit().limb('#fbdf9f', [0, 0, 0], [0, -.3, -.06], .016).ball('#4b2f22', 0, -.35, -.07, .03, .08, .03)] };
  },
  pinguino() {
    const n = '#27344f', w = '#fffdf6', y = '#ffb52e';
    return { y: .08, legH: .08, biped: true, waddle: true, legs: [[.075, .02], [-.075, .02]], leg: kit().soft('#f08a24', 0, -.05, .05, .11, .05, .17),
      body: kit().ball(n, 0, .24, 0, .17, .26, .16).ball(w, 0, .21, .045, .138, .215, .125),
      head: [[0, .46, 0], kit().ball(n, 0, .06, 0, .115, .115, .115).ball(y, .085, .05, .01, .04, .055, .05).ball(y, -.085, .05, .01, .04, .055, .05).ball(w, 0, .0, .05, .075, .05, .07).cone('#33262b', 0, .055, .15, .03, .11, 1.65)], eye: [.05, .09, .09, .016],
      wings: [[.16, .36, 0], kit().ball(n, .025, -.13, 0, .025, .15, .065, 0, 0, .15)], tail: [[0, .05, -.13], kit().cone(n, 0, 0, -.03, .05, .1, -2)] };
  },
  oso() {
    const c = '#7a4b2c', d = '#5b3620', l = '#c08d5c';
    return { y: .42, legH: .34, legs: [[.16, .24], [-.16, .24], [.16, -.26], [-.16, -.26]], leg: kit().limb(c, [0, .05, 0], [0, -.26, 0], .115, .09).soft(d, 0, -.29, .03, .2, .11, .25),
      body: kit().ball(c, 0, .1, -.06, .3, .29, .43).ball(c, 0, .22, .16, .25, .24, .24).ball(d, 0, .33, .13, .15, .1, .2),
      head: [[0, .24, .36], kit().ball(c, 0, .08, .1, .19, .175, .18).soft(l, 0, .02, .28, .17, .14, .18).ball('#1d1a22', 0, .07, .37, .042, .03, .025).ball(c, .145, .23, .05, .065, .065, .035).ball(c, -.145, .23, .05, .065, .065, .035).ball(l, .145, .23, .075, .036, .036, .02).ball(l, -.145, .23, .075, .036, .036, .02)], eye: [.08, .125, .245, .022], tail: [[0, .2, -.47], kit().ball(d, 0, 0, 0, .06)] };
  },
  elefante() {
    const c = '#8d93a8', d = '#767c92', p = '#d9a9ae';
    const h = kit().ball(c, 0, .12, .12, .24, .27, .24).ball(c, 0, .28, .06, .19, .14, .17);
    for (const s of [-1, 1]) h.ball(c, s * .33, .12, .0, .2, .27, .04, 0, s * .45, 0).ball(p, s * .335, .11, .025, .145, .2, .03, 0, s * .45, 0).limb('#fff6e0', [s * .12, -.03, .27], [s * .145, -.14, .42], .032, .024).limb('#fff6e0', [s * .145, -.14, .42], [s * .13, -.13, .53], .024, .006);
    return { y: .62, legH: .52, legs: [[.22, .3], [-.22, .3], [.22, -.32], [-.22, -.32]], leg: kit().limb(c, [0, .1, 0], [0, -.48, 0], .145, .125, 12).soft(d, 0, -.48, .01, .29, .09, .3).ball('#efe6da', .06, -.48, .12, .035).ball('#efe6da', -.06, -.48, .12, .035).ball('#efe6da', 0, -.48, .135, .035),
      body: kit().ball(c, 0, .16, -.05, .4, .4, .56, 0, 0, 0, 20).ball(d, 0, .0, -.04, .34, .28, .46), head: [[0, .3, .46], h], eye: [.19, .15, .255, .026],
      trunk: [[0, .05, .33], kit().limb(c, [0, .03, -.02], [0, -.2, .09], .095, .075).limb(c, [0, -.18, .085], [0, -.42, .07], .075, .055).limb(d, [0, -.41, .068], [0, -.56, .14], .055, .045)], tail: [[0, .25, -.58], kit().limb(d, [0, 0, 0], [0, -.3, -.07], .025, .016).ball('#3b3a4a', 0, -.34, -.075, .035, .06, .035)] };
  },
};
const cache = {};
function geos(sp) {
  if (cache[sp]) return cache[sp];
  const d = M[sp](), g = { d, body: d.body.geo(), leg: d.leg.geo() }; eyes(d.head[1], d.eye[0], d.eye[1], d.eye[2], d.eye[3], sp === 'pinguino'); g.head = d.head[1].geo();
  for (const k of ['tail', 'trunk', 'wings']) if (d[k]) g[k] = d[k][1].geo();
  return cache[sp] = g;
}
const mesh = g => { const m = new T.Mesh(g, MAT); m.castShadow = true; return m; };
export function makeAnimal(sp) {
  const g = geos(sp), d = g.d, root = new T.Group(), rig = new T.Group(), body = mesh(g.body), head = mesh(g.head); root.add(rig); rig.position.y = d.y; rig.add(body);
  head.position.set(...d.head[0]); rig.add(head); const o = { root, rig, body, head, legs: [], d, sp };
  for (const [x, z] of d.legs) { const l = mesh(g.leg); l.position.set(x, d.legH - d.y, z); rig.add(l); o.legs.push(l); }
  if (d.tail) { o.tail = mesh(g.tail); o.tail.position.set(...d.tail[0]); rig.add(o.tail); }
  if (d.trunk) { o.trunk = mesh(g.trunk); o.trunk.position.set(...d.trunk[0]); head.add(o.trunk); }
  if (d.wings) o.wings = [1, -1].map(s => { const w = mesh(g.wings), p = d.wings[0]; w.position.set(s * p[0], p[1], p[2]); if (s < 0) w.rotation.y = Math.PI; rig.add(w); return w; });
  return o;
}
const GAIT = { capibara: 15, flamenco: 7, cebra: 11, tortuga: 9, zorro: 15, jirafa: 6.5, pinguino: 15, oso: 8, elefante: 6 };
const EAT = { jirafa: 1.5, cebra: 1.15, flamenco: 2.2, elefante: .15, pinguino: .7, oso: .6, zorro: .75, capibara: .5, tortuga: .45 };
const ease = (o, k, v, f) => { o[k] += (v - o[k]) * f; };
// b = estado de la IA; anima la especie según lo que está haciendo
export function animateAnimal(o, b, dt, pond) {
  const d = o.d, f = Math.min(1, dt * 7), t = b.phase, run = b.v, mv = b.st === 'walk' ? Math.min(1, run / .12) : 0, s = Math.sin(t * GAIT[o.sp]), r = o.rig;
  let y = d.y, hx = 0, hy = 0, hz = 0, rx = 0, rz = 0, sy = 1, legs = [0, 0, 0, 0], legZ = 0;
  if (b.st === 'walk') { const A = d.splay ? .5 : d.waddle ? .5 : .42; legs = d.biped ? [s * A * mv, -s * A * mv] : [s * A * mv, -s * A * mv, -s * A * mv, s * A * mv]; y += Math.abs(s) * .025 * mv; hx = Math.sin(t * GAIT[o.sp] * 2) * .05 * mv; if (d.waddle) rz = s * .16 * mv; }
  else if (b.st === 'eat') { hx = EAT[o.sp] + Math.sin(t * 7) * .07; }
  else if (b.st === 'sleep') { y = d.y - d.legH * (d.biped ? .0 : .78); if (o.sp === 'flamenco') { legs = [0, -1.5]; hx = -.35; hy = 2.6; } else if (d.waddle) { hx = .6; } else { legs = [-1.45, -1.45, 1.45, 1.45]; hx = d.y > .7 ? -.1 : .35; } sy = 1 + Math.sin(t * 1.6) * .025; }
  else if (b.st === 'swim') { y = d.y - d.legH * (o.sp === 'flamenco' ? .35 : .9) + Math.sin(t * 2) * .015; hx = o.sp === 'flamenco' ? 1.9 + Math.sin(t * 5) * .1 : -.15; rz = Math.sin(t * 1.5) * .04; }
  else if (b.st === 'play') { const j = Math.max(0, Math.sin(t * 6)); y += j * (o.sp === 'elefante' || o.sp === 'tortuga' ? .03 : .13); rx = o.sp === 'elefante' ? 0 : -j * .18; hx = -.25 + Math.sin(t * 9) * .2; legs = [-j * .7, -j * .7, 0, 0]; }
  else { hy = Math.sin(t * .7) * .5; hx = Math.sin(t * .9) * .08; sy = 1 + Math.sin(t * 2) * .008; }
  ease(r.position, 'y', y, f); ease(r.rotation, 'x', rx, f); ease(r.rotation, 'z', rz, f); r.scale.y = sy;
  ease(o.head.rotation, 'x', hx, f); ease(o.head.rotation, 'y', hy, f); ease(o.head.rotation, 'z', hz, f);
  o.legs.forEach((l, i) => { ease(l.rotation, 'x', legs[i] || 0, Math.min(1, dt * 16)); });
  if (o.tail) { o.tail.rotation.y = Math.sin(t * (b.st === 'play' ? 12 : 2.6)) * .4; }
  if (o.trunk) { const e = b.st === 'eat'; ease(o.trunk.rotation, 'x', e ? .25 + Math.sin(t * 2.2) * .55 : b.st === 'play' ? -1.5 : Math.sin(t * 1.3) * .15, f); o.trunk.rotation.z = Math.sin(t * .9) * .12; }
  if (o.wings) o.wings.forEach((w, i) => { const fl = b.st === 'play' ? .9 + Math.sin(t * 22) * .5 : b.st === 'walk' ? .35 + Math.abs(s) * .15 : .08; ease(w.rotation, 'z', (i ? 1 : 1) * fl, f * 2); });
}
