import { THREE, Bolsa, MAT, esf, caja, cil, cono, toro, caps, cubo, loft, E$ } from './kit.js';
import { cabeza } from './pilot.js';
const PI = Math.PI;

function pintura(o) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
  const oro = o.acabado === 'oro', c1 = oro ? '#ffb60a' : o.c1, c2 = oro ? '#fff0a8' : o.c2;
  g.fillStyle = c1; g.fillRect(0, 0, 512, 512); g.fillStyle = c2; const W = 512, H = 512;
  // x: cola→morro; y: vuelta alrededor (128 y 384 = costados, 256 = techo)
  const d = o.dibujo;
  if (d === 'franjas') { g.fillRect(0, 222, W, 24); g.fillRect(0, 266, W, 24); }
  if (d === 'llamas') for (const lado of [1, -1]) {
    const Y = y => lado > 0 ? y : 512 - y;
    for (const [f, dx] of [[c2, 0], [oro ? '#fff' : mezcla(c2, '#ffffff', .55), 60]]) {
      g.fillStyle = f; g.beginPath(); g.moveTo(W, Y(30 + dx * .5)); let x = 440 + dx;
      g.lineTo(x, Y(50 + dx * .4));
      for (const [px, y, r] of [[170, 74, 14], [90, 112, 15], [210, 148, 13], [130, 184, 14], [260, 214, 11]]) {
        const q = Math.min(500, px + dx * 2.3); g.bezierCurveTo(x - 70, Y(y - r * 1.7), q + 80, Y(y - 4), q, Y(y)); g.bezierCurveTo(q + 90, Y(y + r * .8), x - 50, Y(y + r * .7), x, Y(y + r * 1.25));
      }
      g.lineTo(W, Y(250)); g.fill();
    }
  }
  if (d === 'rayo') for (const y of [0, 512]) { const Y = v => y ? 512 - v : v; g.beginPath();[[20, 150], [250, 104], [232, 134], [500, 96], [290, 168], [306, 138]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, Y(b))); g.fill(); }
  if (d === 'cuadros') for (let x = 0; x < 9; x++) for (let y = 0; y < 32; y++) if ((x + y) % 2 && x < 6 + (y % 3)) g.fillRect(x * 26, y * 16, 26, 16);
  if (d === 'garras') for (const q of [0, 1]) for (let i = 0; i < 4; i++) { const Y = v => q ? 512 - v : v, x = 130 + i * 62; g.beginPath(); g.moveTo(x, Y(60)); g.quadraticCurveTo(x + 46, Y(130), x - 10, Y(200)); g.quadraticCurveTo(x + 20, Y(130), x, Y(60)); g.fill(); }
  if (d === 'manchas') { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { g.globalAlpha = .55 + r() * .45; g.beginPath(); g.ellipse(r() * W, r() * H, 8 + r() * 30, 6 + r() * 15, r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const A = { brillo: [.15, .2], metal: [.75, .3], mate: [0, .75], oro: [1, .18] }[o.acabado] || [.15, .2];
  return new THREE.MeshStandardMaterial({ map: t, vertexColors: true, metalness: A[0], roughness: A[1] });
}
export function mezcla(a, b, t) { return '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString(); }

// Rueda: eje en x, cara buena hacia +x
const perfil = (r, w) => { const p = [[.55, -.5], [.9, -.5], [.985, -.4], [1, -.28], [1, .28], [.985, .4], [.9, .5], [.6, .5], [.56, .38]].map(([a, b]) => new THREE.Vector2(a * r, b * w)); return new THREE.LatheGeometry(p, 28); };
export function rueda(tipo, color, r, w) {
  const b = new Bolsa(), g = perfil(r, w), Z = [0, 0, -PI / 2];
  b.add(g, 'mate', '#17181c', { r: Z });
  b.add(toro(.035), 'luz', color, { p: [w * .5, 0, 0], r: [0, PI / 2, 0], s: [r * .8, r * .8, r * .8] });
  const q = r * .6, x = w * .36;
  b.add(cil(1, 1, 24), 'cromo', '#4a4e58', { p: [x - w * .3, 0, 0], r: Z, s: [q, .04, q] });
  const radio = (n, geo, s, mat, c, d = .5) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2; b.add(geo, mat, c, { p: [x, Math.cos(a) * q * d, Math.sin(a) * q * d], r: [a, 0, 0], s }); } };
  if (tipo === 'estrella') radio(5, cubo(.2), [.08, q * 1.05, q * .34], 'cromo', color);
  else if (tipo === 'radios') radio(10, cubo(.2), [.06, q, q * .13], 'cromo', color);
  else if (tipo === 'turbina') { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; b.add(cubo(.2), 'cromo', color, { p: [x, Math.cos(a) * q * .55, Math.sin(a) * q * .55], r: [a + .5, 0, .5], s: [.03, q * .95, q * .28] }); } }
  else if (tipo === 'engranaje') { b.add(cil(1, 1, 24), 'cromo', color, { p: [x, 0, 0], r: Z, s: [q * .62, .08, q * .62] }); radio(8, caja(), [.08, q * .34, q * .3], 'cromo', color, .76); }
  else if (tipo === 'tacos') { radio(6, cubo(.2), [.09, q, q * .24], 'brillo', color); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; for (const s of [-1, 1]) b.add(caja(), 'mate', '#101114', { p: [s * w * .25, Math.cos(a + s * .1) * r, Math.sin(a + s * .1) * r], r: [a + s * .1, 0, 0], s: [w * .44, r * .16, r * .2] }); } }
  else { b.add(toro(.14), 'luz', color, { p: [x, 0, 0], r: [0, PI / 2, 0], s: q * .78 }); radio(3, cubo(.2), [.05, q, q * .16], 'luz', color); }
  b.add(cil(.7, 1, 12), 'cromo', '#e8ecf2', { p: [x + .03, 0, 0], r: Z, s: [q * .24, .08, q * .24] });
  return b;
}

// Fichas de forma: cuerpo, cabina, ruedas [x, z, radio, ancho], asiento, zona de alerón y escapes
const MOLDES = {
  colmillo: {
    cuerpo: [E$(-2.25, .86, .42, .98), E$(-1.9, .96, .32, 1.1), E$(-.9, .97, .28, 1.0), E$(.3, .95, .27, .96), E$(1.5, .95, .28, .93), E$(2.2, .84, .34, .8)],
    cabina: [E$(-1.45, .7, .85, 1.0, .8), E$(-.8, .74, .85, 1.44, .74), E$(0, .74, .85, 1.5, .74), E$(.75, .72, .85, .98, .8)],
    r: [[.92, 1.35, .42, .36], [.94, -1.35, .48, .46]], as: [0, 1.12, -.35, .86], al: [0, 1.08, -2], esc: [[.55, .42, -2.3]],
    extra(b) {
      b.add(cubo(), 'cromo', '#c9ced8', { p: [0, 1.06, 1.25], s: [.5, .3, .62] }); b.add(cubo(), 'mate', '#15161a', { p: [0, 1.17, 1.5], s: [.36, .16, .16] });
      b.add(cubo(.3), 'mate', '#101114', { p: [0, .56, 2.2], s: [1.34, .34, .2] });
      for (let i = 0; i < 6; i++) { b.add(cono(4), 'brillo', '#ffffff', { p: [-.5 + i * .2, .64, 2.32], r: [PI, PI / 4, 0], s: [.1, .2, .07] }); if (i < 5) b.add(cono(4), 'brillo', '#ffffff', { p: [-.4 + i * .2, .46, 2.32], r: [0, PI / 4, 0], s: [.09, .16, .07] }); }
      ojos(b, .62, .8, 2.16, .13);
      for (let i = 0; i < 4; i++) b.par(caps(.05, .3), 'cromo', '#dfe3ea', { p: [.99, .36, -.5 + i * .3], r: [PI / 2, 0, 0] });
    }
  },
  centella: {
    cuerpo: [E$(-2.2, .88, .4, .88), E$(-1.7, .99, .28, .98), E$(-.7, .92, .22, .86), E$(.4, .9, .2, .74), E$(1.5, .97, .2, .66), E$(2.3, .74, .22, .42)],
    cabina: [E$(-1.6, .5, .7, .96, .8), E$(-.6, .68, .7, 1.36, .66), E$(.2, .7, .65, 1.32, .66), E$(1.3, .6, .6, .72, .8)],
    r: [[.92, 1.42, .4, .36], [.95, -1.35, .44, .44]], as: [0, .98, -.1, .84], al: [0, .98, -1.95], esc: [[.2, .6, -2.25]],
    extra(b, o) {
      b.add(cubo(), 'mate', '#15161a', { p: [0, .24, 2.15], s: [1.7, .05, .5] }); b.par(cubo(), 'mate', '#15161a', { p: [.98, .62, -.75], r: [0, .12, 0], s: [.1, .28, .7] });
      for (const z of [0, .22, .44]) b.par(caps(.035, .3), 'luz', '#dff6ff', { p: [.72 - z * .25, .5 + .02 * z, 1.95 + z * .5], r: [PI / 2, .5, 0], s: [1, 1, .6] });
      b.add(cubo(), 'luz', '#ff2a3a', { p: [0, .74, -2.27], s: [1.4, .06, .06] }); b.par(cubo(), 'brillo', o.c2, { p: [.96, .28, 0], s: [.08, .1, 2] });
    }
  },
  saltamontes: {
    cuerpo: [E$(-1.9, .5, .6, 1.0), E$(-1.1, .66, .5, 1.06), E$(0, .68, .46, .92), E$(1.1, .6, .5, .9), E$(2, .36, .58, .78)],
    r: [[.98, 1.35, .48, .36], [1.02, -1.25, .6, .5]], as: [0, 1.22, -.2, .95], al: [0, 1.72, -1.1], esc: [[.3, .95, -1.95]], sueltas: 1,
    extra(b, o) {
      const t = (a, c, r = .05, m = 'brillo', k = o.c2) => tubo(b, a, c, r, m, k);
      for (const s of [1, -1]) { t([s * .6, .9, .75], [s * .5, 1.72, .15]); t([s * .5, 1.72, .15], [s * .5, 1.74, -.85]); t([s * .5, 1.74, -.85], [s * .6, .95, -1.55]); t([s * .5, 1.74, -.85], [s * .62, .9, -.5]); t([s * .3, .7, 1.35], [s * .95, .5, 1.35], .06, 'cromo', '#aab0bc'); t([s * .4, .9, -1.25], [s * .95, .62, -1.25], .07, 'cromo', '#aab0bc'); t([s * .34, .95, 1.1], [s * .84, .58, 1.35], .09, 'brillo', '#ffc400'); }
      t([-.5, 1.72, .15], [.5, 1.72, .15]); t([-.5, 1.74, -.85], [.5, 1.74, -.85]);
      for (const x of [-.36, -.12, .12, .36]) { b.add(cil(1, .8, 14), 'mate', '#15161a', { p: [x, 1.86, .18], r: [PI / 2, 0, 0], s: [.11, .1, .11] }); b.add(esf(), 'luz', '#fff6c8', { p: [x, 1.86, .24], s: [.09, .09, .03] }); }
      b.add(cubo(), 'cromo', '#aab0bc', { p: [0, 1.12, -1.4], s: [.7, .4, .6] }); ojos(b, .4, .86, 1.72, .15);
      b.add(cubo(), 'mate', '#15161a', { p: [0, 1.0, -.62], r: [-.15, 0, 0], s: [.62, .8, .14] });
    }
  },
  mamut: {
    cuerpo: [E$(-2.1, .84, .95, 1.55), E$(-1.7, .92, .85, 1.62), E$(-.6, .92, .82, 1.58), E$(.5, .92, .82, 1.55), E$(1.6, .92, .85, 1.5), E$(2.15, .84, .92, 1.36)],
    cabina: [E$(-.75, .74, 1.45, 1.9, .84), E$(-.45, .78, 1.45, 2.14, .82), E$(.35, .78, 1.45, 2.16, .82), E$(.95, .74, 1.45, 1.65, .84)],
    r: [[1.05, 1.35, .74, .6], [1.05, -1.35, .74, .6]], as: [0, 1.74, .02, .86], al: [0, 1.62, -1.95], esc: [[.62, 2.0, -1.0]], sueltas: 1, guarda: 1,
    extra(b, o) {
      b.add(cubo(), 'mate', '#1b1c21', { p: [0, .78, 0], s: [.9, .24, 3.6] }); b.add(cubo(), 'mate', '#15161a', { p: [0, 1.62, -1.4], s: [1.5, .1, 1.2] });
      for (const z of [1.35, -1.35]) { b.add(cil(), 'cromo', '#aab0bc', { p: [0, .74, z], r: [0, 0, PI / 2], s: [.1, 1.8, .1] }); b.par(caps(.07, .5), 'brillo', o.c2, { p: [.62, .95, z + .2], r: [.4, 0, -.25] }); }
      b.par(cil(), 'cromo', '#dfe3ea', { p: [.66, 1.9, -1.0], s: [.09, .9, .09] });
      // colmillos de mamut
      b.par(toro(.09, PI * .62, 14), 'brillo', '#fff6e0', { p: [.5, 1.26, 2.3], r: [0, -PI / 2, -1.9], s: [.42, .42, .42] });
      b.add(cubo(), 'cromo', '#dfe3ea', { p: [0, 1.1, 2.2], s: [.9, .32, .14] }); ojos(b, .62, 1.34, 2.14, .15);
      for (const x of [-.42, -.14, .14, .42]) b.add(esf(), 'luz', '#fff6c8', { p: [x, 2.2, .5], s: [.1, .1, .06] });
    }
  },
  trueno: {
    cuerpo: [E$(-2.0, .68, .42, .98), E$(-1.5, .84, .32, 1.16), E$(-.5, .82, .3, 1.12), E$(.3, .62, .32, 1.02), E$(1.2, .44, .36, .96), E$(1.95, .38, .38, .94)],
    cabina: [E$(-1.55, .66, 1, 1.28, .86), E$(-1.15, .7, 1, 1.66, .84), E$(-.4, .7, 1, 1.68, .84), E$(.15, .66, 1, 1.12, .86)],
    r: [[.86, 1.62, .38, .28], [.98, -1.25, .6, .56]], as: [0, 1.28, -.6, .88], al: [0, 1.2, -1.85], esc: [[.5, .5, -2.05]], sueltas: 1, guarda: 2,
    extra(b, o) {
      b.add(cubo(.3), 'cromo', '#dfe3ea', { p: [0, .7, 2.0], s: [.66, .72, .16] }); for (let i = 0; i < 5; i++) b.add(cubo(), 'mate', '#15161a', { p: [-.2 + i * .1, .7, 2.09], s: [.04, .54, .03] });
      b.add(cubo(), 'cromo', '#c9ced8', { p: [0, 1.12, .85], s: [.5, .34, .8] }); b.add(cubo(), 'brillo', o.c2, { p: [0, 1.38, .85], s: [.34, .2, .46] }); b.add(cil(1, .7, 16), 'cromo', '#eef1f6', { p: [0, 1.56, .85], s: [.3, .16, .3] });
      for (let i = 0; i < 4; i++) b.par(caps(.05, .34), 'cromo', '#eef1f6', { p: [.52, .9, .5 + i * .22], r: [0, 0, 1.0 + .1 * i] });
      b.par(caps(.075, 1.5), 'cromo', '#eef1f6', { p: [.78, .5, .0], r: [PI / 2, .1, 0] });
      b.add(cil(), 'cromo', '#aab0bc', { p: [0, .42, 1.62], r: [0, 0, PI / 2], s: [.05, 1.6, .05] });
      b.par(esf(), 'cromo', '#eef1f6', { p: [.5, .92, 1.85], s: [.17, .17, .2] }); b.par(esf(), 'luz', '#fff6c8', { p: [.5, .92, 1.98], s: [.135, .135, .1] });
    }
  },
  aleta: {
    cuerpo: [E$(-2.2, .44, .52, .98), E$(-1.6, .7, .36, 1.14), E$(-.6, .84, .26, 1.14), E$(.5, .84, .24, 1.02), E$(1.5, .7, .28, .84), E$(2.45, .3, .4, .66)], e: 2.3,
    cabina: [E$(-1.0, .46, .95, 1.2, .8), E$(-.4, .58, .9, 1.56, .72), E$(.3, .58, .85, 1.46, .72), E$(1.1, .46, .78, .88, .8)],
    r: [[.95, 1.3, .4, .34], [.96, -1.3, .46, .42]], as: [0, 1.12, -.12, .84], al: [0, 1.1, -1.75], esc: [[0, .76, -2.45]], guarda: 1,
    extra(b, o) {
      const al = new THREE.Shape(); al.moveTo(0, 0); al.quadraticCurveTo(-.5, .2, -.85, .9); al.quadraticCurveTo(-.9, .3, -.72, 0); al.closePath();
      const g = new THREE.ExtrudeGeometry(al, { depth: .07, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }); g.translate(0, 0, -.035);
      b.add(g, 'brillo', o.c2, { p: [0, 1.06, -.95], r: [0, -PI / 2, 0], s: 1.15 }); b.par(g, 'brillo', o.c2, { p: [.5, .72, -1.5], r: [0, -PI / 2, -1.1], s: .8 });
      b.add(cil(.8, 1, 20), 'cromo', '#aab0bc', { p: [0, .76, -2.25], r: [PI / 2, 0, 0], s: [.36, .36, .36] }); b.add(cil(1, 1, 20), 'luz', o.llama, { p: [0, .76, -2.44], r: [PI / 2, 0, 0], s: [.26, .02, .26] });
      for (let i = 0; i < 3; i++) b.par(cubo(), 'mate', '#15161a', { p: [.8 - i * .005, .7, .62 - i * .18], r: [0, 0, .2], s: [.06, .34, .06] });
      ojos(b, .46, .7, 1.95, .13); for (let i = 0; i < 6; i++) b.add(cono(4), 'brillo', '#ffffff', { p: [-.3 + i * .12, .42, 2.36 - Math.abs(i - 2.5) * .06], r: [PI, PI / 4, 0], s: [.07, .14, .06] });
    }
  },
  yunque: {
    cuerpo: [E$(-2.2, .9, .5, 1.3), E$(-1.7, 1.0, .4, 1.42), E$(-.5, 1.0, .36, 1.3), E$(.6, .98, .36, 1.2), E$(1.6, .94, .4, 1.14), E$(2.1, .82, .46, 1.0)], e: 5,
    cabina: [E$(-1.1, .7, 1.1, 1.3, .9), E$(-.75, .74, 1.1, 1.74, .88), E$(0, .74, 1.1, 1.74, .88), E$(.45, .7, 1.1, 1.3, .9)],
    r: [[1.02, 1.35, .5, .44], [1.04, -1.3, .62, .56]], as: [0, 1.4, -.35, .86], al: [0, 1.4, -1.95], esc: [[.5, 2.1, -1.5]], guarda: 1,
    extra(b, o) {
      const s = new THREE.Shape(); s.moveTo(-1.2, 0); s.lineTo(1.2, 0); s.lineTo(1.3, .7); s.lineTo(0, .5); s.lineTo(-1.3, .7); s.closePath();
      b.add(new THREE.ExtrudeGeometry(s, { depth: .12, bevelSize: .03, bevelThickness: .03, bevelSegments: 1 }), 'cromo', '#8a8f9a', { p: [0, .24, 2.3], r: [-.25, 0, 0] });
      for (let i = 0; i < 7; i++) b.add(cono(6), 'cromo', '#c8622a', { p: [-1.05 + i * .35, .34, 2.5], r: [PI / 2, 0, 0], s: [.1, .34, .1] });
      for (const z of [-1.5, -1.05]) { b.par(cil(1, .8, 12), 'cromo', '#6b4a38', { p: [.5, 1.7, z], s: [.13, .9, .13] }); }
      b.par(esf(), 'luz', '#9bff4a', { p: [.58, 1.0, 2.1], s: [.2, .1, .08] }); b.par(cubo(), 'mate', '#1a0f0b', { p: [.58, 1.12, 2.1], r: [0, 0, .4], s: [.5, .09, .16] });
      for (let i = 0; i < 5; i++) b.par(cono(6), 'cromo', '#8a8f9a', { p: [1.02, 1.0, -.9 + i * .36], r: [0, 0, -PI / 2], s: [.07, .22, .07] });
      for (let i = 0; i < 14; i++) b.par(esf(8, 6), 'cromo', '#b9774f', { p: [.96, 1.2 - (i % 2) * .6, -1.9 + i * .27], s: .035 });
    }
  },
};
function ojos(b, x, y, z, r) { b.par(esf(), 'cromo', '#dfe3ea', { p: [x, y, z], s: [r * 1.2, r * 1.2, r * .8] }); b.par(esf(), 'luz', '#fff6c8', { p: [x, y, z + r * .3], s: [r, r, r * .7] }); }
function tubo(b, a, c, r, m, k) { const A = new THREE.Vector3(...a), C = new THREE.Vector3(...c), d = C.clone().sub(A), l = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); A.add(C).multiplyScalar(.5); b.add(caps(1, 0.001), m, k, { p: A.toArray(), r: [e.x, e.y, e.z], s: [r, 1e-6, r] }); b.add(cil(1, 1, 10), m, k, { p: A.toArray(), r: [e.x, e.y, e.z], s: [r, l, r] }); b.add(esf(8, 6), m, k, { p: a, s: r }); b.add(esf(8, 6), m, k, { p: c, s: r }); }

function aleron(b, tipo, [x, y, z], o) {
  const ala = (yy, an, zz = 0) => { b.add(cubo(.3), 'brillo', o.c2, { p: [0, y + yy, z + zz], r: [.16, 0, 0], s: [an, .09, .42] }); b.par(cubo(), 'brillo', o.c1, { p: [an / 2, y + yy, z + zz], s: [.06, .26, .5] }); };
  const pie = h => b.par(cubo(), 'mate', '#15161a', { p: [.5, y + h / 2, z + .04], r: [.15, 0, 0], s: [.07, h, .2] });
  if (tipo === 'bajo') { pie(.2); b.add(cubo(.3), 'brillo', o.c2, { p: [0, y + .2, z], r: [.2, 0, 0], s: [1.66, .08, .36] }); }
  if (tipo === 'alto') { pie(.6); ala(.62, 1.95); }
  if (tipo === 'doble') { pie(.85); ala(.45, 1.7, .06); ala(.88, 2.0, -.06); }
  if (tipo === 'aletas') { const s = new THREE.Shape(); s.moveTo(.6, 0); s.quadraticCurveTo(0, .1, -.35, .75); s.lineTo(-.5, .75); s.lineTo(-.25, 0); const g = new THREE.ExtrudeGeometry(s, { depth: .07, bevelSize: .025, bevelThickness: .025, bevelSegments: 2 }); b.par(g, 'brillo', o.c2, { p: [.74, y - .1, z + .1], r: [0, -PI / 2, -.18] }); }
}

// Devuelve un grupo con .ruedas, .chasis y .llamas listos para animar
export function crearCoche(o, piloto) {
  const F = MOLDES[o.id], G = new THREE.Group(), ch = new THREE.Group(), b = new Bolsa(); G.add(ch);
  const mat = pintura(o);
  b.add(loft(F.cuerpo, F.e || 3.6), 'pintura', '#ffffff');
  if (F.cabina) {
    b.add(loft(F.cabina, 3.2, 28, 24), 'cristal', o.acabado === 'oro' ? '#ffd76a' : '#7fb4d8');
    const [A, B, C, D] = F.cabina, techo = [E$(B.z - .18, B.w * .8, B.b - .1, B.b - .01, .9), E$(B.z + .05, B.w * .82, B.b - .05, B.b + .075, .86), E$(C.z, C.w * .82, C.b - .05, C.b + .075, .86), E$(C.z + .16, C.w * .8, C.b - .11, C.b - .01, .9)];
    b.add(loft(techo, 4, 24, 12), 'techo', '#ffffff');
    for (const s of [1, -1]) { tubo(b, [s * B.w * .76, B.b - .06, B.z - .05], [s * A.w * .92, A.b - .08, A.z + .03], .045, 'mate', '#15161a'); tubo(b, [s * C.w * .76, C.b - .07, C.z + .08], [s * D.w * .9, D.b - .1, D.z - .1], .04, 'mate', '#15161a'); }
    b.add(cubo(), 'mate', '#22242b', { p: [0, F.as[1] - .28, F.as[2] - .3], s: [1, .7, .16] });
  }
  if (!F.cabina) b.add(toro(.16), 'mate', '#15161a', { p: [0, F.as[1] - .22, F.as[2] + .5], r: [-.45, 0, 0], s: .17 });
  aleron(b, o.aleron, F.al, o); F.extra(b, o);
  const tr = F.cuerpo[0], ty = (tr.a + tr.b) / 2 + .08;        // trasera: placa y pilotos
  if (o.id !== 'aleta') { b.add(cubo(.3), 'mate', '#17181c', { p: [0, ty, tr.z - .09], s: [tr.w * 1.5, (tr.b - tr.a) * .5, .07] }); b.par(cubo(.4), 'luz', '#ff2438', { p: [tr.w * .5, ty, tr.z - .13], s: [tr.w * .42, .12, .05] }); b.add(cubo(.3), 'mate', o.c2, { p: [0, ty - .02, tr.z - .13], s: [.3, .15, .04] }); }
  for (const [x, y, z] of F.esc) b[x ? 'par' : 'add'](cil(1, .85, 14), 'cromo', '#c9ced8', { p: [x, y, z], r: [PI / 2, 0, 0], s: [.11, .22, .11] });
  if (!F.sueltas || F.guarda) for (const [x, z, r, w] of F.r) if (F.guarda !== 2 || z < 0) b.par(toro(.16, PI, 18, 10), 'guarda', '#ffffff', { p: [x * .97, r + .02, z], r: [0, PI / 2, 0], s: [(r + .07), (r + .07), w * 2.1] });
  else b.par(toro(.12, PI * .8, 14, 8), 'guarda', '#ffffff', { p: [x, r, z], r: [0, PI / 2, .3], s: [r + .08, r + .08, w * 2] });
  const liso = MAT.brillo.clone(); liso.userData = {}; liso.color.set(o.acabado === 'oro' ? '#ffb60a' : o.c1); liso.metalness = mat.metalness; liso.roughness = mat.roughness;
  const t2 = liso.clone(); if (o.dibujo !== 'nada' && o.acabado !== 'oro') t2.color.set(o.c2); t2.userData = {};
  ch.add(b.malla({ pintura: mat, techo: t2, guarda: liso }));
  // ruedas
  G.ruedas = [];
  for (const [x, z, r, w] of F.r) { const ba = rueda(o.rueda, o.crueda, r, w); for (const s of [1, -1]) { const e = new THREE.Group(), m = ba.malla(); m.rotation.y = s > 0 ? 0 : PI; const gi = new THREE.Group(); gi.add(m); e.add(gi); e.position.set(s * x, r, z); G.add(e); G.ruedas.push({ e, gi, r, del: z > 0 }); } }
  // piloto
  if (piloto) { const c = cabeza(piloto); const kc = F.cabina ? .84 : 1; c.scale.setScalar(F.as[3] * kc); c.position.set(F.as[0], F.as[1] - (F.cabina ? .07 : 0), F.as[2]); ch.add(c); G.cabeza = c; const t = new Bolsa(); t.add(esf(), 'mate', piloto.c1, { p: [0, F.as[1] - .42, F.as[2] - .02], s: [.34, .3, .24] }); ch.add(t.malla()); }
  // llamas del turbo
  G.llamas = new THREE.Group(); const lm = new THREE.MeshBasicMaterial({ color: o.llama, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false }), lb = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const [x, y, z] of F.esc) for (const s of x ? [1, -1] : [1]) { const k = x ? 1 : 1.9; for (const [m, e] of [[lm, 1], [lb, .55]]) { const f = new THREE.Mesh(cono(10), m); f.rotation.x = -PI / 2; f.position.set(s * x, y, z - .1 - .65 * e * k); f.scale.set(.17 * e * k, 1.3 * e * k, .17 * e * k); G.llamas.add(f); } }
  G.llamas.visible = false; ch.add(G.llamas); G.chasis = ch; G.alto = F.cabina ? F.cabina[1].b : 1.8;
  return G;
}
