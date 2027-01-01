// Modelos 3D de las criaturas, construidos pieza a pieza siguiendo las láminas
// de diseño, con sus animaciones (reposo, andar, atacar, súper, celebrar).
// Todas miran hacia +Z, con los pies en y = 0. Unidad = 1 casilla del tablero.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ---------- Compatibilidad con WebGL 1 (algunos PC y navegadores antiguos) ----------
   three r160 anima los modelos con un shader que solo funciona en WebGL 2 (textureSize/texelFetch): en WebGL 1
   los personajes no se dibujaban (solo su sombra). Ahí se usa una textura de huesos de tamaño fijo y texture2D. */
// También en WebGL 2: con algunas gráficas Intel (Iris Xe, Direct3D 11) el texelFetch de los huesos devuelve ceros
// y los personajes animados desaparecen (solo quedaba la sombra). Con texture2D funciona en todas.
const SKIN_COMPAT = new URLSearchParams(location.search).get('huesos') !== 'nuevo';
if (SKIN_COMPAT) {
  const BT = 32;   // textura de huesos 32x32 = hasta 256 huesos
  THREE.Skeleton.prototype.computeBoneTexture = function () {
    const m = new Float32Array(BT * BT * 4); m.set(this.boneMatrices);
    const t = new THREE.DataTexture(m, BT, BT, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true;
    this.boneMatrices = m; this.boneTexture = t; return this;
  };
  THREE.ShaderChunk.skinning_pars_vertex = `#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	vec4 boneTexel( const in float k ) { return texture2D( boneTexture, vec2( ( mod( k, ${BT}.0 ) + 0.5 ) / ${BT}.0, ( floor( k / ${BT}.0 ) + 0.5 ) / ${BT}.0 ) ); }
	mat4 getBoneMatrix( const in float i ) {
		float j = i * 4.0;
		return mat4( boneTexel( j ), boneTexel( j + 1.0 ), boneTexel( j + 2.0 ), boneTexel( j + 3.0 ) );
	}
#endif`;
}
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

const V3 = THREE.Vector3, PI = Math.PI, D = PI / 180;
const sstep = x => x * x * (3 - 2 * x);
function kf(a, keys) {
  if (a <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (a <= keys[i][0]) {
    const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
    return v0 + (v1 - v0) * sstep((a - t0) / (t1 - t0));
  }
  return keys[keys.length - 1][1];
}

/* ---------------- geometrías auxiliares ---------------- */
const SPH = new THREE.SphereGeometry(1, 32, 22);
const ICO = new THREE.IcosahedronGeometry(1, 0);
const DODE = new THREE.DodecahedronGeometry(1, 0);
const OCTA = new THREE.OctahedronGeometry(1, 0);
const cyl = (r, h, seg = 24, r2 = r) => new THREE.CylinderGeometry(r2, r, h, seg);
const torus = (r, t, arc = PI * 2, seg = 40) => new THREE.TorusGeometry(r, t, 10, seg, arc);

// tubo de radio variable a lo largo de una curva (cuernos, bigote, sombrero…)
function sweep(pts, radii, radial = 14, segs = 30) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p)));
  const n = radii.length - 1, pos = [], uv = [], idx = [];
  const N = new V3(), B = new V3(); let prevT = null;
  for (let i = 0; i <= segs; i++) {
    const u = i / segs, P = curve.getPoint(u), T = curve.getTangent(u).normalize();
    if (!prevT) { N.set(1, 0, 0); if (Math.abs(T.x) > 0.9) N.set(0, 0, 1); }
    else { const ax = new V3().crossVectors(prevT, T), l = ax.length(); if (l > 1e-6) N.applyAxisAngle(ax.normalize(), Math.asin(Math.min(1, l))); }
    N.sub(T.clone().multiplyScalar(N.dot(T))).normalize(); B.crossVectors(T, N); prevT = T.clone();
    const f = u * n, k = Math.min(n - 1, Math.floor(f)), r = radii[k] + (radii[k + 1] - radii[k]) * (f - k);
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r;
      pos.push(P.x + N.x * c + B.x * s, P.y + N.y * c + B.y * s, P.z + N.z * c + B.z * s); uv.push(j / radial, u);
    }
  }
  const W = radial + 1;
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * W + j, b = a + 1, c = a + W, d = c + 1; idx.push(a, b, c, b, d, c);
  }
  const p0 = curve.getPoint(0), p1 = curve.getPoint(1), c0 = pos.length / 3;
  pos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z); uv.push(.5, 0, .5, 1);
  for (let j = 0; j < radial; j++) { idx.push(c0, j + 1, j); idx.push(c0 + 1, segs * W + j, segs * W + j + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// superficie de revolución con perfil suavizado
function lathe(profile, seg = 36, phiStart = 0, phiLen = PI * 2, smooth = 20) {
  let pts = profile.map(p => new THREE.Vector2(p[0], p[1]));
  if (smooth) pts = new THREE.SplineCurve(pts).getPoints(smooth);
  return new THREE.LatheGeometry(pts, seg, phiStart, phiLen);
}
// ojo enfadado (forma de almendra inclinada). side = +1 ojo en x>0, -1 en x<0
function eyeGeo(side, k = 1) {
  const s = new THREE.Shape(), X = x => x * side * k, Y = y => y * k;
  s.moveTo(X(-0.1), Y(-0.03)); s.lineTo(X(0.1), Y(0.065));
  s.quadraticCurveTo(X(0.13), Y(-0.02), X(0.05), Y(-0.07));
  s.quadraticCurveTo(X(-0.04), Y(-0.09), X(-0.1), Y(-0.03));
  return new THREE.ShapeGeometry(s, 10);
}
// punto y orientación sobre un elipsoide (phi: giro desde el frente, beta: elevación)
function onEllipsoid(c, r, phiDeg, betaDeg, out = 1, spin = 0) {
  const ph = phiDeg * D, be = betaDeg * D;
  const d = new V3(Math.sin(ph) * Math.cos(be), Math.sin(be), Math.cos(ph) * Math.cos(be));
  const p = new V3(c[0] + d.x * r[0] * out, c[1] + d.y * r[1] * out, c[2] + d.z * r[2] * out);
  const nrm = new V3(d.x / r[0], d.y / r[1], d.z / r[2]).normalize();
  const m = new THREE.Matrix4().lookAt(nrm, new V3(), new V3(0, 1, 0));
  const q = new THREE.Quaternion().setFromRotationMatrix(m);
  if (spin) q.multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 0, 1), spin));
  return { p: [p.x, p.y, p.z], q };
}

/* ---------------- texturas ---------------- */
let _glow, _stars, _ring;
function glowTex() {
  if (_glow) return _glow;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  _glow = new THREE.CanvasTexture(c); _glow.colorSpace = THREE.SRGBColorSpace; return _glow;
}
function ringTex() {
  if (_ring) return _ring;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 20, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,.0)'); g.addColorStop(.45, 'rgba(255,255,255,.35)'); g.addColorStop(.62, 'rgba(255,255,255,.9)'); g.addColorStop(.75, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  _ring = new THREE.CanvasTexture(c); _ring.colorSpace = THREE.SRGBColorSpace; return _ring;
}
function starsTex() {
  if (_stars) return _stars;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#7a3cc0'); g.addColorStop(1, '#5d2a9c');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  const star = (cx, cy, R, rot) => {
    x.beginPath();
    for (let i = 0; i < 10; i++) { const a = rot + i * PI / 5, r = i % 2 ? R * 0.46 : R; x.lineTo(cx + Math.sin(a) * r * 0.62, cy - Math.cos(a) * r); }
    x.closePath(); x.fillStyle = '#ffb829'; x.fill(); x.lineJoin = 'round'; x.lineWidth = R * 0.18; x.strokeStyle = '#ffb829'; x.stroke();
  };
  const S = [[60, 90, 46, .2], [250, 200, 62, -.2], [430, 70, 40, .4], [520, 300, 70, 0], [700, 130, 52, -.3], [860, 260, 60, .25], [960, 60, 36, 0], [130, 330, 50, .3], [350, 420, 44, -.4], [700, 430, 48, .1], [900, 440, 40, -.2], [30, 470, 34, 0]];
  for (const [a, b, R, r] of S) { star(a, b, R, r); if (a < 80) star(a + 1024, b, R, r); if (a > 944) star(a - 1024, b, R, r); }
  _stars = new THREE.CanvasTexture(c); _stars.colorSpace = THREE.SRGBColorSpace; _stars.wrapS = THREE.RepeatWrapping; _stars.anisotropy = 4;
  return _stars;
}

/* ---------------- plano de construcción (blueprint) ---------------- */
class Blueprint {
  constructor() { this.groups = { root: { parent: null, abs: [0, 0, 0], rot: [0, 0, 0] } }; this.parts = []; this.sprites = []; }
  group(name, parent, abs = [0, 0, 0], rot = [0, 0, 0]) { this.groups[name] = { parent, abs, rot }; return this; }
  add(group, mat, geom, o = {}) {
    let g = geom.clone(); if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (o.flat || !g.attributes.normal) g.computeVertexNormals();
    const ab = this.groups[group].abs, p = o.p || [0, 0, 0];
    const pos = o.local ? new V3(...p) : new V3(p[0] - ab[0], p[1] - ab[1], p[2] - ab[2]);
    const q = o.q ? o.q.clone() : new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0])));
    const s = o.s == null ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s;
    g.applyMatrix4(new THREE.Matrix4().compose(pos, q, new V3(...s)));
    this.parts.push({ group, mat, g }); return this;
  }
  sprite(name, group, p, color, sx, sy, opacity = 0.6, local = false) { this.sprites.push({ name, group, p, color, sx, sy, opacity, local }); return this; }
  bake() {
    const by = {};
    for (const p of this.parts) (by[p.group + '|' + p.mat] ||= []).push(p.g);
    this.batches = Object.entries(by).map(([k, gs]) => { const [group, mat] = k.split('|'); return { group, mat, geometry: gs.length > 1 ? mergeGeometries(gs) : gs[0] }; });
    this.parts = null; return this;
  }
}
const std = (color, o = {}) => () => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o });
const basic = (color, o = {}) => () => new THREE.MeshBasicMaterial({ color, ...o });
const gold = () => new THREE.MeshStandardMaterial({ color: 0xffb21f, roughness: 0.32, metalness: 0.35, emissive: 0x4a2a00 });

/* =====================================================================
   BOLAB — sapo de lava
   ===================================================================== */
function buildBolab() {
  const b = new Blueprint(), C = [0, 0.4, 0], R = [0.45, 0.37, 0.43];
  b.group('all', 'root').group('body', 'all', [0, 0.04, 0]).group('horn', 'body', [0, 0.72, -0.02])
    .group('footFL', 'all', [0.2, 0.05, 0.36]).group('footFR', 'all', [-0.2, 0.05, 0.36])
    .group('footBL', 'all', [0.4, 0.05, 0.14]).group('footBR', 'all', [-0.4, 0.05, 0.14])
    .group('flameL', 'all', [0.33, 0.9, 0.06]).group('flameR', 'all', [-0.35, 0.86, 0.02]);
  b.add('body', 'skin', SPH, { p: C, s: R });
  b.add('body', 'belly', SPH, { p: [0, 0.2, -0.03], s: [0.37, 0.19, 0.36] });
  for (const s of [1, -1]) {
    b.add('body', 'skin', SPH, { p: [s * 0.37, 0.25, -0.07], s: [0.17, 0.215, 0.25] });
    const fb = s > 0 ? 'footBL' : 'footBR', ff = s > 0 ? 'footFL' : 'footFR';
    b.add(fb, 'skin', SPH, { p: [s * 0.4, 0.055, 0.14], s: [0.115, 0.058, 0.15] });
    b.add(ff, 'skin', SPH, { p: [s * 0.2, 0.055, 0.36], s: [0.095, 0.055, 0.11] });
    for (const t of [-1, 0, 1]) {
      b.add(fb, 'skinLight', SPH, { p: [s * 0.4 + t * 0.068, 0.045, 0.27 - Math.abs(t) * 0.02], s: [0.046, 0.04, 0.05] });
      b.add(ff, 'skinLight', SPH, { p: [s * 0.2 + t * 0.058, 0.042, 0.45 - Math.abs(t) * 0.018], s: [0.04, 0.036, 0.044] });
    }
  }
  // lava bajo las placas de roca
  const lava = new THREE.SphereGeometry(1, 40, 14, PI / 2 - 1.95, 3.9, 1.3, 1.12);
  b.add('body', 'lava', lava, { p: C, s: [R[0] * 1.035, R[1] * 1.035, R[2] * 1.035] });
  // placas hexagonales de roca en dos filas encajadas
  const HEX = new THREE.CylinderGeometry(0.72, 1, 1, 6); HEX.rotateX(PI / 2);
  [-84, -42, 0, 42, 84].forEach((ph, i) => b.add('body', i % 2 ? 'rock' : 'rockLight', HEX, { ...onEllipsoid(C, R, ph, 2, 1.05), s: [0.184, 0.152, 0.085], flat: true }));
  [-63, -21, 21, 63].forEach((ph, i) => b.add('body', i % 2 ? 'rockLight' : 'rock', HEX, { ...onEllipsoid(C, R, ph, -34, 1.045), s: [0.158, 0.138, 0.08], flat: true }));
  // ojos
  for (const s of [1, -1]) {
    b.add('body', 'eyeLine', eyeGeo(s, 1.5), onEllipsoid(C, R, s * 25, 31, 1.035));
    b.add('body', 'eye', eyeGeo(s, 1.2), onEllipsoid(C, R, s * 25, 31, 1.06));
    const e = onEllipsoid(C, R, s * 25, 31, 1.1); b.sprite('eye' + (s > 0 ? 'L' : 'R'), 'body', e.p, 0xffd628, 0.3, 0.2, 0.4);
  }
  // cuerno y rocas
  b.add('horn', 'rock', new THREE.ConeGeometry(0.165, 0.46, 6), { p: [0, 0.92, -0.04], r: [-0.22, 0.3, 0.04], flat: true });
  b.add('horn', 'rockLight', new THREE.ConeGeometry(0.1, 0.24, 5), { p: [0.06, 0.82, 0.05], r: [0.1, 0.7, -0.3], flat: true });
  [[75, 58, .05], [-70, 60, .045], [140, 62, .04]].forEach(([ph, be, s], i) =>
    b.add('body', 'rock', ICO, { ...onEllipsoid(C, R, ph, be, 1.0, i), s: [s, s * .7, s * .4], flat: true }));
  [[150, 30, .075], [-150, 34, .07], [178, 12, .06], [118, 8, .055], [-122, 12, .06], [-170, 52, .05], [160, -8, .045], [100, 38, .045]].forEach(([ph, be, s], i) =>
    b.add('body', i % 2 ? 'rock' : 'rockLight', DODE, { ...onEllipsoid(C, R, ph, be, 0.995, i * 1.3), s: [s, s * .8, s * .3], flat: true }));
  // llamitas
  for (const [gname, p] of [['flameL', [0.33, 0.9, 0.06]], ['flameR', [-0.35, 0.86, 0.02]]]) {
    b.add(gname, 'flame', SPH, { p, s: [0.032, 0.034, 0.032] });
    b.add(gname, 'flame', new THREE.ConeGeometry(0.027, 0.07, 10), { p: [p[0], p[1] + 0.045, p[2]] });
    b.add(gname, 'flameCore', SPH, { p: [p[0], p[1] - 0.004, p[2] + 0.012], s: 0.017 });
    b.sprite(gname, gname, p, 0xff9a1e, 0.22, 0.22, 0.6);
  }
  b.mats = {
    skin: std(0xf78320, { roughness: 0.5 }), skinLight: std(0xffa040, { roughness: 0.5 }), belly: std(0xf9d19a, { roughness: 0.6 }),
    rock: std(0x5f4456, { roughness: 0.9 }), rockLight: std(0x7c5a6a, { roughness: 0.9 }),
    lava: basic(0xffb01f), eye: basic(0xffee3a, { side: THREE.DoubleSide }), eyeLine: basic(0x8a3a08, { side: THREE.DoubleSide }),
    flame: basic(0xffa51e), flameCore: basic(0xfff09a),
  };
  b.height = 1.16; b.durations = { attack: 0.55, super: 0.8 };
  b.animate = (rig, t, st) => {
    const g = rig.g, w = st.walk, ph = rig.walkT * 2 * PI / 0.46, sn = Math.sin(ph);
    let hop = Math.max(0, sn) * 0.17 * w, sq = sn < 0 ? -0.13 * -sn * w : 0.07 * sn * w;
    sq += Math.sin(t * 2.2) * 0.022 * (1 - w);
    let lean = 0, fwd = 0;
    if (st.atk >= 0) {
      const a = st.atk;
      lean = kf(a, [[0, 0], [0.2, -0.3], [0.36, 0.55], [0.55, 0.3], [1, 0]]);
      fwd = kf(a, [[0, 0], [0.2, -0.06], [0.36, 0.2], [1, 0]]);
      sq += kf(a, [[0, 0], [0.2, -0.12], [0.36, 0.12], [0.6, -0.05], [1, 0]]);
      hop += kf(a, [[0, 0], [0.3, 0.07], [0.5, 0], [1, 0]]);
    }
    if (st.cheer > 0) { const c = Math.abs(Math.sin(t * 8)); hop += c * 0.18; sq += c * 0.06 - 0.03; }
    g.all.position.set(0, hop, fwd);
    g.body.scale.set(1 - sq * 0.55, 1 + sq, 1 - sq * 0.55);
    g.body.rotation.x = lean;
    g.horn.rotation.x = -lean * 0.25 + Math.sin(t * 2.2 + 1) * 0.02;
    const tuck = hop * 2.2;
    for (const f of [g.footBL, g.footBR]) { f.position.y = f.userData.py - hop * 0.35; f.rotation.x = tuck * 0.9; }
    for (const f of [g.footFL, g.footFR]) { f.position.y = f.userData.py - hop * 0.15; f.rotation.x = -tuck * 0.6 + (st.atk >= 0 ? -lean * 0.3 : 0); }
    const fl = 1 + Math.sin(t * 13) * 0.12 + Math.sin(t * 23.7) * 0.08;
    g.flameL.position.y = g.flameL.userData.py + Math.sin(t * 3) * 0.025; g.flameL.scale.set(1, fl, 1);
    g.flameR.position.y = g.flameR.userData.py + Math.sin(t * 3 + 2) * 0.025; g.flameR.scale.set(1, 2 - fl, 1);
    const pulse = 0.5 + 0.5 * Math.sin(t * 3), hot = st.atk >= 0 ? kf(st.atk, [[0, 0], [0.36, 1], [1, 0]]) : 0;
    rig.mats.lava.color.setRGB(1, 0.6 + 0.14 * pulse + 0.2 * hot, 0.1 + 0.08 * pulse + 0.4 * hot, THREE.SRGBColorSpace);
    rig.sp.eyeL.material.opacity = rig.sp.eyeR.material.opacity = 0.45 + 0.15 * pulse + 0.4 * hot;
  };
  return b.bake();
}

/* =====================================================================
   OGUL — mago de un solo ojo
   ===================================================================== */
function buildOgul() {
  const b = new Blueprint();
  b.group('all', 'root').group('robe', 'all', [0, 0.72, 0]).group('orb', 'all', [0, 0.2, 0]).group('halo', 'all', [0, 0.035, 0])
    .group('head', 'all', [0, 0.7, 0]).group('hat', 'head', [0, 0.9, 0]).group('eye', 'head', [0, 0.79, 0.29])
    .group('sleeveL', 'all', [0.2, 0.63, 0.02], [-0.3, 0, 1.2]).group('sleeveR', 'all', [-0.2, 0.63, 0.02], [-0.3, 0, -1.2]);
  // túnica
  b.add('robe', 'cloth', lathe([[0.3, 0.25], [0.345, 0.3], [0.33, 0.42], [0.27, 0.56], [0.215, 0.68], [0.17, 0.75]]));
  b.add('robe', 'gold', torus(0.325, 0.042), { p: [0, 0.272, 0], r: [PI / 2, 0, 0] });
  b.add('robe', 'dark', new THREE.CircleGeometry(0.31, 28), { p: [0, 0.27, 0], r: [PI / 2, 0, 0] });
  b.add('robe', 'gold', sweep([[0, 0.7, 0.205], [0, 0.56, 0.272], [0, 0.42, 0.332], [0, 0.31, 0.352]], [0.024, 0.024, 0.024, 0.024], 8, 14));
  for (const [y, z] of [[0.575, 0.285], [0.445, 0.34]]) {
    b.add('robe', 'gold', torus(0.058, 0.018, PI * 2, 24), { p: [0, y, z], r: [-0.42, 0, 0], s: [1.3, 0.72, 1] });
    b.add('robe', 'gold', SPH, { p: [0, y, z + 0.004], s: 0.026 });
  }
  // orbe y halo
  b.add('orb', 'orb', SPH, { p: [0, 0.2, 0], s: [0.2, 0.17, 0.2] });
  b.add('halo', 'halo', torus(0.215, 0.013), { p: [0, 0.035, 0], r: [PI / 2, 0, 0] });
  b.add('halo', 'halo', torus(0.13, 0.008), { p: [0, 0.03, 0], r: [PI / 2, 0, 0] });
  b.add('halo', 'haloGlow', new THREE.CircleGeometry(0.42, 32), { p: [0, 0.03, 0], r: [-PI / 2, 0, 0] });
  // capucha, ala dorada, cuello
  b.add('head', 'cloth', SPH, { p: [0, 0.81, 0], s: [0.268, 0.25, 0.268] });
  b.add('head', 'gold', torus(0.283, 0.052), { p: [0, 0.875, 0.005], r: [PI / 2 - 0.3, 0, 0] });
  b.add('head', 'gold', torus(0.2, 0.044), { p: [0, 0.69, 0.02], r: [PI / 2 + 0.22, 0, 0] });
  b.add('head', 'dark', SPH, { p: [0, 0.79, 0.095], s: [0.2, 0.2, 0.195] });
  // ojo mecánico
  b.add('head', 'metal', cyl(0.118, 0.07, 28), { p: [0, 0.79, 0.262], r: [PI / 2, 0, 0] });
  b.add('head', 'metalDark', cyl(0.092, 0.075, 28), { p: [0, 0.79, 0.266], r: [PI / 2, 0, 0] });
  for (const s of [1, -1]) b.add('head', 'metal', cyl(0.034, 0.07, 14), { p: [s * 0.135, 0.79, 0.235], r: [0, 0, PI / 2] });
  b.add('eye', 'eyeRed', SPH, { p: [0, 0.79, 0.29], s: [0.072, 0.072, 0.045] });
  b.add('eye', 'eyeDark', torus(0.038, 0.009, PI * 2, 24), { p: [0, 0.79, 0.325] });
  b.add('eye', 'eyeCore', SPH, { p: [0, 0.79, 0.332], s: [0.02, 0.02, 0.012] });
  b.sprite('eye', 'eye', [0, 0.79, 0.37], 0xff3020, 0.28, 0.28, 0.6);
  // sombrero
  b.add('hat', 'clothHat', sweep([[0, 0.85, 0], [0, 1.0, -0.005], [0.005, 1.14, -0.02], [0.02, 1.26, -0.06], [0.045, 1.345, -0.14], [0.065, 1.365, -0.235], [0.075, 1.325, -0.3], [0.075, 1.28, -0.315]], [0.292, 0.232, 0.178, 0.135, 0.108, 0.094, 0.078, 0.03], 22, 44));
  // mangas
  for (const s of [1, -1]) {
    const gname = s > 0 ? 'sleeveL' : 'sleeveR';
    b.add(gname, 'cloth', lathe([[0.085, 0.02], [0.115, -0.1], [0.165, -0.24], [0.182, -0.31]], 26), { local: true });
    b.add(gname, 'gold', torus(0.18, 0.036, PI * 2, 30), { local: true, p: [0, -0.31, 0], r: [PI / 2, 0, 0] });
    b.add(gname, 'dark', new THREE.CircleGeometry(0.165, 24), { local: true, p: [0, -0.3, 0], r: [PI / 2, 0, 0] });
  }
  const tex = starsTex;
  b.mats = {
    cloth: () => new THREE.MeshStandardMaterial({ map: tex(), roughness: 0.6, side: THREE.DoubleSide }),
    clothHat: () => { const t = tex().clone(); t.needsUpdate = true; t.repeat.set(2, 3); t.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, side: THREE.DoubleSide }); },
    gold, dark: std(0x1a0d28, { roughness: 0.9, side: THREE.DoubleSide }), orb: std(0x4a1a78, { roughness: 0.35, emissive: 0x2a0a4a }),
    metal: std(0xa4a4b2, { roughness: 0.35, metalness: 0.5 }), metalDark: std(0x4a4656, { roughness: 0.5, metalness: 0.3 }),
    eyeRed: basic(0xff2f26), eyeDark: basic(0xa30f0f), eyeCore: basic(0xffc9b8),
    halo: basic(0xffcf5a), haloGlow: () => new THREE.MeshBasicMaterial({ map: ringTex(), color: 0xffb040, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  };
  b.noShadow = ['haloGlow', 'halo'];
  b.height = 1.45; b.durations = { attack: 0.6, super: 0.9 };
  b.animate = (rig, t, st) => {
    const g = rig.g, w = st.walk;
    let lean = 0.22 * w, arm = 0, eye = 1 + Math.sin(t * 2.6) * 0.05, glow = 0.5 + 0.12 * Math.sin(t * 2.6), back = 0, bob = 0.06 + Math.sin(t * 1.9) * 0.04;
    const a = st.sup >= 0 ? st.sup : st.atk, big = st.sup >= 0 ? 1.6 : 1;
    if (a >= 0) {
      arm = kf(a, [[0, 0], [0.28, 1], [0.42, 0.35], [1, 0]]) * big;
      lean += kf(a, [[0, 0], [0.28, -0.22], [0.4, 0.3], [1, 0]]);
      eye = kf(a, [[0, 1], [0.28, 1.75 * big], [0.4, 0.8], [1, 1]]);
      glow = kf(a, [[0, 0.5], [0.28, 1], [0.45, 0.3], [1, 0.5]]);
      back = kf(a, [[0, 0], [0.28, 0], [0.36, -0.09], [1, 0]]);
      bob += kf(a, [[0, 0], [0.28, 0.07 * big], [1, 0]]);
    }
    if (st.cheer > 0) { bob += Math.abs(Math.sin(t * 7)) * 0.12; arm = Math.max(arm, 0.8 + Math.sin(t * 14) * 0.2); }
    g.all.position.set(0, bob, back); g.all.rotation.x = lean;
    g.robe.rotation.z = Math.sin(t * 1.9 + 1) * 0.035 + Math.sin(rig.walkT * 9) * 0.07 * w;
    g.robe.rotation.x = -lean * 0.5;
    g.orb.position.y = g.orb.userData.py + Math.sin(t * 1.9 - 0.8) * 0.012;
    g.head.rotation.z = Math.sin(t * 1.4) * 0.03; g.head.rotation.x = Math.sin(t * 1.1) * 0.02 - lean * 0.2;
    g.hat.rotation.x = Math.sin(t * 1.9 - 1.2) * 0.05 + lean * 0.5; g.hat.rotation.z = Math.sin(t * 1.5) * 0.04;
    g.eye.scale.setScalar(eye);
    const sp = rig.sp.eye; sp.material.opacity = glow; sp.scale.setScalar(0.26 * (0.6 + eye * 0.6));
    const sway = Math.sin(t * 1.9 + 0.5) * 0.07;
    g.sleeveL.rotation.set(-0.3 - arm * 0.9 + w * 0.5, 0, 1.2 + arm * 0.75 + sway);
    g.sleeveR.rotation.set(-0.3 - arm * 0.9 + w * 0.5, 0, -1.2 - arm * 0.75 - sway);
    const hp = 1 + Math.sin(t * 3.2) * 0.07 + (a >= 0 ? arm * 0.25 : 0);
    g.halo.scale.set(hp, 1, hp); g.halo.rotation.y = t * 0.8;
    g.halo.position.y = g.halo.userData.py - bob * 0.9;
    rig.mats.haloGlow.opacity = 0.55 + Math.sin(t * 3.2) * 0.15 + (a >= 0 ? arm * 0.3 : 0);
  };
  return b.bake();
}

/* =====================================================================
   BUSHI — samurái de la espada de jade
   ===================================================================== */
function buildBushi() {
  const b = new Blueprint(), F = [-0.17, -0.1, 0.2], HY = 0.07; // puño derecho (local al brazo)
  b.group('all', 'root').group('legL', 'all', [0.125, 0.23, 0]).group('legR', 'all', [-0.125, 0.23, 0])
    .group('torso', 'all', [0, 0.24, 0]).group('head', 'torso', [0, 0.53, 0])
    .group('armL', 'torso', [0.255, 0.5, 0]).group('armR', 'torso', [-0.255, 0.5, 0]).group('fx', 'all', [0, 0, 0]);
  for (const s of [1, -1]) {
    const L = s > 0 ? 'legL' : 'legR';
    b.add(L, 'armorDark', cyl(0.088, 0.16, 20), { local: true, p: [0, -0.07, 0] });
    b.add(L, 'gold', torus(0.09, 0.02, PI * 2, 24), { local: true, p: [0, -0.115, 0], r: [PI / 2, 0, 0] });
    b.add(L, 'boot', SPH, { local: true, p: [0, -0.17, 0.035], s: [0.105, 0.068, 0.145] });
    b.add(L, 'gold', torus(0.095, 0.014, PI, 16), { local: true, p: [0, -0.2, 0.05], r: [PI / 2 + 0.25, 0, 0], s: [1, 1.3, 1] });
  }
  // torso y faldón
  b.add('torso', 'armor', lathe([[0.29, 0.215], [0.275, 0.3], [0.21, 0.42], [0.195, 0.52], [0.1, 0.575]]));
  b.add('torso', 'gold', torus(0.288, 0.024), { p: [0, 0.222, 0], r: [PI / 2, 0, 0] });
  b.add('torso', 'armorDark', new THREE.CircleGeometry(0.28, 24), { p: [0, 0.22, 0], r: [PI / 2, 0, 0] });
  for (const s of [1, -1]) {
    b.add('torso', 'gold', sweep([[s * 0.075, 0.5, 0.185], [s * 0.09, 0.42, 0.2], [s * 0.115, 0.3, 0.255], [s * 0.12, 0.23, 0.268]], [0.016, 0.016, 0.016, 0.016], 8, 12));
    b.add('torso', 'armor', SPH, { p: [s * 0.275, 0.525, 0], s: [0.125, 0.1, 0.135] });
    b.add('torso', 'gold', SPH, { p: [s * 0.3, 0.6, 0.02], s: 0.03 });
  }
  // cinturón de cuerda, bola dorada y gema
  b.add('torso', 'teal', torus(0.203, 0.036), { p: [0, 0.41, 0], r: [PI / 2, 0, 0] });
  for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; b.add('torso', i % 2 ? 'teal' : 'tealDark', SPH, { p: [Math.sin(a) * 0.207, 0.41, Math.cos(a) * 0.207], r: [0, a, 0.6], s: [0.045, 0.036, 0.04] }); }
  b.add('torso', 'gold', SPH, { p: [0, 0.4, 0.245], s: 0.056 });
  b.add('torso', 'gem', OCTA, { p: [0, 0.305, 0.268], s: [0.042, 0.066, 0.03], flat: true });
  // brazo izquierdo
  b.add('armL', 'armorDark', sweep([[0, 0, 0], [0.045, -0.07, 0.02], [0.075, -0.14, 0.045]], [0.07, 0.062, 0.058], 12, 10), { local: true });
  b.add('armL', 'gold', torus(0.064, 0.02, PI * 2, 20), { local: true, p: [0.075, -0.14, 0.045], r: [PI / 2, 0, 0.3] });
  b.add('armL', 'glove', SPH, { local: true, p: [0.09, -0.2, 0.055], s: [0.088, 0.085, 0.09] });
  // brazo derecho con la espada
  b.add('armR', 'armorDark', sweep([[0, 0, 0], [-0.08, -0.04, 0.09], [-0.15, -0.085, 0.17]], [0.07, 0.062, 0.058], 12, 10), { local: true });
  b.add('armR', 'gold', torus(0.064, 0.02, PI * 2, 20), { local: true, p: [-0.14, -0.078, 0.16], r: [0.4, 0.6, 0] });
  b.add('armR', 'glove', SPH, { local: true, p: F, s: [0.088, 0.085, 0.09] });
  const SW = (x, y, z) => [F[0] + x, F[1] + y, F[2] + z];
  b.add('armR', 'teal', cyl(0.026, 0.2, 14), { local: true, p: SW(0, 0, 0) });
  b.add('armR', 'gold', SPH, { local: true, p: SW(0, -0.105, 0), s: 0.034 });
  b.add('armR', 'gold', torus(0.062, 0.024, PI * 2, 24), { local: true, p: SW(0, 0.105, 0), r: [PI / 2, 0, 0] });
  const bl = new THREE.Shape();
  bl.moveTo(-0.05, 0.12); bl.quadraticCurveTo(-0.13, 0.46, 0.0, 0.78); bl.quadraticCurveTo(0.075, 0.44, 0.05, 0.12); bl.lineTo(-0.05, 0.12);
  const blade = new THREE.ExtrudeGeometry(bl, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 16 });
  blade.translate(0, 0, -0.011);
  b.add('armR', 'jade', blade, { local: true, p: SW(0, 0, 0), r: [0, 0.2, 0.12] });
  b.sprite('sword', 'armR', SW(-0.06, 0.46, 0.02), 0x2dff9a, 0.46, 1.0, 0.45, true);
  // cabeza
  const HC = [0, 0.765, 0.03], HR = [0.255, 0.25, 0.255];
  b.add('head', 'face', SPH, { p: HC, s: HR });
  for (const s of [1, -1]) {
    b.add('head', 'eyeG', eyeGeo(s, 1.0), onEllipsoid(HC, HR, s * 24, 10, 1.03));
    const e = onEllipsoid(HC, HR, s * 24, 10, 1.1); b.sprite('eye' + (s > 0 ? 'L' : 'R'), 'head', e.p, 0x38ffa6, 0.26, 0.18, 0.5);
    b.add('head', 'stache', sweep([[s * 0.005, 0.69, 0.285], [s * 0.1, 0.64, 0.285], [s * 0.2, 0.6, 0.235], [s * 0.29, 0.625, 0.165], [s * 0.335, 0.705, 0.11]], [0.038, 0.066, 0.072, 0.052, 0.01], 14, 26));
    // cuernos dorados
    b.add('head', 'gold', sweep([[s * 0.1, 0.97, 0.24], [s * 0.27, 0.99, 0.2], [s * 0.41, 1.1, 0.15], [s * 0.45, 1.25, 0.11], [s * 0.37, 1.38, 0.09]], [0.06, 0.09, 0.088, 0.062, 0.008], 16, 30));
    // aletas laterales del casco
    b.add('head', 'gold', new THREE.BoxGeometry(0.035, 0.17, 0.15), { p: [s * 0.325, 0.79, 0.13], r: [0, s * 0.95, 0] });
    b.add('head', 'helmet', new THREE.BoxGeometry(0.05, 0.125, 0.105), { p: [s * 0.332, 0.79, 0.136], r: [0, s * 0.95, 0] });
    b.add('head', 'gold', SPH, { p: [s * 0.36, 0.795, 0.155], s: 0.034 });
  }
  b.add('head', 'helmet', new THREE.SphereGeometry(1, 36, 14, 0, PI * 2, 0, PI / 2), { p: [0, 0.79 + HY, 0], s: [0.302, 0.29, 0.302] });
  b.add('head', 'gold', torus(0.302, 0.03), { p: [0, 0.795 + HY, 0], r: [PI / 2, 0, 0] });
  b.add('head', 'gold', torus(0.303, 0.027, PI, 28), { p: [0, 0.79 + HY, 0], r: [0, PI / 2, 0], s: [1, 0.96, 1] });
  b.add('head', 'gold', SPH, { p: [0, 1.085 + HY, 0], s: 0.04 });
  const cr = new THREE.Shape();
  cr.moveTo(-0.2, 0.05); cr.lineTo(-0.11, 0.125); cr.lineTo(0, 0.075); cr.lineTo(0.11, 0.125); cr.lineTo(0.2, 0.05); cr.lineTo(0.07, -0.02); cr.lineTo(0, -0.085); cr.lineTo(-0.07, -0.02); cr.lineTo(-0.2, 0.05);
  const crest = new THREE.ExtrudeGeometry(cr, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 });
  b.add('head', 'gold', crest, { p: [0, 0.875 + HY, 0.262], r: [-0.22, 0, 0] });
  // protector de nuca (shikoro)
  b.add('head', 'helmet', lathe([[0.3, 0.87], [0.34, 0.78], [0.375, 0.71], [0.42, 0.65]], 30, 58 * D, 244 * D, 10));
  const arc = (r, t, y) => b.add('head', 'gold', torus(r, t, 244 * D, 36), { p: [0, y, 0], q: new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, -148 * D, 0, 'YXZ')) });
  arc(0.422, 0.026, 0.65);
  // estela del tajo
  b.add('fx', 'slash', new THREE.RingGeometry(0.32, 0.7, 28, 1, -1.0, 2.5), { p: [-0.12, 0.5, 0.18], r: [0, -PI / 2, 0] });
  b.mats = {
    armor: std(0x57449a, { roughness: 0.5, side: THREE.DoubleSide }), armorDark: std(0x3a2c5e, { roughness: 0.6, side: THREE.DoubleSide }),
    helmet: std(0x4e4279, { roughness: 0.42, side: THREE.DoubleSide }), boot: std(0x2c2236, { roughness: 0.6 }), glove: std(0x4a3f54, { roughness: 0.65 }),
    face: std(0x17121f, { roughness: 0.75 }), stache: std(0xe1d8ea, { roughness: 0.5 }), gold,
    teal: std(0x1fb3a5, { roughness: 0.5 }), tealDark: std(0x15897f, { roughness: 0.55 }),
    gem: std(0x4fe6d0, { roughness: 0.2, emissive: 0x0f6a5e }),
    eyeG: basic(0x58ffb4, { side: THREE.DoubleSide }),
    jade: () => new THREE.MeshStandardMaterial({ color: 0x25e08c, emissive: 0x12b86a, emissiveIntensity: 1, roughness: 0.25 }),
    slash: () => new THREE.MeshBasicMaterial({ color: 0x5dffb0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  };
  b.noShadow = ['slash'];
  b.height = 1.45; b.durations = { attack: 0.5, super: 0.75 };
  b.animate = (rig, t, st) => {
    const g = rig.g, w = st.walk, ph = rig.walkT * 12, sn = Math.sin(ph);
    let armX = Math.sin(t * 1.6) * 0.07, armZ = 0, twist = 0, lean = 0, slash = 0, bob = Math.abs(sn) * 0.045 * w;
    if (st.atk >= 0) {
      const a = st.atk;
      armX = kf(a, [[0, 0], [0.24, -1.9], [0.42, 1.45], [0.62, 1.3], [1, 0]]);
      twist = kf(a, [[0, 0], [0.24, 0.45], [0.42, -0.5], [1, 0]]);
      lean = kf(a, [[0, 0], [0.24, -0.12], [0.42, 0.3], [1, 0]]);
      slash = kf(a, [[0.24, 0], [0.36, 1], [0.7, 0]]);
    }
    if (st.sup >= 0) {
      const a = st.sup;
      armX = kf(a, [[0, 0], [0.15, 1.5], [0.8, 1.5], [1, 0]]); armZ = kf(a, [[0, 0], [0.15, -0.7], [0.8, -0.7], [1, 0]]);
      lean = kf(a, [[0, 0], [0.15, 0.18], [0.8, 0.18], [1, 0]]);
    }
    if (st.cheer > 0) { armX = -0.9 + Math.sin(t * 12) * 0.25; bob += Math.abs(Math.sin(t * 8)) * 0.1; }
    g.all.position.y = bob;
    g.all.rotation.y = st.sup >= 0 ? kf(st.sup, [[0.1, 0], [0.85, PI * 4]]) : 0;
    g.legL.rotation.x = sn * 0.75 * w; g.legR.rotation.x = -sn * 0.75 * w;
    const br = Math.sin(t * 2.4) * 0.012;
    g.torso.scale.set(1 + br, 1 - br, 1 + br);
    g.torso.rotation.set(lean + w * 0.08, twist, sn * 0.07 * w);
    g.head.rotation.set(Math.sin(t * 1.7) * 0.03 - lean * 0.4, -twist * 0.6, -sn * 0.05 * w);
    g.armR.rotation.set(armX + sn * 0.25 * w, 0, armZ);
    g.armL.rotation.set(-sn * 0.7 * w + (st.atk >= 0 ? -armX * 0.25 : 0), 0, st.sup >= 0 ? 0.6 : 0);
    rig.mats.slash.opacity = slash * 0.85;
    g.fx.rotation.x = st.atk >= 0 ? kf(st.atk, [[0.24, -0.5], [0.6, 0.5]]) : 0;
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.4), hot = Math.max(slash, st.sup >= 0 ? 1 : 0);
    rig.mats.jade.emissiveIntensity = 0.85 + 0.3 * pulse + hot;
    rig.sp.sword.material.opacity = 0.38 + 0.14 * pulse + 0.4 * hot;
    rig.sp.eyeL.material.opacity = rig.sp.eyeR.material.opacity = 0.5 + 0.2 * pulse;
  };
  return b.bake();
}

/* ---------------- piezas auxiliares (cajas redondeadas, prismas, huesos, aletas) ---------------- */
function RB(w, h, d, r = 0.03) {
  r = Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002);
  const x = w / 2 - r, y = h / 2 - r, s = new THREE.Shape(), k = Math.min(x, y) * 0.5;
  s.moveTo(-x + k, -y); s.lineTo(x - k, -y); s.quadraticCurveTo(x, -y, x, -y + k); s.lineTo(x, y - k); s.quadraticCurveTo(x, y, x - k, y);
  s.lineTo(-x + k, y); s.quadraticCurveTo(-x, y, -x, y - k); s.lineTo(-x, -y + k); s.quadraticCurveTo(-x, -y, -x + k, -y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(d - 2 * r) / 2); return g;
}
// perfil lateral [[z, y], ...] extruido a lo ancho (eje x), centrado
function prism(pts, width, bevel = 0.012) {
  const s = new THREE.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: width - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 });
  g.translate(0, 0, -(width - 2 * bevel) / 2); g.rotateY(-PI / 2); return g;
}
function boneG(len, r) {
  const parts = [cyl(r * 0.78, len, 10)];
  for (const e of [1, -1]) for (const k of [1, -1]) { const s = SPH.clone(); s.scale(r * 1.12, r * 1.05, r * 1.12); s.translate(k * r * 0.62, e * len / 2, 0); parts.push(s); }
  return mergeGeometries(parts.map(g => g.index ? g.toNonIndexed() : g));
}
function finG(h, len, th = 0.04) {
  const s = new THREE.Shape(); s.moveTo(len / 2, 0); s.quadraticCurveTo(len * 0.1, h * 0.95, -len * 0.5, h); s.quadraticCurveTo(-len * 0.18, h * 0.4, -len / 2, 0); s.lineTo(len / 2, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: th * 0.4, bevelEnabled: true, bevelThickness: th * 0.3, bevelSize: th * 0.3, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -th * 0.2); g.rotateY(-PI / 2); return g;
}
function cbox(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dm = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dm[f][0], uv.getY(k) * dm[f][1]); }
  return g;
}
function starG(R, depth) {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, r = i % 2 ? R * 0.45 : R; i ? s.lineTo(Math.sin(a) * r, Math.cos(a) * r) : s.moveTo(Math.sin(a) * r, Math.cos(a) * r); } s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
}
const EUL = (x, y, z, o = 'XYZ') => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, o));

/* =====================================================================
   ROGUE — guerrero de la máscara de piedra
   ===================================================================== */
function buildRogue() {
  const b = new Blueprint();
  b.group('all', 'root').group('legL', 'all', [0.135, 0.24, 0]).group('legR', 'all', [-0.135, 0.24, 0])
    .group('torso', 'all', [0, 0.24, 0]).group('head', 'torso', [0, 0.6, 0])
    .group('armL', 'torso', [0.3, 0.53, 0]).group('armR', 'torso', [-0.31, 0.53, 0]);
  for (const s of [1, -1]) {
    const L = s > 0 ? 'legL' : 'legR';
    b.add(L, 'pants', cyl(0.105, 0.14, 20), { local: true, p: [0, -0.05, 0] });
    b.add(L, 'boot', RB(0.21, 0.13, 0.3, 0.05), { local: true, p: [0, -0.175, 0.04] });
    b.add(L, 'gold', RB(0.225, 0.045, 0.2, 0.02), { local: true, p: [0, -0.115, 0.0] });
    b.add(L, 'bootDark', RB(0.215, 0.03, 0.31, 0.012), { local: true, p: [0, -0.228, 0.04] });
  }
  // túnica con faldones y ribete dorado
  b.add('torso', 'tunic', lathe([[0.31, 0.2], [0.32, 0.29], [0.285, 0.4], [0.27, 0.5], [0.24, 0.56], [0.12, 0.62]]));
  b.add('torso', 'gold', torus(0.312, 0.026), { p: [0, 0.21, 0], r: [PI / 2, 0, 0] });
  b.add('torso', 'pants', new THREE.CircleGeometry(0.3, 24), { p: [0, 0.205, 0], r: [PI / 2, 0, 0] });
  const tab = (k) => { const S = new THREE.Shape(); S.moveTo(-0.085 * k, 0.13); S.lineTo(0.085 * k, 0.13); S.lineTo(0.085 * k, -0.07 * k); S.lineTo(0, -0.14 * k); S.lineTo(-0.085 * k, -0.07 * k); S.lineTo(-0.085 * k, 0.13); return S; };
  b.add('torso', 'gold', new THREE.ExtrudeGeometry(tab(1.18), { depth: 0.02, bevelEnabled: false }), { p: [0, 0.27, 0.285], r: [-0.1, 0, 0] });
  b.add('torso', 'teal', new THREE.ExtrudeGeometry(tab(1), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 }), { p: [0, 0.272, 0.3], r: [-0.1, 0, 0] });
  for (const s of [1, -1]) b.add('torso', 'gold', sweep([[s * 0.16, 0.36, 0.25], [s * 0.19, 0.28, 0.255], [s * 0.2, 0.215, 0.245]], [0.016, 0.016, 0.016], 6, 8));
  // cinturón con hebilla redonda y correa cruzada con hebilla cuadrada
  b.add('torso', 'leather', torus(0.272, 0.045), { p: [0, 0.4, 0], r: [PI / 2, 0, 0], s: [1, 1, 1.2] });
  b.add('torso', 'gold', torus(0.062, 0.024, PI * 2, 24), { p: [0, 0.4, 0.305] });
  b.add('torso', 'leather', cyl(0.04, 0.03, 16), { p: [0, 0.4, 0.3], r: [PI / 2, 0, 0] });
  b.add('torso', 'leather', torus(0.262, 0.036), { p: [0, 0.49, 0], q: EUL(PI / 2 - 0.08, 0, 0.66, 'ZXY'), s: [1, 1, 1.5] });
  const bk = new THREE.Shape(); bk.moveTo(-0.055, -0.048); bk.lineTo(0.055, -0.048); bk.lineTo(0.055, 0.048); bk.lineTo(-0.055, 0.048); bk.lineTo(-0.055, -0.048);
  const hole = new THREE.Path(); hole.moveTo(-0.028, -0.022); hole.lineTo(-0.028, 0.022); hole.lineTo(0.028, 0.022); hole.lineTo(0.028, -0.022); hole.lineTo(-0.028, -0.022); bk.holes.push(hole);
  b.add('torso', 'gold', new THREE.ExtrudeGeometry(bk, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 }), { p: [0.035, 0.5, 0.262], r: [-0.12, 0.12, 0.66] });
  // bufanda / capucha
  b.add('torso', 'teal', torus(0.185, 0.085), { p: [0, 0.6, 0.015], r: [PI / 2 + 0.16, 0, 0], s: [1.08, 1, 1.05] });
  b.add('torso', 'teal', SPH, { p: [0, 0.6, -0.14], s: [0.2, 0.12, 0.13] });
  b.add('torso', 'tealDark', sweep([[0.02, 0.58, 0.2], [0.1, 0.53, 0.235], [0.16, 0.5, 0.21]], [0.05, 0.04, 0.015], 8, 10));
  // hombreras con ribete y remaches dorados
  for (const s of [1, -1]) {
    b.add('torso', 'tunic', SPH, { p: [s * 0.325, 0.57, 0], s: [0.17, 0.115, 0.185], r: [0, 0, s * -0.3] });
    b.add('torso', 'gold', torus(0.158, 0.026, PI * 2, 30), { p: [s * 0.345, 0.535, 0], q: EUL(PI / 2, 0, s * -0.3, 'ZXY'), s: [1, 1.14, 1] });
    b.add('torso', 'gold', cyl(0.07, 0.045, 22), { p: [s * 0.25, 0.615, 0.135], r: [PI / 2 - 0.5, 0, 0] });
    b.add('torso', 'goldDark', cyl(0.04, 0.05, 18), { p: [s * 0.25, 0.618, 0.14], r: [PI / 2 - 0.5, 0, 0] });
  }
  // brazo izquierdo y escudo
  b.add('armL', 'tunic', sweep([[0, 0, 0], [0.06, -0.09, 0.04], [0.09, -0.17, 0.09]], [0.08, 0.07, 0.062], 12, 10), { local: true });
  b.add('armL', 'leather', SPH, { local: true, p: [0.1, -0.22, 0.11], s: 0.078 });
  const sh = (k) => { const S = new THREE.Shape(); S.moveTo(0, 0.24 * k); S.lineTo(0.06 * k, 0.3 * k); S.lineTo(0.2 * k, 0.2 * k); S.lineTo(0.2 * k, -0.08 * k); S.lineTo(0, -0.36 * k); S.lineTo(-0.2 * k, -0.08 * k); S.lineTo(-0.2 * k, 0.2 * k); S.lineTo(-0.06 * k, 0.3 * k); S.lineTo(0, 0.24 * k); return S; };
  const SP = [0.2, -0.2, 0.17], shieldQ = EUL(0.04, 0.7, -0.06);
  const shAdd = (mat, geom, off) => { const o = new V3(...off).applyQuaternion(shieldQ); b.add('armL', mat, geom, { local: true, p: [SP[0] + o.x, SP[1] + o.y, SP[2] + o.z], q: shieldQ }); };
  shAdd('gold', new THREE.ExtrudeGeometry(sh(1), { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }), [0, 0, 0]);
  shAdd('shieldIn', new THREE.ExtrudeGeometry(sh(0.74), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 }), [0, -0.01, 0.045]);
  const spiral = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * PI * 3.4 + 1, r = 0.014 + i / 30 * 0.1; spiral.push([Math.cos(a) * r, Math.sin(a) * r - 0.02, 0.082]); }
  shAdd('rune', sweep(spiral, [0.014, 0.02, 0.02, 0.014], 6, 70), [0, 0, 0]);
  // brazo derecho: guantelete de piedra con grietas rúnicas
  b.add('armR', 'tunic', SPH, { local: true, p: [-0.02, -0.03, 0], s: [0.09, 0.085, 0.09] });
  b.add('armR', 'stone', DODE, { local: true, p: [-0.07, -0.15, 0.03], r: [0.3, 0.5, 0.2], s: [0.125, 0.13, 0.125], flat: true });
  b.add('armR', 'stoneLight', RB(0.25, 0.22, 0.25, 0.05), { local: true, p: [-0.1, -0.3, 0.07], r: [0.15, 0.2, 0.1], flat: true });
  for (let i = 0; i < 3; i++) b.add('armR', 'stone', RB(0.075, 0.1, 0.09, 0.025), { local: true, p: [-0.175 + i * 0.078, -0.35, 0.2], r: [0.3, 0, 0], flat: true });
  b.add('armR', 'stone', RB(0.08, 0.09, 0.11, 0.025), { local: true, p: [0.035, -0.29, 0.14], r: [0.2, -0.5, 0.2], flat: true });
  b.add('armR', 'stoneDark', DODE, { local: true, p: [-0.16, -0.19, -0.02], r: [1, 0.3, 0.5], s: [0.07, 0.06, 0.07], flat: true });
  const ZF = 0.202;
  b.add('armR', 'rune', sweep([[-0.03, -0.06, 0.1], [-0.08, -0.12, 0.13], [-0.05, -0.18, 0.16], [-0.1, -0.215, ZF], [-0.06, -0.26, ZF + 0.005]], [0.012, 0.016, 0.016, 0.016, 0.012], 6, 24), { local: true });
  const sp2 = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * PI * 2.6, r = 0.012 + i / 20 * 0.055; sp2.push([-0.1 + Math.cos(a) * r, -0.3 + Math.sin(a) * r, ZF + 0.004]); }
  b.add('armR', 'rune', sweep(sp2, [0.01, 0.014, 0.014, 0.01], 6, 44), { local: true });
  b.add('armR', 'rune', sweep([[-0.2, -0.13, 0.03], [-0.235, -0.2, 0.05], [-0.232, -0.3, 0.08], [-0.2, -0.36, 0.12]], [0.01, 0.014, 0.014, 0.01], 6, 14), { local: true });
  b.sprite('fist', 'armR', [-0.1, -0.27, 0.2], 0x3dffd0, 0.4, 0.4, 0.4, true);
  // cabeza: piel, orejas, máscara, pelo en mechones gruesos
  b.add('head', 'skin', SPH, { p: [0, 0.87, 0], s: [0.265, 0.26, 0.25] });
  for (const s of [1, -1]) { b.add('head', 'skin', SPH, { p: [s * 0.268, 0.83, 0.0], s: [0.055, 0.08, 0.065] }); b.add('head', 'skinDark', SPH, { p: [s * 0.29, 0.83, 0.01], s: [0.025, 0.045, 0.035] }); }
  const MZ = 0.268;
  b.add('head', 'mask', RB(0.39, 0.47, 0.11, 0.045), { p: [0, 0.84, 0.205] });
  b.add('head', 'crack', sweep([[0.05, 1.07, MZ], [0.005, 0.98, MZ], [0.05, 0.9, MZ], [0.0, 0.83, MZ], [0.04, 0.75, MZ], [0.0, 0.61, MZ]], [0.004, 0.01, 0.009, 0.011, 0.009, 0.004], 5, 30));
  b.add('head', 'crack', sweep([[0.05, 0.9, MZ], [0.1, 0.93, MZ], [0.135, 0.99, MZ]], [0.008, 0.006, 0.003], 5, 10));
  b.add('head', 'crack', sweep([[0.0, 0.83, MZ], [-0.06, 0.77, MZ], [-0.085, 0.7, MZ]], [0.007, 0.005, 0.003], 5, 10));
  b.add('head', 'crack', sweep([[-0.19, 0.95, MZ], [-0.15, 0.93, MZ], [-0.13, 0.9, MZ]], [0.003, 0.005, 0.002], 5, 8));
  for (const s of [1, -1]) {
    b.add('head', 'eyeLine', eyeGeo(s, 0.84), { p: [s * 0.1, 0.865, MZ + 0.004] });
    b.add('head', 'eyeW', eyeGeo(s, 0.68), { p: [s * 0.1, 0.863, MZ + 0.008] });
    b.sprite('eye' + (s > 0 ? 'L' : 'R'), 'head', [s * 0.1, 0.865, MZ + 0.05], 0xfff2d0, 0.22, 0.15, 0.45);
  }
  b.add('head', 'hair', SPH, { p: [0, 0.95, -0.05], s: [0.3, 0.26, 0.29] });
  b.add('head', 'hair', SPH, { p: [0, 0.82, -0.13], s: [0.275, 0.24, 0.2] });
  const lock = (pts, r) => b.add('head', 'hair', sweep(pts.map(p => [p[0], 1.02 + (p[1] - 1.02) * 0.8, p[2]]), [r * 0.78, r * 0.85, r * 0.6, 0.01], 10, 16));
  lock([[-0.08, 1.12, 0.1], [0.04, 1.2, 0.22], [0.2, 1.17, 0.27], [0.3, 1.08, 0.24]], 0.12);       // flequillo hacia su izquierda
  lock([[0.0, 1.13, 0.08], [-0.12, 1.19, 0.2], [-0.25, 1.14, 0.25], [-0.33, 1.04, 0.2]], 0.105);    // mechón derecho
  lock([[0.1, 1.14, 0.0], [0.2, 1.27, 0.04], [0.33, 1.3, 0.02], [0.42, 1.25, -0.02]], 0.12);       // punta alta izquierda
  lock([[-0.1, 1.14, 0.0], [-0.2, 1.24, 0.0], [-0.34, 1.24, -0.03], [-0.43, 1.16, -0.06]], 0.115);  // punta alta derecha
  lock([[0.0, 1.16, -0.02], [0.02, 1.3, -0.04], [0.1, 1.38, -0.1], [0.2, 1.4, -0.16]], 0.12);       // tupé central
  lock([[0.18, 1.02, -0.05], [0.32, 1.05, -0.1], [0.4, 1.0, -0.18], [0.43, 0.92, -0.24]], 0.11);
  lock([[-0.18, 1.02, -0.05], [-0.32, 1.02, -0.12], [-0.4, 0.95, -0.2], [-0.42, 0.86, -0.25]], 0.11);
  lock([[0.0, 1.1, -0.18], [0.0, 1.14, -0.32], [0.03, 1.08, -0.42], [0.05, 0.98, -0.47]], 0.13);
  lock([[0.12, 0.95, -0.22], [0.16, 0.92, -0.35], [0.14, 0.82, -0.42], [0.1, 0.72, -0.42]], 0.11);
  lock([[-0.12, 0.95, -0.22], [-0.16, 0.9, -0.35], [-0.13, 0.8, -0.41], [-0.08, 0.7, -0.4]], 0.11);
  b.mats = {
    tunic: std(0x34447e, { roughness: 0.55, side: THREE.DoubleSide }), shieldIn: std(0x2c3a74, { roughness: 0.5 }), pants: std(0x25213e, { roughness: 0.6, side: THREE.DoubleSide }),
    boot: std(0x54362c, { roughness: 0.6 }), bootDark: std(0x2e1d1a, { roughness: 0.7 }), leather: std(0x73442e, { roughness: 0.6 }),
    teal: std(0x2f7388, { roughness: 0.6 }), tealDark: std(0x245c6e, { roughness: 0.6 }), gold, goldDark: std(0xc98212, { roughness: 0.4, metalness: 0.3 }),
    skin: std(0xf4a66f, { roughness: 0.6 }), skinDark: std(0xd9824e, { roughness: 0.6 }), mask: std(0xeadfc8, { roughness: 0.78 }), crack: std(0x3a302c, { roughness: 0.9 }),
    hair: std(0x52302f, { roughness: 0.5 }), stone: std(0x6f6a62, { roughness: 0.9 }), stoneLight: std(0x8a8479, { roughness: 0.9 }), stoneDark: std(0x55514b, { roughness: 0.9 }),
    rune: basic(0x45f5cf), eyeW: basic(0xfffbe8, { side: THREE.DoubleSide }), eyeLine: basic(0x2c2424, { side: THREE.DoubleSide }),
  };
  b.height = 1.5; b.modelScale = 0.92; b.durations = { attack: 0.5, super: 0.85 };
  b.animate = (rig, t, st) => {
    const g = rig.g, w = st.walk, sn = Math.sin(rig.walkT * 11);
    let punch = Math.sin(t * 1.6) * 0.05, shield = 0, twist = 0, lean = 0, bob = Math.abs(sn) * 0.04 * w, hot = 0;
    if (st.atk >= 0) {
      const a = st.atk;
      punch = kf(a, [[0, 0], [0.22, 0.75], [0.4, -1.65], [0.6, -1.4], [1, 0]]);
      twist = kf(a, [[0, 0], [0.22, 0.5], [0.4, -0.55], [1, 0]]);
      lean = kf(a, [[0, 0], [0.22, -0.1], [0.4, 0.28], [1, 0]]);
      hot = kf(a, [[0.15, 0], [0.4, 1], [0.9, 0]]);
    }
    if (st.sup >= 0) {
      const a = st.sup;
      shield = kf(a, [[0, 0], [0.2, 1], [0.5, 1], [0.75, 0.3], [1, 0]]);
      punch = kf(a, [[0, 0], [0.4, 0.9], [0.58, -1.8], [0.8, -1.5], [1, 0]]);
      twist = kf(a, [[0, 0], [0.2, -0.3], [0.4, 0.55], [0.58, -0.6], [1, 0]]);
      lean = kf(a, [[0, 0], [0.4, -0.12], [0.58, 0.32], [1, 0]]);
      hot = kf(a, [[0, 0], [0.4, 1], [0.7, 1], [1, 0]]) * 1.5;
    }
    if (st.cheer > 0) { punch = -2.6 + Math.sin(t * 12) * 0.2; bob += Math.abs(Math.sin(t * 8)) * 0.1; }
    g.all.position.y = bob;
    g.legL.rotation.x = sn * 0.7 * w; g.legR.rotation.x = -sn * 0.7 * w;
    const br = Math.sin(t * 2.3) * 0.012;
    g.torso.scale.set(1 + br, 1 - br, 1 + br);
    g.torso.rotation.set(lean + w * 0.07, twist, sn * 0.06 * w);
    g.head.rotation.set(Math.sin(t * 1.5) * 0.03 - lean * 0.4, -twist * 0.6 + Math.sin(t * 0.7) * 0.05, -sn * 0.04 * w);
    g.armR.rotation.set(punch - sn * 0.5 * w, 0, 0);
    g.armL.rotation.set(-shield * 1.15 + sn * 0.35 * w, -shield * 0.7, 0);
    const pulse = 0.5 + 0.5 * Math.sin(t * 3);
    rig.mats.rune.color.setRGB(0.25 + 0.3 * hot, 0.9 + 0.1 * pulse, 0.78 + 0.1 * pulse, THREE.SRGBColorSpace);
    rig.sp.fist.material.opacity = 0.3 + 0.12 * pulse + 0.5 * Math.min(1, hot);
    rig.sp.fist.scale.setScalar(0.4 + 0.3 * Math.min(1.5, hot));
    rig.sp.eyeL.material.opacity = rig.sp.eyeR.material.opacity = 0.4 + 0.15 * pulse + 0.3 * Math.min(1, hot);
  };
  return b.bake();
}

/* =====================================================================
   OSKO — esqueleto con astas espectrales
   ===================================================================== */
function buildOsko() {
  const b = new Blueprint();
  b.group('all', 'root').group('legL', 'all', [0.14, 0.4, 0]).group('legR', 'all', [-0.14, 0.4, 0])
    .group('torso', 'all', [0, 0.4, 0]).group('head', 'torso', [0, 0.82, 0]).group('jaw', 'head', [0, 0.93, 0.12]).group('antlers', 'head', [0, 1.2, 0])
    .group('armL', 'torso', [0.33, 0.74, 0]).group('armR', 'torso', [-0.33, 0.74, 0]);
  for (const s of [1, -1]) {
    const L = s > 0 ? 'legL' : 'legR', A = s > 0 ? 'armL' : 'armR';
    b.add(L, 'dark', SPH, { local: true, p: [0, 0, 0], s: 0.075 });
    b.add(L, 'bone', boneG(0.1, 0.045), { local: true, p: [0, -0.1, 0] });
    b.add(L, 'dark', SPH, { local: true, p: [0, -0.19, 0.01], s: 0.062 });
    b.add(L, 'ghost', torus(0.06, 0.022, PI * 2, 16), { local: true, p: [0, -0.19, 0.01], r: [PI / 2, 0, 0] });
    b.add(L, 'bone', boneG(0.07, 0.048), { local: true, p: [0, -0.265, 0.01] });
    b.add(L, 'bone', SPH, { local: true, p: [0, -0.345, 0.05], s: [0.115, 0.06, 0.15] });
    for (const k of [-1, 1]) b.add(L, 'bone', SPH, { local: true, p: [k * 0.05, -0.35, 0.17], s: [0.055, 0.05, 0.065] });
    // brazo: húmero, codo oscuro, antebrazo, muñeca y mano con dedos
    b.add('torso', 'dark', SPH, { p: [s * 0.33, 0.74, 0], s: 0.095 });
    b.add(A, 'bone', boneG(0.1, 0.042), { local: true, p: [s * 0.035, -0.115, 0.0], r: [0, 0, s * 0.28] });
    b.add(A, 'dark', SPH, { local: true, p: [s * 0.065, -0.2, 0.01], s: 0.056 });
    b.add(A, 'ghost', torus(0.055, 0.02, PI * 2, 16), { local: true, p: [s * 0.065, -0.2, 0.01], r: [PI / 2, 0, 0] });
    b.add(A, 'bone', boneG(0.075, 0.04), { local: true, p: [s * 0.08, -0.275, 0.03], r: [0.2, 0, s * 0.1] });
    b.add(A, 'dark', cyl(0.05, 0.04, 12), { local: true, p: [s * 0.088, -0.335, 0.045] });
    b.add(A, 'bone', SPH, { local: true, p: [s * 0.09, -0.39, 0.055], s: [0.075, 0.062, 0.07] });
    for (const k of [-1, 0, 1]) b.add(A, 'bone', SPH, { local: true, p: [s * 0.09 + k * 0.045, -0.435, 0.07], s: [0.027, 0.04, 0.03] });
    b.add(A, 'bone', SPH, { local: true, p: [s * 0.09 - s * 0.07, -0.395, 0.08], s: [0.028, 0.036, 0.03] });
  }
  // pelvis, columna, costillar con esternón en doble cruz
  b.add('torso', 'dark', SPH, { p: [0, 0.43, 0], s: [0.22, 0.1, 0.15] });
  b.add('torso', 'dark', new THREE.ConeGeometry(0.11, 0.14, 10), { p: [0, 0.35, 0.02], r: [PI, 0, 0], s: [1, 1, 0.8] });
  b.add('torso', 'bone', torus(0.2, 0.03, PI * 2, 30), { p: [0, 0.455, 0], r: [PI / 2, 0, 0], s: [1, 0.72, 1] });
  b.add('torso', 'dark', cyl(0.045, 0.36, 10), { p: [0, 0.6, -0.06] });
  [[0.52, 0.2, 0.034], [0.6, 0.235, 0.038], [0.69, 0.225, 0.038]].forEach(([y, r, t]) => b.add('torso', 'bone', torus(r, t, PI * 2, 32), { p: [0, y, 0], r: [PI / 2, 0, 0], s: [1, 0.78, 1] }));
  b.add('torso', 'ghost', SPH, { p: [0, 0.6, 0], s: [0.13, 0.14, 0.1] });
  b.sprite('core', 'torso', [0, 0.6, 0.05], 0x3dffa8, 0.7, 0.7, 0.45);
  b.add('torso', 'bone', RB(0.07, 0.3, 0.06, 0.02), { p: [0, 0.61, 0.185] });
  b.add('torso', 'bone', RB(0.2, 0.07, 0.06, 0.02), { p: [0, 0.675, 0.185] });
  b.add('torso', 'bone', RB(0.17, 0.065, 0.06, 0.02), { p: [0, 0.55, 0.185] });
  // llama espectral en el cuello, con jirones
  b.add('torso', 'ghost', torus(0.17, 0.065, PI * 2, 24), { p: [0, 0.82, 0.0], r: [PI / 2, 0, 0] });
  b.add('torso', 'ghost', sweep([[-0.15, 0.82, 0.05], [-0.3, 0.86, -0.02], [-0.42, 0.94, -0.1], [-0.46, 1.03, -0.14]], [0.06, 0.055, 0.035, 0.008], 8, 14));
  b.add('torso', 'ghost', sweep([[0.12, 0.8, -0.1], [0.24, 0.76, -0.2], [0.36, 0.79, -0.26], [0.4, 0.86, -0.28]], [0.055, 0.045, 0.03, 0.006], 8, 14));
  // cráneo: casco oscuro, hocico largo, mandíbula con dientes
  b.add('head', 'dark', SPH, { p: [0, 1.06, -0.02], s: [0.285, 0.25, 0.28] });
  b.add('head', 'dark', sweep([[-0.27, 1.22, 0.12], [-0.12, 1.165, 0.24], [0, 1.12, 0.27], [0.12, 1.165, 0.24], [0.27, 1.22, 0.12]], [0.045, 0.055, 0.06, 0.055, 0.045], 8, 16));
  b.add('head', 'bone', sweep([[0, 0.99, 0.12], [0, 0.985, 0.28], [0, 0.98, 0.44], [0, 0.98, 0.52]], [0.13, 0.135, 0.11, 0.085], 16, 20), { s: [1, 0.72, 1], p: [0, 0.277, 0] });
  b.add('head', 'bone', SPH, { p: [0, 0.985, 0.52], s: [0.1, 0.07, 0.065] });
  for (const s of [1, -1]) {
    b.add('head', 'dark', SPH, { p: [s * 0.04, 1.025, 0.575], s: [0.018, 0.014, 0.012] });
    b.add('head', 'socket', SPH, { p: [s * 0.15, 1.1, 0.215], s: [0.09, 0.085, 0.05] });
    b.add('head', 'eye', SPH, { p: [s * 0.15, 1.1, 0.24], s: [0.066, 0.064, 0.04] });
    b.sprite('eye' + (s > 0 ? 'L' : 'R'), 'head', [s * 0.15, 1.1, 0.31], 0x7dffc8, 0.3, 0.26, 0.6);
    // cuernecillos oscuros
    b.add('head', 'dark', sweep([[s * 0.24, 1.08, -0.02], [s * 0.36, 1.1, -0.03], [s * 0.43, 1.17, -0.03]], [0.06, 0.05, 0.012], 8, 12));
    // astas espectrales ramificadas
    b.add('antlers', 'ghost', sweep([[s * 0.12, 1.24, 0], [s * 0.2, 1.38, 0.01], [s * 0.34, 1.46, 0], [s * 0.36, 1.6, 0], [s * 0.3, 1.7, 0]], [0.065, 0.058, 0.052, 0.04, 0.012], 10, 24));
    b.add('antlers', 'ghost', sweep([[s * 0.2, 1.38, 0.01], [s * 0.12, 1.5, 0.01], [s * 0.15, 1.62, 0]], [0.045, 0.038, 0.012], 8, 12));
    b.add('antlers', 'ghost', sweep([[s * 0.34, 1.46, 0], [s * 0.47, 1.48, 0], [s * 0.53, 1.58, 0]], [0.042, 0.036, 0.012], 8, 12));
    b.add('antlers', 'ghost', sweep([[s * 0.36, 1.6, 0], [s * 0.44, 1.66, 0], [s * 0.46, 1.74, 0]], [0.03, 0.026, 0.008], 8, 10));
    b.sprite('ant' + (s > 0 ? 'L' : 'R'), 'antlers', [s * 0.3, 1.5, 0], 0x3dffa8, 0.7, 0.75, 0.4);
    // dientes superiores (laterales)
    for (let i = 0; i < 3; i++) b.add('head', 'white', new THREE.ConeGeometry(0.026, 0.065, 6), { p: [s * (0.11 - i * 0.012), 0.905 + i * 0.004, 0.28 + i * 0.075], r: [PI, 0, 0] });
    for (let i = 0; i < 3; i++) b.add('jaw', 'white', new THREE.ConeGeometry(0.022, 0.05, 6), { p: [s * (0.095 - i * 0.012), 0.885, 0.25 + i * 0.07] });
  }
  for (const k of [-1, 1]) b.add('head', 'white', new THREE.ConeGeometry(0.026, 0.06, 6), { p: [k * 0.04, 0.905, 0.52], r: [PI, 0, 0] });
  b.add('head', 'mouth', sweep([[0, 0.94, 0.1], [0, 0.93, 0.3], [0, 0.925, 0.44]], [0.12, 0.105, 0.07], 10, 10));
  b.add('jaw', 'bone', sweep([[0, 0.91, 0.02], [0, 0.865, 0.2], [0, 0.85, 0.36], [0, 0.85, 0.43]], [0.135, 0.115, 0.085, 0.055], 14, 16), { s: [1, 0.55, 1], p: [0, 0.4, 0] });
  b.mats = {
    bone: std(0xdccdbb, { roughness: 0.6 }), dark: std(0x2d2836, { roughness: 0.55 }), white: std(0xf7f1e6), socket: std(0x16121c), mouth: std(0x1d1622),
    ghost: () => new THREE.MeshBasicMaterial({ color: 0x62ffbc, transparent: true, opacity: 0.82, depthWrite: false }), eye: basic(0xe8fff2),
  };
  b.noShadow = ['ghost'];
  b.height = 1.85; b.modelScale = 0.78; b.durations = { attack: 0.5, super: 0.9 };
  b.animate = (rig, t, st) => {
    const g = rig.g, w = st.walk, sn = Math.sin(rig.walkT * 11);
    let thr = Math.sin(t * 1.5) * 0.06, both = 0, twist = 0, lean = 0, bob = Math.abs(sn) * 0.04 * w, hot = 0;
    if (st.atk >= 0) { const a = st.atk; thr = kf(a, [[0, 0], [0.22, 1.0], [0.38, -1.9], [0.6, -1.5], [1, 0]]); twist = kf(a, [[0, 0], [0.22, 0.45], [0.38, -0.5], [1, 0]]); lean = kf(a, [[0, 0], [0.38, 0.2], [1, 0]]); }
    if (st.sup >= 0) { const a = st.sup; both = kf(a, [[0, 0], [0.25, 1], [0.6, 1], [1, 0]]); lean = kf(a, [[0, 0], [0.25, -0.2], [0.4, 0.25], [1, 0]]); hot = both; }
    if (st.cheer > 0) { both = 0.9 + Math.sin(t * 12) * 0.1; bob += Math.abs(Math.sin(t * 8)) * 0.1; }
    g.all.position.y = bob;
    g.legL.rotation.x = sn * 0.7 * w; g.legR.rotation.x = -sn * 0.7 * w;
    g.torso.rotation.set(lean + w * 0.08, twist, sn * 0.06 * w);
    g.jaw.rotation.x = 0.16 + Math.sin(t * 2) * 0.03 + (st.atk >= 0 ? kf(st.atk, [[0, 0], [0.3, 0.3], [0.45, -0.1], [1, 0]]) : 0) + both * 0.3;
    g.head.rotation.set(Math.sin(t * 1.6) * 0.04 - lean * 0.4, -twist * 0.6, Math.sin(t * 1.1) * 0.03);
    g.armR.rotation.set(thr - both * 2.6 - sn * 0.5 * w, 0, -both * 0.3);
    g.armL.rotation.set(-both * 2.6 + sn * 0.5 * w, 0, both * 0.3);
    const pulse = 0.5 + 0.5 * Math.sin(t * 3);
    g.antlers.scale.setScalar(1 + 0.03 * pulse + 0.25 * hot);
    rig.mats.ghost.opacity = 0.7 + 0.15 * pulse;
    rig.sp.core.material.opacity = 0.35 + 0.15 * pulse + 0.4 * hot;
    rig.sp.antL.material.opacity = rig.sp.antR.material.opacity = 0.3 + 0.12 * pulse + 0.5 * hot;
  };
  return b.bake();
}

/* =====================================================================
   GLOOP — alienígena en traje robot
   ===================================================================== */
function buildTanko() {
  const b = new Blueprint();
  b.group('all', 'root').group('hull', 'all', [0, 0.22, 0]).group('turret', 'hull', [0, 0.46, 0]).group('cannon', 'turret', [0, 0.57, 0.28]).group('pingu', 'turret', [0, 0.68, -0.1]);
  const WZ = [-0.3, 0, 0.3];
  // orugas: perfil de estadio con tacos y ruedas con buje
  const trackProfile = []; for (let i = 0; i <= 10; i++) { const a = -PI / 2 + i / 10 * PI; trackProfile.push([0.36 + Math.cos(a) * 0.13, 0.13 + Math.sin(a) * 0.13]); } for (let i = 0; i <= 10; i++) { const a = PI / 2 + i / 10 * PI; trackProfile.push([-0.36 + Math.cos(a) * 0.13, 0.13 + Math.sin(a) * 0.13]); }
  for (const s of [1, -1]) {
    b.add('all', 'track', prism(trackProfile, 0.22, 0.01), { p: [s * 0.385, 0, 0] });
    for (let i = -4; i <= 4; i++) { b.add('all', 'tread', RB(0.235, 0.022, 0.05, 0.008), { p: [s * 0.385, 0.262, i * 0.088] }); b.add('all', 'tread', RB(0.235, 0.022, 0.05, 0.008), { p: [s * 0.385, 0.0, i * 0.088] }); }
    for (const e of [1, -1]) for (const a of [-0.7, 0, 0.7]) b.add('all', 'tread', RB(0.235, 0.05, 0.022, 0.008), { p: [s * 0.385, 0.13 + Math.sin(a) * 0.132, e * (0.36 + Math.cos(a) * 0.132)], r: [e * -a, 0, 0] });
    WZ.forEach((z, i) => {
      const n = 'w' + (s > 0 ? 'l' : 'r') + i; b.group(n, 'all', [s * 0.5, 0.13, z]);
      b.add(n, 'wheel', cyl(0.095, 0.03, 18), { local: true, r: [0, 0, PI / 2] });
      b.add(n, 'wheelDark', cyl(0.06, 0.04, 14), { local: true, r: [0, 0, PI / 2] });
      b.add(n, 'wheel', cyl(0.028, 0.05, 10), { local: true, r: [0, 0, PI / 2] });
      for (let k = 0; k < 4; k++) b.add(n, 'wheel', SPH, { local: true, p: [s * 0.02, Math.sin(k * PI / 2 + 0.8) * 0.045, Math.cos(k * PI / 2 + 0.8) * 0.045], s: 0.011 });
    });
    // guardabarros y faros
    b.add('hull', 'camo', prism([[0.52, 0.275], [0.44, 0.33], [-0.5, 0.33], [-0.52, 0.275]], 0.27, 0.012), { p: [s * 0.385, 0, 0] });
    b.add('hull', 'gun', RB(0.15, 0.1, 0.05, 0.02), { p: [s * 0.3, 0.37, 0.5], r: [-0.5, 0, 0] });
    b.add('hull', 'light', RB(0.11, 0.065, 0.03, 0.012), { p: [s * 0.3, 0.375, 0.522], r: [-0.5, 0, 0] });
    b.sprite('lamp' + (s > 0 ? 'L' : 'R'), 'hull', [s * 0.3, 0.38, 0.57], 0xbfd8ff, 0.34, 0.28, 0.55);
    // estrella a cada lado de la torreta
    b.add('turret', 'gun', RB(0.03, 0.15, 0.17, 0.012), { p: [s * 0.275, 0.575, 0.0] });
    b.add('turret', 'starm', starG(0.055, 0.02), { p: [s * 0.285, 0.575, 0.0], r: [0, s * PI / 2, 0] });
  }
  // casco: cuña delantera, cubierta y trasera
  b.add('hull', 'camo', prism([[0.56, 0.3], [0.5, 0.22], [-0.5, 0.22], [-0.52, 0.34], [-0.46, 0.45], [0.3, 0.45]], 0.56, 0.015));
  b.add('hull', 'gun', RB(0.4, 0.1, 0.03, 0.012), { p: [0, 0.345, -0.52] });
  for (const k of [-1, 0, 1]) b.add('hull', 'track', RB(0.36, 0.014, 0.035, 0.005), { p: [0, 0.345 + k * 0.028, -0.525] });
  // torreta con frente inclinado
  b.add('turret', 'camo', prism([[0.3, 0.47], [0.34, 0.56], [0.24, 0.7], [-0.26, 0.7], [-0.3, 0.47]], 0.5, 0.015));
  b.add('turret', 'seat', RB(0.42, 0.34, 0.08, 0.035), { p: [0, 0.83, -0.33], r: [-0.14, 0, 0] });
  // cañón grueso con boca ancha
  b.add('cannon', 'gun', RB(0.26, 0.2, 0.1, 0.04), { p: [0, 0.585, 0.32] });
  b.add('cannon', 'gunLight', cyl(0.085, 0.36, 20), { p: [0, 0.585, 0.52], r: [PI / 2, 0, 0] });
  b.add('cannon', 'gun', cyl(0.12, 0.15, 22), { p: [0, 0.585, 0.75], r: [PI / 2, 0, 0] });
  b.add('cannon', 'gunLight', torus(0.118, 0.018, PI * 2, 24), { p: [0, 0.585, 0.825] });
  b.add('cannon', 'black', cyl(0.085, 0.02, 20), { p: [0, 0.585, 0.822], r: [PI / 2, 0, 0] });
  b.sprite('muzzle', 'cannon', [0, 0.585, 0.9], 0xffb040, 0.6, 0.6, 0);
  // pingüino: cuerpo, cara blanca, pico, ojos enfadados, aletas cruzadas
  const FC = [0, 0.92, 0.03], FR = [0.175, 0.175, 0.15];
  b.add('pingu', 'black', SPH, { p: [0, 0.88, -0.09], s: [0.25, 0.27, 0.23] });
  b.add('pingu', 'white', SPH, { p: [0.062, 0.93, 0.03], s: [0.12, 0.13, 0.14] });
  b.add('pingu', 'white', SPH, { p: [-0.062, 0.93, 0.03], s: [0.12, 0.13, 0.14] });
  b.add('pingu', 'white', SPH, { p: [0, 0.85, 0.02], s: [0.16, 0.14, 0.14] });
  b.add('pingu', 'orange', new THREE.ConeGeometry(0.06, 0.12, 12), { p: [0, 0.895, 0.2], r: [PI / 2, 0, 0], s: [1.25, 1, 0.75] });
  b.add('pingu', 'orangeDark', new THREE.ConeGeometry(0.05, 0.09, 12), { p: [0, 0.878, 0.185], r: [PI / 2, 0, 0], s: [1.2, 1, 0.5] });
  for (const s of [1, -1]) {
    b.add('pingu', 'eyeLine', eyeGeo(s, 0.92), onEllipsoid(FC, FR, s * 30, 22, 1.01));
    b.add('pingu', 'eyeIce', eyeGeo(s, 0.72), onEllipsoid(FC, FR, s * 30, 22, 1.035));
    b.sprite('eye' + (s > 0 ? 'L' : 'R'), 'pingu', onEllipsoid(FC, FR, s * 30, 22, 1.2).p, 0xcfe2ff, 0.2, 0.14, 0.4);
    b.add('pingu', 'black', sweep([[s * 0.24, 0.86, -0.04], [s * 0.2, 0.76, 0.12], [s * 0.02, 0.74, 0.19], [s * -0.1, 0.77, 0.17]], [0.06, 0.06, 0.05, 0.03], 10, 14));
  }
  // casco de camuflaje con ala
  b.add('pingu', 'camo', new THREE.SphereGeometry(1, 30, 14, 0, PI * 2, 0, PI * 0.56), { p: [0, 1.03, -0.07], s: [0.31, 0.26, 0.31] });
  b.add('pingu', 'camo', SPH, { p: [0, 1.01, -0.07], s: [0.36, 0.045, 0.36] });
  b.add('pingu', 'black', torus(0.26, 0.016, PI, 20), { p: [0, 0.99, -0.07], q: EUL(0, 0, PI, 'XYZ'), s: [1, 0.9, 1] });
  b.mats = {
    camo: () => new THREE.MeshStandardMaterial({ map: camoTex(), roughness: 0.6 }), track: std(0x2b2937, { roughness: 0.85 }), tread: std(0x3a3848, { roughness: 0.85 }),
    wheel: std(0x7a7f9c, { roughness: 0.45, metalness: 0.3 }), wheelDark: std(0x484c66, { roughness: 0.5, metalness: 0.3 }),
    gun: std(0x474961, { roughness: 0.5, metalness: 0.2 }), gunLight: std(0x62657f, { roughness: 0.45, metalness: 0.25 }), starm: std(0xb9bdd8, { roughness: 0.4 }), seat: std(0x5b4a8a, { roughness: 0.6 }),
    black: std(0x1b1a23, { roughness: 0.55 }), white: std(0xfafaff, { roughness: 0.5 }), orange: std(0xff9020), orangeDark: std(0xe06e10),
    light: basic(0xeaf2ff), eyeLine: basic(0x14131c, { side: THREE.DoubleSide }), eyeIce: basic(0xe6eeff, { side: THREE.DoubleSide }),
  };
  b.height = 1.4; b.modelScale = 0.84; b.durations = { attack: 0.55, super: 0.9 };
  b.animate = (rig, t, st) => {
    const g = rig.g, w = st.walk;
    let rec = 0, kick = 0, flash = 0, charge = 0;
    if (st.atk >= 0) { const a = st.atk; rec = kf(a, [[0, 0], [0.26, 0], [0.34, 1], [1, 0]]); kick = rec; flash = kf(a, [[0.26, 0], [0.33, 1], [0.6, 0]]); }
    if (st.sup >= 0) { const a = st.sup; charge = kf(a, [[0, 0], [0.38, 1], [0.44, 0]]); rec = kf(a, [[0.38, 0], [0.46, 1], [1, 0]]); kick = rec; flash = kf(a, [[0.38, 0], [0.45, 1], [0.75, 0]]); }
    g.all.position.set(0, Math.sin(rig.walkT * 34) * 0.006 * w, -rec * 0.05);
    g.hull.rotation.x = -kick * 0.07 + Math.sin(t * 2) * 0.004;
    g.turret.rotation.x = -kick * 0.06;
    g.cannon.position.z = g.cannon.userData.pz0 === undefined ? (g.cannon.userData.pz0 = g.cannon.position.z) : g.cannon.userData.pz0 - rec * 0.14;
    for (const k of ['wl0', 'wl1', 'wl2', 'wr0', 'wr1', 'wr2']) g[k].rotation.x = rig.walkT * 9;
    g.pingu.position.y = g.pingu.userData.py + Math.sin(t * 2.4) * 0.008 + kick * 0.02 + (st.cheer > 0 ? Math.abs(Math.sin(t * 8)) * 0.07 : 0);
    g.pingu.rotation.set(-kick * 0.15, Math.sin(t * 0.8) * 0.12, 0);
    const m = rig.sp.muzzle; m.material.color.setHex(st.sup >= 0 ? 0x6fc8ff : 0xffb040);
    m.material.opacity = Math.max(flash, charge * 0.8); m.scale.setScalar(0.3 + flash * 0.6 + charge * 0.35);
  };
  return b.bake();
}

/* =====================================================================
   DENTÓN — tiburón en pecera con ruedas
   ===================================================================== */
function buildDenton() {
  const b = new Blueprint();
  b.group('all', 'root').group('body', 'all', [0, 0.62, 0]).group('head', 'body', [0, 1.0, 0])
    .group('armL', 'body', [0.36, 0.92, 0.02]).group('armR', 'body', [-0.36, 0.92, 0.02]);
  // carrito: chasis y cuatro ruedas gruesas con buje
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz], i) => {
    const n = 'wh' + i; b.group(n, 'all', [sx * 0.33, 0.135, sz * 0.24]);
    b.add(n, 'tire', cyl(0.135, 0.12, 20), { local: true, r: [0, 0, PI / 2] });
    b.add(n, 'tire', torus(0.115, 0.03, PI * 2, 20), { local: true, p: [sx * 0.045, 0, 0], r: [0, PI / 2, 0] });
    b.add(n, 'metal', cyl(0.07, 0.135, 16), { local: true, r: [0, 0, PI / 2] });
    b.add(n, 'metalDark', cyl(0.03, 0.15, 10), { local: true, r: [0, 0, PI / 2] });
  });
  b.add('all', 'chassis', RB(0.56, 0.1, 0.62, 0.04), { p: [0, 0.2, 0] });
  b.add('all', 'gold', torus(0.33, 0.028, PI * 2, 32), { p: [0, 0.265, 0], r: [PI / 2, 0, 0] });
  // pecera: algas, piedras, burbujas, agua y cristal
  const weed = (x, z, h, ph) => b.add('all', 'weed', sweep([[x, 0.28, z], [x + Math.sin(ph) * 0.04, 0.28 + h * 0.4, z], [x - Math.sin(ph) * 0.04, 0.28 + h * 0.75, z], [x + Math.sin(ph) * 0.02, 0.28 + h, z]], [0.022, 0.026, 0.02, 0.006], 6, 12));
  weed(0.2, 0.26, 0.26, 1); weed(0.27, 0.2, 0.18, 2.5); weed(-0.2, 0.27, 0.22, 4); weed(-0.3, 0.12, 0.26, 2); weed(0.05, -0.32, 0.24, 3); weed(-0.12, 0.33, 0.14, 5); weed(0.32, -0.08, 0.2, 1.5);
  for (const [x, z, r, m] of [[0.1, 0.3, 0.05, 'pebble'], [-0.26, 0.2, 0.045, 'pebble2'], [0.28, 0.08, 0.04, 'pebble2'], [-0.05, 0.34, 0.035, 'pebble'], [-0.3, -0.12, 0.05, 'pebble']]) b.add('all', m, SPH, { p: [x, 0.295, z], s: [r, r * 0.7, r] });
  for (const [x, y, z, r] of [[0.24, 0.5, 0.26, 0.02], [0.3, 0.42, 0.18, 0.014], [-0.26, 0.55, 0.24, 0.016], [-0.33, 0.45, 0.1, 0.022], [0.12, 0.58, 0.34, 0.012]]) b.add('all', 'bubble', SPH, { p: [x, y, z], s: r });
  b.add('all', 'water', SPH, { p: [0, 0.47, 0], s: [0.43, 0.26, 0.43] });
  // aro metálico con placa dorada y aleta luminosa
  b.add('all', 'metal', lathe([[0.335, 0.61], [0.375, 0.635], [0.38, 0.7], [0.345, 0.73]], 36, 0, PI * 2, 12));
  b.add('all', 'neonB', torus(0.383, 0.012, PI * 2, 40), { p: [0, 0.668, 0], r: [PI / 2, 0, 0] });
  b.add('all', 'gold', RB(0.27, 0.19, 0.06, 0.025), { p: [0, 0.655, 0.375] });
  b.add('all', 'badge', RB(0.2, 0.125, 0.065, 0.018), { p: [0, 0.655, 0.378] });
  const fs = new THREE.Shape(); fs.moveTo(-0.055, -0.035); fs.quadraticCurveTo(-0.02, 0.05, 0.05, 0.05); fs.quadraticCurveTo(0.02, 0.0, 0.055, -0.035); fs.closePath();
  b.add('all', 'neonB', new THREE.ExtrudeGeometry(fs, { depth: 0.012, bevelEnabled: false }), { p: [0, 0.655, 0.412] });
  // cola asomando por detrás
  b.add('all', 'navy', sweep([[0.05, 0.58, -0.26], [0.2, 0.5, -0.42], [0.36, 0.5, -0.5]], [0.1, 0.07, 0.035], 10, 12));
  b.add('all', 'navy', finG(0.3, 0.2, 0.05), { p: [0.4, 0.5, -0.52], q: EUL(0, -0.9, 0.5) });
  b.add('all', 'navy', finG(0.2, 0.16, 0.05), { p: [0.4, 0.5, -0.52], q: EUL(PI, -0.9, 0.3) });
  // torso musculoso: espalda azul, pecho y abdominales crema
  b.add('body', 'navy', sweep([[0, 0.62, 0], [0, 0.78, -0.01], [0, 0.94, -0.02], [0, 1.04, 0]], [0.27, 0.31, 0.34, 0.27], 22, 16));
  b.add('body', 'cream', sweep([[0, 0.64, 0.1], [0, 0.78, 0.115], [0, 0.9, 0.12]], [0.19, 0.21, 0.2], 16, 10), { s: [1, 1, 0.95] });
  for (const s of [1, -1]) {
    b.add('body', 'cream', SPH, { p: [s * 0.115, 0.925, 0.215], s: [0.13, 0.1, 0.11] });
    for (let i = 0; i < 2; i++) b.add('body', 'creamDark', SPH, { p: [s * 0.065, 0.8 - i * 0.085, 0.292 - i * 0.012], s: [0.058, 0.037, 0.03] });
    // brazo: hombro, bíceps, antebrazo y puño
    const A = s > 0 ? 'armL' : 'armR';
    b.add(A, 'navy', SPH, { local: true, p: [0, 0, 0], s: [0.17, 0.16, 0.17] });
    b.add(A, 'navy', SPH, { local: true, p: [s * 0.06, -0.11, 0.07], s: [0.135, 0.15, 0.14] });
    b.add(A, 'navy', sweep([[s * 0.07, -0.19, 0.1], [s * 0.03, -0.17, 0.22], [s * -0.04, -0.1, 0.3]], [0.105, 0.1, 0.095], 12, 10), { local: true });
    b.add(A, 'navy', RB(0.22, 0.2, 0.2, 0.08), { local: true, p: [s * -0.07, -0.06, 0.34] });
    for (let k = 0; k < 3; k++) b.add(A, 'navyDark', RB(0.012, 0.09, 0.02, 0.005), { local: true, p: [s * -0.07 + (k - 1) * 0.05, -0.05, 0.442] });
    // cabeza: ceja, ojo, aletas laterales, branquias
    b.add('head', 'navyDark', sweep([[s * 0.31, 1.44, 0.2], [s * 0.2, 1.4, 0.37], [s * 0.07, 1.33, 0.46]], [0.045, 0.06, 0.045], 8, 12));
    b.add('head', 'eyeW', SPH, { p: [s * 0.185, 1.335, 0.365], s: [0.09, 0.062, 0.06], r: [0, s * 0.5, s * 0.4] });
    b.sprite('eye' + (s > 0 ? 'L' : 'R'), 'head', [s * 0.2, 1.33, 0.45], 0xdfe8ff, 0.24, 0.18, 0.35);
    b.add('head', 'navy', sweep([[s * 0.28, 1.36, -0.08], [s * 0.42, 1.4, -0.2], [s * 0.5, 1.4, -0.32]], [0.085, 0.06, 0.008], 8, 12), { s: [1, 0.6, 1], p: [0, 0.55, 0] });
    b.add('head', 'navy', sweep([[s * 0.3, 1.26, -0.14], [s * 0.42, 1.25, -0.26], [s * 0.47, 1.22, -0.36]], [0.07, 0.05, 0.008], 8, 12), { s: [1, 0.6, 1], p: [0, 0.5, 0] });
    for (let k = 0; k < 3; k++) b.add('head', 'navyDark', RB(0.012, 0.07, 0.02, 0.005), { p: [s * 0.338, 1.3, 0.0 - k * 0.045], r: [0, 0, s * 0.2] });
  }
  // cabeza: bóveda, morro, mandíbula, boca y dientes
  b.add('head', 'navy', sweep([[0, 1.2, -0.3], [0, 1.25, -0.1], [0, 1.26, 0.1], [0, 1.25, 0.3], [0, 1.27, 0.45], [0, 1.28, 0.5]], [0.2, 0.33, 0.345, 0.27, 0.13, 0.04], 22, 26), { s: [1, 0.7, 1], p: [0, 0.475, 0] });
  b.add('head', 'cream', sweep([[0, 1.06, -0.08], [0, 1.05, 0.12], [0, 1.06, 0.3], [0, 1.08, 0.38]], [0.26, 0.275, 0.2, 0.08], 18, 16), { s: [1, 0.5, 1], p: [0, 0.53, 0] });
  b.add('head', 'mouthR', sweep([[0, 1.13, 0.1], [0, 1.13, 0.24], [0, 1.135, 0.37]], [0.262, 0.255, 0.13], 16, 10), { s: [1, 0.28, 1], p: [0, 0.814, 0] });
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.27, ex = Math.sin(a) * 0.275, ez = 0.1 + Math.cos(a) * 0.29;
    b.add('head', 'white', new THREE.ConeGeometry(0.036, 0.085, 4), { p: [ex, 1.155, ez], r: [PI, a + PI / 4, 0] });
    if (Math.abs(i) < 5) { const a2 = a + 0.135; b.add('head', 'white', new THREE.ConeGeometry(0.032, 0.07, 4), { p: [Math.sin(a2) * 0.262, 1.1, 0.1 + Math.cos(a2) * 0.275], r: [0, a2 + PI / 4, 0] }); }
  }
  for (const s of [1, -1]) b.add('head', 'navyDark', SPH, { p: [s * 0.045, 1.4, 0.49], s: [0.016, 0.012, 0.012] });
  // aleta dorsal y cresta
  b.add('head', 'navy', finG(0.3, 0.26, 0.06), { p: [0, 1.58, -0.02] });
  b.add('head', 'navy', finG(0.2, 0.18, 0.05), { p: [0, 1.53, -0.2], r: [-0.5, 0, 0] });
  b.add('head', 'navy', finG(0.15, 0.15, 0.045), { p: [0, 1.42, -0.33], r: [-0.95, 0, 0] });
  b.mats = {
    navy: std(0x41549e, { roughness: 0.5 }), navyDark: std(0x2a3876, { roughness: 0.6 }), cream: std(0xf5e2d2, { roughness: 0.6 }), creamDark: std(0xe9cdb8, { roughness: 0.6 }),
    mouthR: std(0x7c1f33, { roughness: 0.7 }), white: std(0xffffff, { roughness: 0.4 }),
    tire: std(0x23212e, { roughness: 0.85 }), metal: std(0xa6abc6, { roughness: 0.35, metalness: 0.4 }), metalDark: std(0x55597a, { roughness: 0.5, metalness: 0.3 }), chassis: std(0x3a3560, { roughness: 0.6 }),
    weed: std(0x3fb85e, { roughness: 0.6 }), pebble: std(0xa59a92), pebble2: std(0x7d7a8c), bubble: basic(0xd8f6ff), gold, badge: std(0x29366f), neonB: basic(0x7fefff),
    water: () => new THREE.MeshStandardMaterial({ color: 0x40b4f0, transparent: true, opacity: 0.46, roughness: 0.08, emissive: 0x0c4a80, depthWrite: false }),
    eyeW: basic(0xffffff),
  };
  b.noShadow = ['water'];
  b.height = 1.95; b.modelScale = 0.72; b.durations = { attack: 0.55, super: 0.8 };
  b.animate = (rig, t, st) => {
    const g = rig.g, w = st.walk;
    let thr = 0, twist = 0, lean = w * 0.12, bite = 0, flex = Math.sin(t * 2) * 0.05;
    if (st.atk >= 0) { const a = st.atk; thr = kf(a, [[0, 0], [0.22, 0.9], [0.4, -1.3], [0.65, -1.0], [1, 0]]); twist = kf(a, [[0, 0], [0.22, 0.4], [0.4, -0.45], [1, 0]]); lean += kf(a, [[0, 0], [0.4, 0.18], [1, 0]]); }
    if (st.sup >= 0) { const a = st.sup; lean += kf(a, [[0, 0], [0.2, -0.25], [0.42, 0.7], [0.7, 0.55], [1, 0]]); bite = kf(a, [[0, 0], [0.2, 1], [0.4, 1], [0.48, -0.3], [1, 0]]); flex = -kf(a, [[0, 0], [0.42, 0.9], [1, 0]]); }
    if (st.cheer > 0) flex = -1.6 + Math.sin(t * 12) * 0.2;
    g.all.position.y = Math.sin(rig.walkT * 30) * 0.005 * w;
    for (let i = 0; i < 4; i++) g['wh' + i].rotation.x = rig.walkT * 8;
    const br = Math.sin(t * 2.2) * 0.015;
    g.body.scale.set(1 + br, 1 - br, 1 + br);
    g.body.rotation.set(lean, twist, Math.sin(t * 1.3) * 0.03);
    g.head.rotation.set(-bite * 0.35 - lean * 0.3 + Math.sin(t * 1.7) * 0.03, -twist * 0.5, 0);
    g.armR.rotation.set(thr + flex, 0, 0); g.armL.rotation.set(flex - thr * 0.2, 0, 0);
    rig.sp.eyeL.material.opacity = rig.sp.eyeR.material.opacity = 0.3 + 0.1 * Math.sin(t * 3) + 0.5 * Math.max(0, bite);
  };
  return b.bake();
}

/* ---------------- creación de instancias ---------------- */
const BUILDERS = { bushi: buildBushi, bolab: buildBolab, ogul: buildOgul, rogue: buildRogue, osko: buildOsko, tanko: buildTanko, denton: buildDenton }, BP = {};
/* ---------------- modelos escaneados de las láminas (.glb) ---------------- */
// Malla generada a partir de las vistas del diseño y pintada con ellas. Son de una pieza:
// se animan moviendo, inclinando y deformando el cuerpo entero.
const GLB = {
  rogue: { h: 1.28, style: 'biped', dur: { attack: 0.5, super: 0.85 } },
  tanko: { h: 1.02, style: 'tank', dur: { attack: 0.55, super: 0.9 } },
  denton: { h: 1.32, style: 'cart', dur: { attack: 0.55, super: 0.8 } },
  pomona: { h: 1.3, style: 'biped', dur: { attack: 0.5, super: 0.9 } },
  jess: { h: 1.26, style: 'biped', dur: { attack: 0.5, super: 0.85 } },
  sevora: { h: 1.3, style: 'biped', dur: { attack: 0.55, super: 0.85 } },
  reno: { h: 0.95, style: 'cart', ghost: true, file: 'wyrex_ciervo', dur: { attack: 0.3, super: 0.5 } },
  reno_lava: { h: 0.95, style: 'cart', file: 'sk_wirex_reno', dur: { attack: 0.3, super: 0.5 } },   // skin Wyrex fuego fatuo: su ciervo de lava
};
const _glb = {}, _gltf = new GLTFLoader();
// Carga robusta de .glb: sin caché del navegador (una copia a medias en la caché rompía los modelos en algún PC),
// comprueba que llega entero (cabecera 'glTF' y tamaño) y reintenta hasta 3 veces.
async function fetchGLB(url) {
  let last = '';
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(i ? url + (url.includes('?') ? '&' : '?') + 'r=' + Date.now() : url, { cache: i ? 'reload' : 'no-cache' });
      const buf = await r.arrayBuffer(), dv = new DataView(buf);
      const ok = r.ok && buf.byteLength >= 20 && dv.getUint32(0, true) === 0x46546C67 && dv.getUint32(8, true) === buf.byteLength;
      if (ok) return buf;
      last = `HTTP ${r.status}, ${buf.byteLength} bytes${buf.byteLength >= 12 ? ', esperados ' + dv.getUint32(8, true) : ''}, empieza por "${new TextDecoder().decode(new Uint8Array(buf, 0, Math.min(24, buf.byteLength))).replace(/[^\x20-\x7e]/g, '.')}"`;
    } catch (e) { last = e.message; }
    await new Promise(r => setTimeout(r, 700 * (i + 1)));   // espera un poco antes de reintentar
  }
  throw new Error(url.split('/').pop() + ': descarga incompleta (' + last + ')');
}
// MEMORIA GRÁFICA: cada escena 3D (partida, inicio, plaza…) sube a la tarjeta su copia de los modelos. Al salir de una hay que soltarla con
// suelta3D: si no, se iban sumando y al abrir un sobre el móvil cerraba la página. Lo que se siga viendo se vuelve a subir solo.
const _gpu = new Map();   // archivo → texturas y mallas cargadas
const _apunta = (url, g) => { const S = new Set(); g.scene.traverse(o => { if (!o.isMesh) return; S.add(o.geometry); for (const m of [].concat(o.material)) for (const k in m) if (m[k] && m[k].isTexture) S.add(m[k]); }); _gpu.set(url, S); return g; };
export function suelta3D(r, sc) {
  for (const S of _gpu.values()) for (const x of S) x.dispose();
  if (sc) sc.traverse(o => { if (o.isLight && o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } if (o.material) for (const m of [].concat(o.material)) if (m.map && !m.map.isRenderTargetTexture) m.map.dispose(); });
  r.renderLists.dispose(); r.setSize(2, 2, false);
}
const _loader = { load(url, onLoad, _p, onError) { fetchGLB(url).then(buf => _gltf.parse(buf, url.replace(/[^/]*$/, ''), g => onLoad(_apunta(url, g)), onError)).catch(onError); } };
function loadGLB(type) {
  return _glb[type] || (_glb[type] = new Promise((res, rej) => _loader.load(`assets/models/${(GLB[type] && GLB[type].file) || type}.glb`, g => {
    let mesh = null; g.scene.traverse(o => { if (o.isMesh && !mesh) mesh = o; });
    res({ geometry: mesh.geometry, map: mesh.material.map });
  }, undefined, rej)));
}
function animStatic(rig, t, st, style) {
  const a = rig.g.all, b = rig.g.body, w = st.walk, ph = rig.walkT;
  let y = 0, z = 0, rx = 0, rz = 0, ry = 0, sq = Math.sin(t * 2.2) * 0.012;
  if (style === 'biped') { rz = Math.sin(ph * 10) * 0.11 * w + Math.sin(t * 1.3) * 0.012; y = Math.abs(Math.sin(ph * 10)) * 0.05 * w; rx = 0.07 * w; }
  else if (style === 'tank') { y = Math.sin(ph * 36) * 0.006 * w; rx = Math.sin(t * 2) * 0.004 - 0.02 * w; sq *= 0.3; }
  else { y = Math.sin(ph * 30) * 0.006 * w + Math.sin(t * 2) * 0.006; rx = 0.1 * w; rz = Math.sin(t * 1.4) * 0.015; }
  if (st.atk >= 0) {
    const k = st.atk;
    if (style === 'tank') { const r = kf(k, [[0, 0], [0.26, 0], [0.34, 1], [1, 0]]); z -= r * 0.1; rx -= r * 0.09; sq -= r * 0.03; }
    else { rx += kf(k, [[0, 0], [0.22, -0.28], [0.4, 0.42], [0.6, 0.3], [1, 0]]); z += kf(k, [[0, 0], [0.22, -0.05], [0.4, 0.14], [1, 0]]); sq += kf(k, [[0, 0], [0.22, -0.07], [0.4, 0.08], [0.6, -0.03], [1, 0]]); ry = kf(k, [[0, 0], [0.22, 0.25], [0.4, -0.3], [1, 0]]); }
  }
  if (st.sup >= 0) {
    const k = st.sup;
    if (style === 'tank') { const r = kf(k, [[0, 0], [0.38, 0], [0.46, 1], [1, 0]]), c = kf(k, [[0, 0], [0.38, 1], [0.44, 0]]); z -= r * 0.14; rx -= r * 0.12; sq += c * 0.05 - r * 0.04; }
    else { y += kf(k, [[0, 0], [0.3, 0.22], [0.5, 0], [1, 0]]); rx += kf(k, [[0, 0], [0.3, -0.35], [0.5, 0.6], [0.75, 0.4], [1, 0]]); z += kf(k, [[0, 0], [0.3, -0.06], [0.5, 0.2], [1, 0]]); sq += kf(k, [[0, 0], [0.3, 0.1], [0.5, -0.1], [0.7, 0.04], [1, 0]]); }
  }
  if (st.cheer > 0) { const c = Math.abs(Math.sin(t * 8)); y += c * 0.14; sq += c * 0.05 - 0.02; rz += Math.sin(t * 8) * 0.06; }
  a.position.set(0, y, z); a.rotation.set(rx, ry, rz); b.scale.set(1 - sq * 0.6, 1 + sq, 1 - sq * 0.6);
}
function createStatic(type) {
  const cfg = GLB[type], root = new THREE.Group(), all = new THREE.Group(), body = new THREE.Group(); root.add(all); all.add(body);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: !!cfg.ghost, opacity: cfg.ghost ? 0.82 : 1 });
  loadGLB(type).then(({ geometry, map }) => { mat.map = map; mat.needsUpdate = true; const m = new THREE.Mesh(geometry, mat); m.scale.setScalar(cfg.h); m.castShadow = true; body.add(m); }).catch(e => console.error('modelo', type, e));
  const rig = {
    type, root, g: { root, all, body }, mats: { body: mat }, sp: {}, height: cfg.h * 1.02, t: Math.random() * 10, walkT: 0, walkW: 0, atkT: -1, supT: -1, cheer: 0, flashK: 0,
    play(name) { if (name === 'attack') { this.atkT = 0; this.supT = -1; } else if (name === 'super') { this.supT = 0; this.atkT = -1; } },
    tintC: new THREE.Color(1, 1, 1),
    tint(r, g, b) { this.tintC.setRGB(r, g, b); this.flashK = -1; this.flash(0); },
    flash(k) { if (k !== this.flashK) { this.flashK = k; mat.color.copy(this.tintC).multiplyScalar(1 + k * 1.6); } },
    update(dt, o = {}) {
      this.t += dt; this.walkW += ((o.moving ? 1 : 0) - this.walkW) * Math.min(1, dt * 10);
      if (this.walkW > 0.02) this.walkT += dt; else this.walkT = 0;
      if (this.atkT >= 0) { this.atkT += dt / cfg.dur.attack; if (this.atkT >= 1) this.atkT = -1; }
      if (this.supT >= 0) { this.supT += dt / cfg.dur.super; if (this.supT >= 1) this.supT = -1; }
      animStatic(this, this.t, { walk: this.walkW, atk: this.atkT, sup: this.supT, cheer: o.cheer ? 1 : 0 }, cfg.style);
    },
  };
  rig.update(0); return rig;
}
/* ---------------- modelos con esqueleto y animaciones (Meshy + Blender) ---------------- */
// Animaciones de adorno (celebración / lobby): en estos personajes el clip 'cheer' estiraba la malla (brazos que se pegan al pecho,
// medido con tools/blender/medir_estiramiento.py: >1 % de aristas estiradas). En su lugar dan saltitos con un pequeño giro, sin mover los brazos.
const SOFT_CHEER = { bolab: 1, rogue: 1, peipo: 1, sevora: 1, denton: 1, bushi: 1, ogul: 1, glop: 1, jaspe: 1, barny: 1, gloop: 1, istian: 1, orion: 1, mauna: 1, umbra: 1, sombra: 1, sombraT: 1 };
const IDLE_K = { barny: .55 };   // reposo más suave (su respiración estiraba un poco los hombros)
// Cada .glb trae los clips: idle, walk, attack, super y cheer.
const SKIN = { pesaF: { file: 'nv_pesaF', h: 1.05 }, pesaP: { file: 'nv_pesaP', h: 1.08 }, pesaG: { file: 'nv_pesaG', h: 1.3 }, robotA: { file: 'nv_totem', h: 1.15 }, robotB: { file: 'nv_totem', h: .92 }, pesaS: { file: 'nv_pesaP', h: 1.06 }, pesaA: { file: 'nv_pesaG', h: 1.24 }, pesaL: { file: 'nv_pesaF', h: 1.0 }, pesaJ: { file: 'nv_pesaG', h: 1.5 }, iraV: { file: 'nv_vecinoC', h: 1.08 }, iraG: { file: 'nv_entrenador', h: 1.24 }, iraS: { file: 'nv_anciano', h: 1.1 }, carosJ: { file: 'caros_anim', h: 1.45 }, zooE: { file: 'nv_perrero', h: 1.12 }, zooG: { file: 'nv_agente', h: 1.22 }, zooT: { file: 'nv_guia', h: 1.12 }, jefezoo: { file: 'nv_entrenador', h: 1.42 }, bandaL: { file: 'nv_ladron', h: 1.06 }, bandaG: { file: 'nv_ganzua', h: 1.22 }, bandaT: { file: 'nv_furtivo', h: 1.1 }, condeF: { file: 'nv_fugado', h: 1.08 }, condeR: { file: 'nv_fugadoG', h: 1.3 }, motinR: { file: 'nv_fugadoG', h: 1.3 }, motinF: { file: 'nv_fugado', h: 1.08 }, motinB: { file: 'nv_infraB', h: 1.14 }, infra: { file: 'nv_esqueleto', h: 1.02, double: true }, infraB: { file: 'nv_infraB', h: 1.14 }, infraG: { file: 'nv_infraG', h: 1.28 }, vecinoC: { file: 'nv_vecinoC', h: 1.12 }, damaC: { file: 'nv_damaC', h: 1.14 }, guardiaC: { file: 'nv_guardiaC', h: 1.22 }, anciano: { file: 'nv_anciano', h: 1.16 }, cazaD: { file: 'nv_cazaD', h: 1.1 }, cazaG: { file: 'nv_cazaG', h: 1.28 }, turbaC: { file: 'nv_vecinoC', h: 1.08 }, turbaG: { file: 'nv_guardiaC', h: 1.1 }, turbaD: { file: 'nv_damaC', h: 1.08 },   // historia de Los celestiales
  perrero: { file: 'nv_perrero', h: 1.12 }, perreraG: { file: 'nv_mercJefe', h: 1.28 }, bala: { file: 'nv_bala', h: 1.24 }, trape: { file: 'nv_trape', h: 1.12 }, fuego: { file: 'nv_fuego', h: 1.14 }, dardos: { file: 'nv_dardos', h: 1.1 }, dardosG: { file: 'nv_dardosG', h: 1.24 }, payaso: { file: 'nv_apeon', h: 1.08 }, fabulosoJ: { file: 'nv_fabuloso', h: 1.5 }, furtivo: { file: 'nv_furtivo', h: 1.1 }, furtivoG: { file: 'nv_furtivoG', h: 1.28 }, filib: { file: 'nv_filib', h: 1.12 }, filibG: { file: 'nv_filibG', h: 1.28 }, guardia: { file: 'nv_guardia', h: 1.2 }, fugado: { file: 'nv_fugado', h: 1.08 }, magoJ: { file: 'ogul_anim', h: 1.5, muzzle: { pos: [0, .597, .2], bone: 'head' } }, ciervo: { file: 'nv_ciervo', h: 1.3 }, arturo: { file: 'nv_arturo', h: 1.35 }, fugadoG: { file: 'nv_fugadoG', h: 1.3 },   // historia de Los Sin Descanso
  pingu: { file: 'nv_pingu', h: 1.08 }, pinguJefe: { file: 'nv_pinguJefe', h: 1.4 }, cria: { file: 'nv_cria', h: .6 }, ninja: { file: 'nv_ninja', h: 1.1 }, ninjaK: { file: 'nv_ninjaK', h: 1.05 }, ninjaV: { file: 'nv_ninjaV', h: 1.1 }, merc: { file: 'nv_merc', h: 1.08 }, mercJefe: { file: 'nv_mercJefe', h: 1.4 },
  lanzabalones: { file: 'nv_lanzabalones', h: .95 }, trofeo: { file: 'nv_trofeo', h: 1.05 }, aro: { file: 'nv_aro', h: 1.35 }, valvula: { file: 'nv_valvula', h: 1.05 }, geoda: { file: 'nv_geoda', h: 1.05 }, nido: { file: 'nv_nido', h: 1.15 }, obelisco: { file: 'nv_obelisco', h: 1.3 }, tronco: { file: 'nv_tronco', h: 1.15 }, deposito: { file: 'nv_deposito', h: .95 }, dadog: { file: 'nv_dadog', h: 1 }, arofuego: { file: 'nv_arofuego', h: 1.4 }, horno: { file: 'nv_horno', h: 1.2 }, barrilb: { file: 'nv_barrilb', h: .95 }, canonj: { file: 'nv_canonj', h: .9 }, estand: { file: 'nv_estand', h: 1.6 }, peon: { file: 'nv_peon', h: 1 }, alfil: { file: 'nv_alfil', h: 1.15 }, torre: { file: 'nv_torre', h: 1.1 }, caballo: { file: 'nv_caballo', h: 1.15 },   // piezas de los jefes y fichas de ajedrez (tools/blender/jefes_piezas.py)
  lanzabolas: { file: 'nv_lanzabolas', h: .9 }, ballesta: { file: 'nv_ballesta', h: .75 }, muneco: { file: 'nv_muneco', h: 1.25 }, cristal: { file: 'nv_cristal', h: 1.2 }, totem: { file: 'nv_totem', h: 1.15 },   // historia de las Nieves (tools/blender/nieves_modelos.py)
  colado: { file: 'nv_colado', h: 1.12 }, ladron: { file: 'nv_ladron', h: 1.06 }, ganzua: { file: 'nv_ganzua', h: 1.22 }, donRuleta: { file: 'nv_donRuleta', h: 1.42 }, tomate: { file: 'nv_pinche', h: 1.2 }, zanahoria: { file: 'nv_pincheG', h: 1.3 }, cucaracha: { file: 'nv_gorron', h: 1.1 }, factura: { file: 'nv_agente', h: 1.12 }, cobrador: { file: 'nv_cobrador', h: 1.42 }, apeon: { file: 'nv_apeon', h: 1.12 }, aalfil: { file: 'nv_aalfil', h: 1.2 }, atorre: { file: 'nv_atorre', h: 1.3 }, acaballo: { file: 'nv_acaballo', h: 1.15 },   // historia del casino
  datura: { file: 'datura_anim', h: 1.4 }, amonra: { file: 'amonra_anim', h: 1.45, muzzle: { pos: [-.33, .3, .36], bone: 'fore.R' } }, torvo: { file: 'torvo_anim', h: 1.4, muzzle: { pos: [.3, .69, .04], bone: 'can.L' }, muzzle2: { pos: [-.33, .68, .02], bone: 'can.R' } }, lumo: { file: 'lumo_anim', h: 1.4, muzzle: { pos: [.008, .759, .33], bone: 'luz' }, bombilla: .85 }, daSombra: { file: 'datura_anim', h: 1.2, oscuro: true, dy: -.17 },
  buscador: { file: 'nv_buscador', h: 1.12 }, maton: { file: 'nv_matonA', h: 1.1 }, matonJefe: { file: 'nv_maton', h: 1.4 }, cerbi: { file: 'cerbi_anim', h: .68 }, baltor: { file: 'baltor_anim', h: 1.5, bearers: { bones: ['skFL', 'skFR', 'skBL', 'skBR'], drop: .2 } }, esqueleto: { file: 'nv_esqueleto', h: .62, double: true }, caros: { file: 'caros_anim', h: 1.25 }, yuki: { file: 'yuki_anim', h: 1.15 }, cryo: { file: 'cryo_anim', h: 1.3 }, glacius: { file: 'glacius_anim', h: 1.4 }, egis: { file: 'egis_anim', h: 1.45 }, serafo: { file: 'serafo_anim', h: 1.35 }, nimbo: { file: 'nimbo_anim', h: .78 }, syle: { file: 'syle_anim', h: 1.25 }, gabriel: { file: 'gabriel_anim', h: 1.2 }, joki: { file: 'joki_anim', h: 1.15 }, plumbo: { file: 'plumbo_anim', h: .78, muzzle: { pos: [-.08, .3, 1.2], bone: 'arma' } }, treason: { file: 'treason_anim', h: 1.4 }, carl: { file: 'carl_anim', h: 1.4 }, eiv: { file: 'eiv_anim', h: 1.1, muzzle: { pos: [0, .27, .8], bone: 'cannon' } }, willson: { file: 'willson_anim', h: 1.25 }, cali: { file: 'cali_anim', h: 1.3 }, dionea: { file: 'dionea_anim', h: 1.4 }, puff: { file: 'puff_anim', h: 1.42 }, ankor: { file: 'ankor_anim', h: 1.4 }, terrer: { file: 'terrer_anim', h: 1.4 }, pyro: { file: 'pyro_anim', h: 1.3 }, dollix: { file: 'dollix_anim', h: 1.3 }, maxer: { file: 'maxer_anim', h: 1.25, car: { file: 'piloto_coche', scale: .38 } }, sise: { file: 'sise_anim', h: 1.3 }, batisko: { file: 'batisko_anim', h: 1.15, muzzle: { pos: [0, .28, .38], bone: 'body' } }, feiron: { file: 'feiron_anim', h: 1.3, pot: 'feiron_olla', muzzle: { pos: [0, .52, .3], bone: 'body' } }, gloop: { file: 'aly_anim', h: 1.3 }, nelu: { file: 'nelu_anim', h: 1.3 }, kogi: { file: 'kogi_anim', h: 1.2 }, mauna: { file: 'mauna_anim', h: 1.35 }, artur: { file: 'artur_anim', h: 1.6 }, glop: { file: 'glop_anim', h: 1.15 }, dirk: { file: 'dirk_anim', h: 1.25 }, cromwan: { file: 'cromwan_anim', h: 1.7 }, barwinn: { file: 'barwinn_anim', h: 1.25 }, duno: { file: 'duno_anim', h: 1.2, feet: { file: 'duno_zip', size: .38, pos: [.357, .74, .087], bone: 'handL' } }, barny: { file: 'barny_anim', h: 1.15 }, denton: { file: 'lodon_anim', h: 1.3 }, ogul: { file: 'ogul_anim', h: 1.3, muzzle: { pos: [0, .597, .2], bone: 'head' } }, rogue: { file: 'rogue_anim', h: 1.28 }, tanko: { file: 'mory_anim', h: 1.05 }, jess: { file: 'jess_anim', h: 1.26 }, bushi: { file: 'bushi_anim', h: 1.2 }, pomona: { file: 'pomona_anim', h: 1.25 }, osko: { file: 'wyrex_anim', h: 1.25 }, bolab: { file: 'bolab_anim', h: 1.15, tongue: { file: 'bolab_lengua', origin: [0, .3, .4], width: .8 }, alt: { file: 'bolab_boca_anim', scale: .88 } }, peipo: { file: 'peipo_anim', h: 1.25, prop: 'bomb' }, jaspe: { file: 'jaspe_anim', h: 1.3, eyes: true }, ayew: { file: 'ayew_anim', h: 1.25, feet: { file: 'ayew_pelota', size: .229, pos: [.261, .548, .007], bone: 'handL' } }, paira: { file: 'paira_anim', h: 1.2 }, orion: { file: 'orion_anim', h: 1.3 }, sevora: { file: 'sevora_anim', h: 1.25, plant: { bone: 'plant' } }, rix: { file: 'rix_anim', h: 1.7, prop: 'club', double: true }, kairo: { file: 'kairo_anim', h: 1.2, open: { file: 'kairo_ojos_anim' } }, clomny: { file: 'clomny_anim', h: 1.25, juggle: { file: 'clomny_martillo', size: .3 } }, istian: { file: 'istian_anim', h: 1.25, feet: { file: 'istian_balon', size: .2, pos: [-.24, .24, .09], bone: 'handR' } }, fix: { file: 'fix_anim', h: 1.2 }, umbra: { file: 'umbra_anim', h: 1.3 }, sombra: { file: 'umbra_anim', h: 1.0, gray: true }, sombraT: { file: 'umbra_anim', h: .95, gray: true } };
const _skin = {}, _uso = {}; let _nuso = 0;
// los personajes que hace más que no salen se olvidan (se vuelven a pedir si hacen falta): antes se quedaban todos en la memoria
export function podaModelos(max = 14) { const L = Object.keys(_skin).sort((a, b) => _uso[a] - _uso[b]); while (L.length > max) { const f = L.shift(), u = `assets/models/${f}.glb`; if (!_gpu.has(u)) continue; delete _skin[f]; _gpu.delete(u); } }
const loadSkin = (type, file = SKIN[type].file) => (_uso[file] = ++_nuso, 0) || _skin[file] || (_skin[file] = new Promise((res, rej) => _loader.load(`assets/models/${file}.glb`, res, undefined, e => { delete _skin[file]; rej(e); })));   // si falla, la próxima vez se reintenta
const _grayTex = new WeakMap();
const _oscTex = new Map();
function oscuraTexture(tex) {   // sombras de Datura: ella misma casi negra con brillos violetas (los ojos encendidos)
  if (_oscTex.has(tex)) return _oscTex.get(tex);
  const img = tex.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const l = (p[i] + p[i + 1] + p[i + 2]) / 765, k = l > .82 ? 1.5 : l * l * 1.1; p[i] = Math.min(255, 26 + 150 * k); p[i + 1] = Math.min(255, 12 + 95 * k); p[i + 2] = Math.min(255, 52 + 190 * k); }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.flipY = tex.flipY; t.colorSpace = tex.colorSpace; t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.needsUpdate = true; _oscTex.set(tex, t); return t;
}
function grayTexture(tex) {   // sombras de Umbra: el mismo modelo en gris claro (los ojos siguen blancos)
  if (_grayTex.has(tex)) return _grayTex.get(tex);
  const img = tex.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const l = (p[i] + p[i + 1] + p[i + 2]) / 3, v = Math.min(255, 78 + l * .8); p[i] = v; p[i + 1] = v; p[i + 2] = Math.min(255, v + 10); }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.flipY = tex.flipY; t.colorSpace = tex.colorSpace; t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.needsUpdate = true;
  _grayTex.set(tex, t); return t;
}
// skin de Báltor: gorro de elfo en la cabeza de cada esqueleto
function elfHat(sc) {
  const bone = sc.getObjectByName('head'); if (!bone) return;
  const hat = new THREE.Group(), M = c => new THREE.MeshBasicMaterial({ color: c });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.17, .34, 14), M(0x1f8f46)); cone.position.y = .15; cone.rotation.z = -.22;
  const brim = new THREE.Mesh(new THREE.TorusGeometry(.155, .045, 8, 18), M(0xf4f6ff)); brim.rotation.x = Math.PI / 2;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), M(0xffc93c)); pom.position.set(.075, .325, 0);
  hat.add(cone, brim, pom); hat.position.set(0, .9, 0); sc.add(hat); sc.updateWorldMatrix(true, true); bone.attach(hat);
}
// historia de las Profundidades: los murciélagos salvajes como personajes
function createWildBat() {
  const root = new THREE.Group(), all = new THREE.Group(), body = createBat(.62, [1.5, .62, .7]); root.add(all); all.add(body); body.position.y = .62;
  const rig = {
    type: 'murci', root, g: { root, all, body }, mats: {}, sp: {}, height: 1, t: Math.random() * 10, atkT: -1, flashK: 0, tintC: new THREE.Color(1, 1, 1),
    play(n) { if (n === 'attack') this.atkT = 0; }, tint(r, g, b) { this.tintC.setRGB(r, g, b); this.flashK = -1; this.flash(0); },
    flash(k) { if (k !== this.flashK) { this.flashK = k; body.traverse(o => { if (o.isMesh) o.material.color.setRGB(1.5, .62, .7).multiply(this.tintC).multiplyScalar(1 + k * 1.6); }); } },
    update(dt, o = {}) {
      this.t += dt; body.userData.tick(this.t); if (this.atkT >= 0) { this.atkT += dt / .22; if (this.atkT >= 1) this.atkT = -1; }
      const a = this.atkT >= 0 ? Math.sin(this.atkT * Math.PI) : 0; body.position.set(0, .62 + Math.sin(this.t * 4) * .06 - a * .1, a * .26); body.rotation.x = a * .5;
    },
  };
  rig.update(0); return rig;
}
// skin Dirk bandido: 6 cuchillos, 3 en cada mano
function handKnives(sc) {
  sc.updateWorldMatrix(true, true); const inv = sc.matrixWorld.clone().invert(), tm = new THREE.Matrix4(), ti = new THREE.Matrix4();
  for (const [side, z, W] of [[1, -.052, { handL: .42, legL: .50, hips: .08 }], [-1, .100, { handR: .54, legR: .33, hips: .13 }]]) {   // W: los mismos pesos que el puño en la malla, para que no se despeguen al moverse
    const L = Object.entries(W).map(([n, w]) => { const b = sc.getObjectByName(n); return b && { b, w, i: new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld).invert() }; }); if (L.some(x => !x)) continue;
    const g = new THREE.Group(); g.position.set(side * .215, .345, z);   // centro del puño en el modelo
    for (let i = -1; i <= 1; i++) {   // como el Dirk original: los mangos dentro del puño y las hojas salen en abanico entre los nudillos
      const k = new THREE.Group(), blade = createProp('sk_dirk_cuchillo', .25); blade.position.y = -.085; k.add(blade);
      k.rotation.set(-.12, 0, side * .16 + i * .42); k.position.set(i * .012, 0, 0); g.add(k);
    }
    g.updateMatrix(); const M0 = g.matrix.clone(), base = g.updateMatrixWorld; g.matrixAutoUpdate = false; sc.add(g);
    g.updateMatrixWorld = function (f) { ti.copy(sc.matrixWorld).invert(); const e = g.matrix.elements; e.fill(0); for (const x of L) { tm.multiplyMatrices(ti, x.b.matrixWorld).multiply(x.i); for (let k = 0; k < 16; k++) e[k] += tm.elements[k] * x.w; } g.matrix.multiply(M0); base.call(this, true); };
  }
}
const _eyeTex = new WeakMap();
function eyeTexture(tex, ice = false) {   // amarillo intenso → morado brillante (o azul hielo)
  if (_eyeTex.has(tex)) return _eyeTex.get(tex);
  const img = tex.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const r = p[i], g = p[i + 1], b = p[i + 2]; if (r > 170 && g > 150 && b < 120 && r - b > 90) { const k = (r + g) / 510; if (ice) { p[i] = 40 * k; p[i + 1] = 215 * k + 30; p[i + 2] = 255; } else { p[i] = 175 * k + 20; p[i + 1] = 55 * k; p[i + 2] = 255; } } }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.flipY = tex.flipY; t.colorSpace = tex.colorSpace; t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.needsUpdate = true;
  _eyeTex.set(tex, t); return t;
}
// Texturas de skins (aspectos): misma malla y UV que el modelo original, solo cambia la textura
const _skinTex = {}, _texLoader = new THREE.TextureLoader();
function skinTexture(url, like) {
  return _skinTex[url] || (_skinTex[url] = new Promise((res, rej) => _texLoader.load(url, t => {
    t.flipY = like ? like.flipY : false; t.colorSpace = like ? like.colorSpace : THREE.SRGBColorSpace;
    if (like) { t.wrapS = like.wrapS; t.wrapT = like.wrapT; } res(t);
  }, undefined, rej)));
}
// TALLA de las skins: [alto, ancho] para que abulten como el personaje original (los modelos vienen a la misma altura total, contando cuernos, sombreros o espadas). Se mira con tools/comparar_skins.js
const TALLA = {
  sk_cromwan_trueno: [.76, 1], sk_sevora_galaxia: [1.08, 1.08], sk_carl_galaxia: [1, 1], sk_paira_heroe: [.92, 1.08], sk_umbra_caballero: [1.08, 1.25], sk_duno_fuego: [1.06, .94], sk_sise_chaman: [1, .93], sk_clomny_zombi: [1, 1.13], sk_syle_zombi: [1, 1], sk_gabriel_zombi: [1, 1], sk_eiv_musica: [.92, .92], sk_treason_jeque: [.94, .9], sk_barwinn_herculeo: [.95, 1],
  sk_jaspe: [.98, .88], sk_rix_faraon: [1, 1.18], sk_bushi_heroe: [1.03, 1.14], sk_coggy_lunar: [1, 1.1], sk_kairo_musica: [1, 1.1], sk_pomona: [1, 1.12], sk_nelu: [1, 1.12], sk_rogue_lava: [1, 1.1], sk_orion_lava: [1, 1.1], sk_batisko: [1, 1.1],
};
// En el campo y en la plaza se ven pequeños: se dibuja la misma malla con unos 7.000 triángulos (tools/aligerar.js lod). En la ficha y en el inicio, la completa.
import { LOD } from './lod.js?v=20270101o';
const _lod = new WeakMap(), _bin = {};
function aligera(rig, file, sc) {
  if (!(rig.inGame || rig.lejos) || !LOD.has(file)) return; let m = null; sc.traverse(o => { if (o.isMesh) m = m || o; }); if (!m) return; const g = m.geometry, pon = () => { m.geometry = _lod.get(g); }; if (_lod.has(g)) return pon();
  (_bin[file] || (_bin[file] = fetch(`assets/models/lod/${file}.bin`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => { delete _bin[file]; return null; }))).then(b => {
    if (!b) return; if (!_lod.has(g)) { const [n, k] = new Uint32Array(b, 0, 2); if (n !== g.attributes.position.count) return; const q = new THREE.BufferGeometry(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(b, 8, k) : new Uint16Array(b, 8, k), 1)); _lod.set(g, q); for (const S of _gpu.values()) if (S.has(g)) S.add(q); }
    pon(); });
}
function createSkinned(type, skinTex = null, extra = {}) {
  const skinFile = skinTex && skinTex.startsWith('glb:') ? skinTex.slice(4) : null; if (skinFile) skinTex = null;   // skin con modelo propio (mismo esqueleto y animaciones)
  const ICE_EYES = skinFile === 'sk_jaspe';   // Jaspe navideño: en furia los ojos brillan azul hielo, no morado
  let cfg; const [ALTO, ANCHO] = TALLA[skinFile] || [1, 1]; cfg = ALTO === 1 ? SKIN[type] : { ...SKIN[type], h: SKIN[type].h * ALTO };
  if (skinFile === 'sk_kairo_musica') cfg = { ...cfg, open: { file: 'sk_kairo_musica_ojos' } };   // sus ojos abiertos (tools/ojos_kairo_musica.py)
  if (skinFile === 'sk_eiv_musica') cfg = { ...cfg, muzzle: { pos: [0, .34, .62], bone: 'ship' } };   // el rayo sale de las teclas
  const root = new THREE.Group(), all = new THREE.Group(); root.add(all);
  const mats = [], acts = {}, tintC = new THREE.Color(1, 1, 1); let mixer = null, plant = null, tongue = null, alt = null;
  const rig = {
    type, root, g: { root, all }, mats: {}, sp: {}, height: cfg.h * 1.02, atkT: -1, supT: -1, flashK: 0, walkW: 0, cheerW: 0, baseW: 1, one: null,
    play(name) {
      if (name === 'attack' && plant) { plant.t = 0; plant.target = null; }
      if (this.grip && (name === 'attack' || name === 'attack2')) { this.grip.t = 0; this.grip.dir = name === 'attack' ? 1 : -1; }
      const a = acts[name]; if (!a) return;
      if (this.one && this.one !== a) this.one.stop();
      a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = false; a.setEffectiveWeight(1); a.play(); this.one = a;
      if (alt) { if (alt.one) alt.one.stop(); const b = alt.acts[name]; if (b) { b.reset(); b.setLoop(THREE.LoopOnce, 1); b.setEffectiveWeight(1); b.play(); alt.one = b; } }
    },
    // la planta del brazo se estira hasta el objetivo (función que da su posición en el mundo)
    vineTo(fn) { if (plant) plant.target = fn; },
    // esconde un objeto de la mano (p. ej. la bomba de Peipo) mientras vuela, y lo vuelve a mostrar
    hideProp(delay, dur) { this.propT = { at: delay, until: delay + dur, t: 0 }; },
    hideFeet(dur) { this.feetT = dur; },
    // Báltor (★2): los 4 esqueletos sueltan el trono (sus huesos se esconden) y el trono baja al suelo; false lo deja como al principio
    bearersOff(on) { this.bearOff = on; if (!on && this.bearB) { for (const b of this.bearB) b.scale.setScalar(1); all.position.y = 0; } },
    // muestra / esconde el objeto de la mano (el hueso de Rix)
    propShow(on) { if (this.propBone) this.propBone.scale.setScalar(on ? 1 : 1e-3); },
    // malabares de Clomny: n = martillos totales, have = los que tiene en el aire, gold = cuántos son dorados, dia = uno de diamante
    juggleSet(o) { this.jugIni = o; if (this.jug) Object.assign(this.jug.st, o); },
    // modelo alternativo durante un rato (Kairo con los ojos abiertos en el súper)
    altFor(sec) { this.altT = sec; },
    // lengua de Bolab: sale de la boca hasta el objetivo (fn da su posición en el mundo; null = hacia delante)
    tongueTo(fn) { if (tongue) { tongue.t = 0; tongue.target = fn; } },
    // Maxer 2.0: se transforma en coche (montaje rápido) y vuelve a ser robot (desmontaje)
    carMode(on, speed = 3) {
      const C = this.car; if (!C) return; C.on = on;
      const run = (n, loop) => { const a = C.acts[n]; if (!a) return; if (C.one && C.one !== a) C.one.stop(); a.reset(); a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1); a.clampWhenFinished = !loop; a.timeScale = speed; a.setEffectiveWeight(1); a.play(); C.one = a; };
      if (on) { C.sc.visible = true; this.mainSc.visible = false; run('super'); C.t = 0; C.drive = false; }
      else { run('desmontaje'); C.t = 0; C.back = (C.acts.desmontaje ? C.acts.desmontaje.getClip().duration : .5) / speed; }
    },
    carReset() { const C = this.car; if (C) { C.sc.visible = false; C.on = false; C.back = null; if (C.one) C.one.stop(); } if (this.mainSc) this.mainSc.visible = true; },
    carDrive() { const C = this.car; if (C && C.acts.walk) { C.one && C.one.stop(); const a = C.acts.walk; a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.timeScale = 4; a.setEffectiveWeight(1); a.play(); C.one = a; } },
    tint(r, g, b) { tintC.setRGB(r, g, b); this.flashK = -1; this.flash(0); },
    // ojos de otro color (Jaspe en furia): cambia a una copia de la textura con los ojos amarillos teñidos de morado
    eyes(on) { this.eyesOn = on; mats.forEach(mt => { const alt = mt.userData.eyeMap; if (alt) { mt.map = on ? alt : mt.userData.baseMap; mt.needsUpdate = true; } }); },
    flash(k) {
      if (k === this.flashK) return; this.flashK = k;
      mats.forEach(m => m.color.copy(tintC).multiplyScalar(1 + k * 1.6));
    },
    update(dt, o = {}) {
      if (!mixer) return;
      if (tongue) updateTongue(dt);
      const busy = this.one && this.one.isRunning(), f = Math.min(1, dt * 10);
      this.walkW += ((o.moving ? 1 : 0) - this.walkW) * f;
      this.cheerW += ((o.cheer ? 1 : 0) - this.cheerW) * f;
      this.baseW += ((busy ? 0 : 1) - this.baseW) * Math.min(1, dt * 18);
      const soft = SOFT_CHEER[type] || !acts.cheer, cw = soft ? 0 : this.cheerW;
      acts.idle.setEffectiveWeight(this.baseW * (1 - this.walkW) * (1 - cw) * (IDLE_K[type] || 1));
      acts.walk.setEffectiveWeight(this.baseW * this.walkW * (1 - cw));
      if (acts.cheer) acts.cheer.setEffectiveWeight(this.baseW * cw);
      if (soft) {   // celebración suave: saltitos y un pequeño giro (el cuerpo no se deforma)
        this.hopT = (this.hopT || 0) + dt; const k = this.cheerW;
        all.position.y = Math.abs(Math.sin(this.hopT * 7)) * .06 * cfg.h * k; all.rotation.y = Math.sin(this.hopT * 3.5) * .2 * k;
      }
      mixer.update(dt);
      if (rig.bombilla) rig.bombilla(performance.now() / 1000, dt);
      if (this.bearOff && this.bearB) { for (const b of this.bearB) b.scale.setScalar(1e-3); all.position.y = -cfg.bearers.drop * cfg.h; }
      if (this.propT && this.propBone) { const P = this.propT; P.t += dt; const hid = P.t >= P.at && P.t < P.until; const g = P.t >= P.until ? Math.min(1, (P.t - P.until) / .25) : 1;
        this.propBone.scale.setScalar(hid ? 1e-3 : g); if (P.t > P.until + .3) { this.propT = null; this.propBone.scale.setScalar(1); } }
      if (plant) updatePlant(dt);
      if (this.grip) updateGrip(this.grip, dt);
      if (this.jug) updateJuggle(this.jug, dt);
      if (this.feet) {
        if (this.feetT > 0) this.feetT -= dt; this.feet.visible = !(this.feetT > 0) && !(this.tumble && !this.inGame);
        if (this.feetBone) { this.feetBone.updateWorldMatrix(true, false); this.feet.position.copy(all.worldToLocal(this.feetBone.localToWorld(this.feetLocal.clone()))); this.feet.position.y += Math.sin(performance.now() / 260) * .012; if (!this.tumble) this.feet.rotation.y += dt * 1.2; }
      }
      if (this.car && this.car.mixer && (this.car.on || this.car.sc.visible)) {
        const C = this.car; C.mixer.update(dt); C.t += dt;
        if (!C.on && C.back != null && C.t >= C.back) { C.sc.visible = false; this.mainSc.visible = true; C.back = null; if (C.one) C.one.stop(); }
      }
      if (alt && alt.mixer) {
        if (this.altT > 0) this.altT -= dt;
        const open = (tongue && tongue.t >= 0) || this.altT > 0;   // solo se anima mientras se ve
        if (open || alt.one && alt.one.isRunning()) { for (const n of ['idle', 'walk', 'cheer']) if (alt.acts[n] && acts[n]) { alt.acts[n].setEffectiveWeight(acts[n].getEffectiveWeight()); if (!alt.sc.visible) alt.acts[n].time = acts[n].time; } alt.mixer.update(dt); }
        alt.sc.visible = open; this.mainSc.visible = !open;   // boca abierta mientras saca la lengua / ojos abiertos
      }
    },
  };
  const attach = g => {
    const sc = cloneSkinned(g.scene); aligera(rig, skinFile || cfg.file, sc);
    sc.traverse(ob => { if (ob.isMesh) { if (ob.material.map) ob.material.map.anisotropy = 4; ob.material = new THREE.MeshBasicMaterial({ map: ob.material.map, side: cfg.double ? THREE.DoubleSide : THREE.FrontSide }); mats.push(ob.material); ob.castShadow = true; ob.frustumCulled = false;   // double: sin huecos si la malla tiene caras giradas
      if (cfg.oscuro && ob.material.map) ob.material.map = oscuraTexture(ob.material.map);
      if (cfg.gray && ob.material.map) ob.material.map = grayTexture(ob.material.map);
      if (cfg.eyes && ob.material.map) { const mt = ob.material; mt.userData.baseMap = mt.map; mt.userData.eyeMap = eyeTexture(mt.map, ICE_EYES); } } });
    sc.scale.set(cfg.h * ANCHO, cfg.h, cfg.h * ANCHO); if (cfg.dy) sc.position.y = cfg.dy * cfg.h; all.add(sc); rig.mainSc = sc;
    if (cfg.prop) rig.propBone = sc.getObjectByName(cfg.prop) || null;
    if (cfg.bearers) rig.bearB = cfg.bearers.bones.map(n => sc.getObjectByName(n)).filter(Boolean);   // objeto de la mano (bomba de Peipo, hueso de Rix)
    if (skinTex && mats[0]) skinTexture(skinTex, mats[0].map).then(t => mats.forEach(mt => { mt.map = t; mt.needsUpdate = true; })).catch(e => console.error('skin', skinTex, e));
    // Bolab: modelo con la boca abierta (se ve mientras saca la lengua) y la lengua 3D (se borraron sin querer en un cambio de Paira)
    if (cfg.alt) _loader.load(`assets/models/${cfg.alt.file}.glb`, ga => {
      const s2 = cloneSkinned(ga.scene); aligera(rig, cfg.alt.file, s2); s2.traverse(ob => { if (ob.isMesh) { ob.material = new THREE.MeshBasicMaterial({ map: ob.material.map }); mats.push(ob.material); ob.frustumCulled = false; } });
      s2.scale.set(ANCHO, 1, ANCHO).multiplyScalar(cfg.h * cfg.alt.scale); s2.visible = false; all.add(s2);
      const m2 = new THREE.AnimationMixer(s2), a2 = {}; for (const c of ga.animations) a2[c.name] = m2.clipAction(c);
      for (const n of ['idle', 'walk', 'cheer']) if (a2[n]) a2[n].play();
      alt = { sc: s2, mixer: m2, acts: a2, one: null }; rig.flashK = -1; rig.flash(0);
    });
    if (cfg.car) _loader.load(`assets/models/${cfg.car.file}.glb`, gc => {   // coche de Maxer 2.0 (solo se ve en el súper)
      const s3 = cloneSkinned(gc.scene); aligera(rig, cfg.car.file, s3); s3.traverse(ob => { if (ob.isMesh) { ob.material = new THREE.MeshBasicMaterial({ map: ob.material.map }); mats.push(ob.material); ob.frustumCulled = false; } });
      s3.scale.setScalar(cfg.h * cfg.car.scale); s3.visible = false; all.add(s3);
      const m3 = new THREE.AnimationMixer(s3), a3 = {}; for (const c of gc.animations) a3[c.name] = m3.clipAction(c);
      rig.car = { sc: s3, mixer: m3, acts: a3, one: null, on: false, t: 0, back: null }; rig.flashK = -1; rig.flash(0);
    });
    if (cfg.tongue) {
      const g = new THREE.Group(), inner = createProp(cfg.tongue.file, 1, false); if (skinFile === 'sk_bolab_chocolate') inner.userData.mat.color.setRGB(.5, .42, .2); inner.scale.set(1, cfg.tongue.width, cfg.tongue.width); g.add(inner); g.visible = false; all.add(g);
      tongue = { g, t: -1, target: null, dur: .55, o: new THREE.Vector3(...cfg.tongue.origin).multiplyScalar(cfg.h * (cfg.alt ? cfg.alt.scale : 1)) };
    }
    if (cfg.grip) {   // bate agarrado por el mango: el pivote va pegado al puño y el bate gira alrededor de la mano
      const G = cfg.grip, bone = sc.getObjectByName(G.bone), pivot = new THREE.Group(), bat = createProp(G.file, G.size, false);
      bat.position.y = -G.grip * G.size; pivot.add(bat); all.add(pivot);
      sc.updateWorldMatrix(true, true);
      const fistLocal = bone ? bone.worldToLocal(sc.localToWorld(new THREE.Vector3(...G.fist))) : null;
      rig.grip = { pivot, bone, fistLocal, t: -1, dir: 1, rest: G.rest || [-.32, 1, .18] };
    }
    if (cfg.juggle) {   // martillos de malabares (normales, dorados y de diamante): vuelan en círculo delante de la cara
      const J = skinFile === 'sk_clomny_zombi' ? { ...cfg.juggle, file: 'zombi_brazo' } : cfg.juggle, mk = f => { const g = createProp(f, J.size); g.visible = false; all.add(g); return g; };
      const pool = { n: [], o: [], d: [] };
      for (let i = 0; i < 5; i++) { pool.n.push(mk(J.file)); pool.o.push(mk(J.file + '_oro')); pool.d.push(mk(J.file + '_diamante')); }
      rig.jug = { pool, t: Math.random() * 3, h: cfg.h, st: { n: 3, have: 3, gold: 0, dia: false, ...rig.jugIni } };
    }
    if (extra.elfo) elfHat(sc);
    if (skinFile === 'sk_dirk') handKnives(sc);
    if (cfg.feet) {   // objeto suelto del modelo (el balón de Ayew, flotando sobre su mano izquierda: sigue a ese hueso)
      // skin Remate limpio: su pelota es un arbusto del desierto (plano): solo se ve en partida y siempre de cara a la cámara
      const F = skinFile === 'sk_ayew' ? { ...cfg.feet, file: 'sk_ayew_arbusto', size: cfg.feet.size * 1.05 } : skinFile === 'sk_istian_elfo' ? { ...cfg.feet, file: 'sk_istian_hielo' } : skinFile === 'sk_duno_fuego' ? { ...cfg.feet, file: 'sk_duno_bola', size: .367, pos: [.256, .668, .215] } : cfg.feet, f = createProp(F.file, F.size); f.position.set(...F.pos.map((v, i) => v * cfg.h * (i === 1 ? 1 : ANCHO))); all.add(f); rig.feet = f;
      rig.tumble = skinFile === 'sk_ayew';
      const bone = F.bone && sc.getObjectByName(F.bone);
      if (bone) { sc.updateWorldMatrix(true, true); rig.feetBone = bone; rig.feetLocal = bone.worldToLocal(sc.localToWorld(new THREE.Vector3(...F.pos))); }
    }
    for (const mz of ['muzzle', 'muzzle2']) if (cfg[mz]) {   // punto del que sale el ataque (ojo de Ogul, boca de Feirón): sigue al hueso con la animación
      const M = cfg[mz], bone = sc.getObjectByName(M.bone) || sc.getObjectByName(M.bone.replace('.', '')); sc.updateWorldMatrix(true, true);
      const loc = bone ? bone.worldToLocal(sc.localToWorld(new THREE.Vector3(...M.pos))) : null;
      rig[mz] = v => { if (bone) { bone.updateWorldMatrix(true, false); return bone.localToWorld(v.copy(loc)); } sc.updateWorldMatrix(true, false); return sc.localToWorld(v.set(...M.pos)); };
    }
    if (cfg.bombilla && rig.muzzle) {   // Lumo: su bombilla encendida (halo que sigue al hueso y late; más fuerte al atacar)
      const m = new THREE.SpriteMaterial({ map: glowTex(), color: 0xffdf55, transparent: true, opacity: .8, depthWrite: false }), o = new THREE.Sprite(m); o.renderOrder = 3; all.add(o); let b = 0, t0 = 0; rig.brilla = k => { b = Math.max(b, k); };
      rig.bombilla = (t, dt) => { b = Math.max(0, b - dt * 1.6); all.worldToLocal(rig.muzzle(o.position)); o.scale.setScalar(cfg.bombilla * (1 + .06 * Math.sin(t * 3) + b * .7)); m.opacity = Math.min(1, .46 + .06 * Math.sin(t * 3) + b * .5); };
    }
    if (cfg.pot) {   // Feirón: olla cerrada (se esconde dentro durante el súper)
      const krk = skinFile === 'sk_feiron_kraken', pot = createProp(krk ? 'sk_feiron_olla' : cfg.pot, krk ? cfg.h * .8 : cfg.h, false); pot.visible = false; all.add(pot);
      rig.setPot = on => { pot.visible = on; sc.visible = !on; };
    }
    if (cfg.plant) {
      // la plantita de su diseño tiene su propio hueso: se estira hacia el enemigo con un tallo y muerde
      const bone = sc.getObjectByName(cfg.plant.bone);
      plant = bone && { bone, s0: bone.scale.clone(), t: -1, target: null, dur: .6, m: null };
      if (plant) _loader.load(`assets/models/sevora_planta${skinFile === 'sk_sevora_galaxia' ? '_galaxia' : ''}.glb`, gp => {   // planta con mandíbulas y raíz trenzada (tools/blender/sevora_planta.py)
        const mt = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), head = new THREE.Group(), get = n => { let q = null; gp.scene.traverse(o => { if (o.isMesh && o.name === n) q = o; }); const k = new THREE.Mesh(q.geometry, mt); k.position.copy(q.position); k.frustumCulled = false; k.castShadow = true; return k; };
        const up = get('arriba'), lo = get('abajo'), src = get('raiz').geometry, geo = src.clone(), root = new THREE.Mesh(geo, mt); root.frustumCulled = false;
        head.add(up, lo); head.visible = root.visible = false; all.add(head, root); mats.push(mt); plant.m = { head, up, lo, root, geo, base: src.attributes.position.array }; rig.flashK = -1; rig.flash(0);
      }, undefined, e => console.error('planta de Sevora', e));
    }
    mixer = new THREE.AnimationMixer(sc);
    for (const c of g.animations) acts[c.name] = mixer.clipAction(c);
    for (const n of ['idle', 'walk', 'cheer']) if (acts[n]) { acts[n].play(); acts[n].setEffectiveWeight(n === 'idle' ? 1 : 0); }
    acts.idle.time = Math.random() * acts.idle.getClip().duration;
    rig.flashK = -1; rig.flash(0);
    if (cfg.open) _loader.load(`assets/models/${cfg.open.file}.glb`, g2 => {   // mismo esqueleto y animaciones: se ve en su lugar cuando toca
      const s2 = cloneSkinned(g2.scene); aligera(rig, cfg.open.file, s2);
      s2.traverse(ob => { if (ob.isMesh) { ob.material = new THREE.MeshBasicMaterial({ map: ob.material.map }); mats.push(ob.material); ob.frustumCulled = false; } });
      s2.scale.set(cfg.h * ANCHO, cfg.h, cfg.h * ANCHO); s2.visible = false; all.add(s2);
      const m2 = new THREE.AnimationMixer(s2), a2 = {};
      for (const c of g2.animations) a2[c.name] = m2.clipAction(c);
      for (const n of ['idle', 'walk', 'cheer']) if (a2[n]) { a2[n].play(); a2[n].setEffectiveWeight(n === 'idle' ? 1 : 0); }
      if (a2.idle) a2.idle.time = acts.idle.time;
      alt = { sc: s2, mixer: m2, acts: a2, one: null }; rig.flashK = -1; rig.flash(0);
    }, undefined, e => console.error('modelo alternativo', type, e));
  };
  // si la descarga falla (mala cobertura), se vuelve a intentar sola unas cuantas veces en vez de quedarse invisible
  let tries = 0; const go = () => loadSkin(type, skinFile || undefined).then(attach).catch(e => { console.error('modelo animado', type, e); if (++tries < 6) setTimeout(go, 2500 * tries); }); go();
  const _h = new THREE.Vector3(), _t = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), X1 = new THREE.Vector3(1, 0, 0);
  function updateTongue(dt) {
    const T = tongue; if (T.t < 0) return;
    T.t += dt / T.dur; const k = Math.min(1, T.t);
    const ext = k < .4 ? 1 - Math.pow(1 - k / .4, 2) : k < .55 ? 1 : 1 - (k - .55) / .45;
    if (T.target) { _t.copy(T.target()); all.worldToLocal(_t); } else _t.set(T.o.x, T.o.y - .1, T.o.z + 1.4);
    _d.subVectors(_t, T.o); const L = Math.max(.1, _d.length() - .1); _d.normalize();
    T.g.position.copy(T.o); T.g.quaternion.setFromUnitVectors(X1, _d); T.g.scale.set(Math.max(.02, L * ext), 1, 1); T.g.visible = ext > .02;
    if (T.t >= 1) { T.t = -1; T.g.visible = false; }
  }
  const _w = new THREE.Vector3(), _fw = new THREE.Vector3(), _pq = new THREE.Quaternion();
  const _gy = new THREE.Vector3(0, 1, 0), _gd = new THREE.Vector3();
  function updateGrip(G, dt) {
    if (!G.bone) return;
    G.pivot.position.copy(all.worldToLocal(G.bone.localToWorld(G.fistLocal.clone())));
    // dirección del bate (en el espacio del personaje: x = su izquierda, z = delante)
    const rest = G.rest;   // en reposo (Paira: al hombro, hacia atrás por su izquierda)
    let d = rest;
    if (G.t >= 0) {
      G.t += dt; const t = G.t, s = G.dir;   // s = 1: barre hacia su izquierda
      const sweep = th => [Math.sin(th) , .18, Math.cos(th)];
      const a0 = s > 0 ? -1.95 : Math.atan2(rest[0], rest[2]), a1 = s > 0 ? 1.25 : -1.25;   // s=1: barre hacia su izquierda; s=-1: desde el hombro hacia su derecha
      const lerp = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k), ease = k => k * k * (3 - 2 * k);
      if (t < .08) d = lerp(rest, sweep(a0), ease(t / .08));
      else if (t < .2) d = sweep(a0 + (a1 - a0) * ease((t - .08) / .12));
      else if (t < .28) d = sweep(a1 + s * .25 * ((t - .2) / .08));
      else if (t < .45) d = lerp(sweep(a1 + s * .25), rest, ease((t - .28) / .17));
      else G.t = -1;
    }
    _gd.set(d[0], d[1], d[2]).normalize(); G.pivot.quaternion.setFromUnitVectors(_gy, _gd);
  }
  function updateJuggle(J, dt) {
    const S = J.st, k = Math.max(0, Math.min(5, S.have | 0)), h = J.h, spd = S.n > 3 ? 1.25 : 1;
    J.t += dt * spd;
    for (let i = 0; i < 5; i++) {
      const dia = S.dia && i === k - 1, gold = !dia && i < S.gold;
      const show = i < k ? (dia ? 'd' : gold ? 'o' : 'n') : '';
      for (const kind of ['n', 'o', 'd']) {
        const g = J.pool[kind][i], on = kind === show; g.visible = on;
        if (!on) continue;
        const ph = (J.t / 1.1 + i / Math.max(1, k)) % 1, a = ph * Math.PI * 2;
        g.position.set(Math.cos(a) * .3 * h, (.86 + Math.sin(a) * .46) * h, .3 * h);
        g.rotation.set(.25, 0, -a * 2 - Math.PI / 2);
      }
    }
  }
  // Básico de Sevora: la planta de la mano sale disparada con su raíz, muerde y vuelve. Nada se estira: la raíz va SALIENDO de la mano.
  const _pc = Array.from({ length: 17 }, () => ({ p: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3() }));
  function updatePlant(dt) {
    const P = plant, B = P.bone, M = P.m; let ext = 0, k = 0;
    if (P.t >= 0) {
      P.t += dt / P.dur; k = Math.min(1, P.t);
      ext = k < .38 ? 1 - Math.pow(1 - k / .38, 3) : k < .58 ? 1 : 1 - Math.pow((k - .58) / .42, 2);
      if (P.t >= 1) { P.t = -1; ext = 0; }
    }
    const on = !!M && ext > .02;
    if (M) M.head.visible = M.root.visible = on;
    if (!on) { B.scale.copy(P.s0); return; }
    B.updateWorldMatrix(true, false); const a = all.worldToLocal(B.getWorldPosition(new THREE.Vector3())); B.scale.setScalar(1e-3);   // la de la mano es la que sale: mientras tanto no está ahí
    const H = cfg.h, R = H * (.13 + .045 * Math.min(1, ext * 2));   // tamaño de la cabeza
    if (P.target) all.worldToLocal(_t.copy(P.target())); else _t.set(a.x * .5, a.y, 1.5 * H);
    _d.subVectors(_t, a); const dist = _d.length() || 1; _d.divideScalar(dist);
    const L = Math.max(.02, (dist - R * 1.1) * ext), side = _w.set(-_d.z, 0, _d.x).normalize(), n = _pc.length - 1;
    // camino de la raíz: serpentea un poco y hace un arco
    for (let i = 0; i <= n; i++) { const q = i / n, e = Math.sin(q * Math.PI); _pc[i].p.copy(a).addScaledVector(_d, L * q).addScaledVector(side, e * Math.sin(q * 8 + k * 16) * .07 * H * Math.min(1, L)); _pc[i].p.y += e * .1 * H * Math.min(1, L); }
    let len = 0; for (let i = 0; i <= n; i++) { const c = _pc[i], q0 = _pc[Math.max(0, i - 1)].p, q1 = _pc[Math.min(n, i + 1)].p; _fw.subVectors(q1, q0).normalize(); c.a.crossVectors(_gy, _fw).normalize(); c.b.crossVectors(_fw, c.a); if (i) len += c.p.distanceTo(_pc[i - 1].p); }
    // cabeza: mira al objetivo; abre la boca al salir, ¡ñam! al llegar y mastica
    const end = _pc[n].p, open = k < .3 ? .15 + k / .3 * .75 : k < .4 ? .9 * (1 - (k - .3) / .1) : k < .58 ? .22 * Math.abs(Math.sin((k - .4) * 35)) : .12;
    M.head.position.copy(end); M.head.quaternion.setFromUnitVectors(_h.set(0, 0, 1), _d); M.head.scale.setScalar(R); M.up.rotation.x = -open; M.lo.rotation.x = open * .7;
    // raíz: cada punto va a su sitio del camino contando desde la cabeza; lo que aún no ha salido queda recogido en la mano
    const src = M.base, pos = M.geo.attributes.position, out = pos.array, gr = R * .8;
    for (let i = 0; i < out.length; i += 3) {
      const s = -src[i + 2] * gr, u = Math.max(0, 1 - s / len) * n, j = Math.min(n - 1, u | 0), f = u - j, A = _pc[j], C = _pc[j + 1], w = Math.min(1, Math.max(0, (len - s) / (gr * 1.2))) * gr, x = src[i] * w, y = src[i + 1] * w;
      out[i] = A.p.x + (C.p.x - A.p.x) * f + (A.a.x + (C.a.x - A.a.x) * f) * x + (A.b.x + (C.b.x - A.b.x) * f) * y;
      out[i + 1] = A.p.y + (C.p.y - A.p.y) * f + (A.a.y + (C.a.y - A.a.y) * f) * x + (A.b.y + (C.b.y - A.b.y) * f) * y;
      out[i + 2] = A.p.z + (C.p.z - A.p.z) * f + (A.a.z + (C.a.z - A.a.z) * f) * x + (A.b.z + (C.b.z - A.b.z) * f) * y;
    }
    pos.needsUpdate = true;
  }
  return rig;
}
export function createCharacter(type, skinTex = null) {
  // invocaciones de una skin: ciervo de lava (Wyrex) y esqueletos con gorro de elfo (Báltor de las nieves)
  if (type === 'reno' && skinTex === 'glb:sk_wirex') return createStatic('reno_lava');
  if (type === 'esqueleto' && skinTex === 'glb:sk_baltor_nieve') return createSkinned(type, null, { elfo: true });
  if (type === 'murci') return createWildBat();
  if (SKIN[type]) return createSkinned(type, skinTex);
  if (GLB[type]) return createStatic(type);
  const bp = BP[type] || (BP[type] = BUILDERS[type]());
  const g = {}, mats = {}, sp = {};
  for (const [name, d] of Object.entries(bp.groups)) {
    const o = new THREE.Group(); o.name = name; g[name] = o;
    if (d.parent) { const pa = bp.groups[d.parent].abs; o.position.set(d.abs[0] - pa[0], d.abs[1] - pa[1], d.abs[2] - pa[2]); g[d.parent].add(o); }
    o.rotation.set(...d.rot); o.userData.py = o.position.y;
  }
  if (bp.modelScale) g.root.scale.setScalar(1), g.all.scale.setScalar(bp.modelScale);
  for (const [k, f] of Object.entries(bp.mats)) {
    const m = mats[k] = f();
    if (m.emissive) { m.userData.e0 = m.emissive.clone().multiplyScalar(m.emissiveIntensity ?? 1); }
  }
  for (const bt of bp.batches) {
    const m = new THREE.Mesh(bt.geometry, mats[bt.mat]);
    const lit = !(bp.noShadow || []).includes(bt.mat);
    m.castShadow = lit; m.receiveShadow = false; if (!lit) m.renderOrder = 2;
    g[bt.group].add(m);
  }
  for (const s of bp.sprites) {
    const m = new THREE.SpriteMaterial({ map: glowTex(), color: s.color, transparent: true, opacity: s.opacity, blending: THREE.AdditiveBlending, depthWrite: false });
    const o = new THREE.Sprite(m), ab = bp.groups[s.group].abs;
    o.position.set(...(s.local ? s.p : [s.p[0] - ab[0], s.p[1] - ab[1], s.p[2] - ab[2]])); o.scale.set(s.sx, s.sy, 1); o.renderOrder = 3;
    g[s.group].add(o); sp[s.name] = o;
  }
  const rig = {
    type, root: g.root, g, mats, sp, height: bp.height, t: Math.random() * 10, walkT: 0, walkW: 0, atkT: -1, supT: -1, cheer: 0, flashK: 0,
    play(name) { if (name === 'attack') { this.atkT = 0; this.supT = -1; } else if (name === 'super') { this.supT = 0; this.atkT = -1; } },
    flash(k) {
      if (k === this.flashK) return; this.flashK = k;
      for (const m of Object.values(mats)) if (m.userData.e0) { m.emissive.copy(m.userData.e0).addScalar(k * 0.75); if (m !== mats.jade) m.emissiveIntensity = 1; }
    },
    update(dt, o = {}) {
      this.t += dt;
      this.walkW += ((o.moving ? 1 : 0) - this.walkW) * Math.min(1, dt * 10);
      if (this.walkW > 0.02) this.walkT += dt; else this.walkT = 0;
      if (this.atkT >= 0) { this.atkT += dt / bp.durations.attack; if (this.atkT >= 1) this.atkT = -1; }
      if (this.supT >= 0) { this.supT += dt / bp.durations.super; if (this.supT >= 1) this.supT = -1; }
      this.cheer = o.cheer ? 1 : 0;
      bp.animate(this, this.t, { walk: this.walkW, atk: this.atkT, sup: this.supT, cheer: this.cheer });
    },
  };
  rig.update(0);
  return rig;
}

/* ---------------- iluminación común ---------------- */
export function setupScene(renderer, scene, { shadows = true } = {}) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.add(new THREE.HemisphereLight(0xfff3e6, 0x6a5a9a, 1.5));
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.4); sun.position.set(-4, 10, 7);
  if (shadows) {
    renderer.shadowMap.enabled = !window.__lowGfx; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 6, bottom: -6, near: 1, far: 30 });
    sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
  }
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9fb4ff, 0.9); rim.position.set(3, 4, -6); scene.add(rim);
  return sun;
}
// efectos 3D hechos en Blender (assets/models/fx, tools/blender/fx_efectos.py): colores en los vértices; transparentes para poder desvanecerse
const _fx = {};
export function createFx(name, add = false, solid = false) {   // solid: volumen macizo (el iceberg), se tapa a sí mismo
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: solid, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
  const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.frustumCulled = false;
  (_fx[name] || (_fx[name] = new Promise((res, rej) => _loader.load(`assets/models/fx/${name}.glb`, r => { let g = null; r.scene.traverse(o => { if (o.isMesh && !g) g = o.geometry; });
      const c = g.attributes.color; if (c) { const L = v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4), a = new Float32Array(c.count * 4); for (let i = 0; i < c.count; i++) { a[i * 4] = L(c.getX(i)); a[i * 4 + 1] = L(c.getY(i)); a[i * 4 + 2] = L(c.getZ(i)); a[i * 4 + 3] = c.itemSize > 3 ? c.getW(i) : 1; } g.setAttribute('color', new THREE.BufferAttribute(a, 4)); }   // los colores se pintaron pensando en pantalla (sRGB)
      res(g); }, undefined, rej))))
    .then(g => { m.geometry = g; }).catch(e => console.error('fx', name, e));
  m.userData.dispose = () => mat.dispose();
  return m;
}
setTimeout(() => { for (const n of ['fx_amonra_venda', 'fx_amonra_vueltas', 'fx_amonra_piramide', 'fx_amonra_bloque', 'fx_amonra_sol', 'fx_amonra_luna', 'fx_amonra_ojo', 'fx_amonra_pluma', 'fx_amonra_ra', 'fx_torvo_bala', 'fx_torvo_muro', 'fx_lumo_rayo', 'fx_lumo_destello', 'fx_datura_mano', 'fx_datura_charco', 'fx_puff_soplo', 'fx_puff_remolino', 'fx_dionea_rayo', 'fx_dionea_mandibula', 'fx_dionea_hojas', 'fx_pyro_chorro', 'fx_pyro_nucleo', 'fx_pyro_bola', 'fx_terrer_enredadera', 'fx_cali_semilla', 'fx_cali_brote', 'fx_cali_petalo', 'fx_plumbo_bala', 'fx_plumbo_mira', 'fx_plumbo_laser', 'fx_gabriel_flecha', 'fx_gabriel_corazon', 'fx_joki_bola', 'fx_treason_roja', 'fx_treason_negra', 'fx_treason_oro', 'fx_syle_peon', 'fx_syle_alfil', 'fx_syle_torre', 'fx_syle_caballo', 'fx_syle_rey', 'fx_syle_corona', 'fx_egis_escudo', 'fx_egis_luz', 'fx_nimbo_nube', 'fx_nimbo_trueno', 'fx_nimbo_rayo', 'fx_nimbo_suelo', 'fx_serafo_nota', 'fx_serafo_onda', 'fx_nota', 'fx_glaciar', 'fx_suelo_hielo', 'fx_hielo_trozo', 'fx_burbuja', 'fx_torpedo', 'fx_lago', 'fx_corona', 'fx_cristal', 'fx_gota', 'fx_gota_tinta', 'fx_chorro_tinta', 'fx_chorro_agua', 'fx_charco', 'fx_mancha_tinta', 'fx_quemado', 'fx_llama', 'fx_laser_haz', 'fx_laser_nucleo', 'fx_laser_espiral', 'fx_anillo', 'fx_destello', 'fx_onda', 'fx_chispa', 'fx_granada_nucleo', 'fx_granada_capa', 'fx_eiv_haz', 'fx_eiv_hex', 'fx_eiv_carga', 'fx_eiv_alerta', 'fx_eiv_mira']) createFx(n); }, 2500);   // precarga
// objetos sueltos en 3D (p. ej. el hueso bumerán de Wyrex)
const _prop = {};
export function createProp(file, size, center = true) {
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  (_prop[file] || (_prop[file] = new Promise((res, rej) => _loader.load(`assets/models/${file}.glb`, r => { let me = null; r.scene.traverse(o => { if (o.isMesh && !me) me = o; }); res(me); }, undefined, rej))))
    .then(me => { mat.map = me.material.map; if (me.geometry.attributes.color) mat.vertexColors = true; mat.needsUpdate = true;   // colores en los vértices (cohetes de Fix)
      const mesh = new THREE.Mesh(me.geometry, mat); me.geometry.computeBoundingBox(); const c = me.geometry.boundingBox.getCenter(new THREE.Vector3()); if (center) mesh.position.copy(c).multiplyScalar(-size); mesh.scale.setScalar(size); g.add(mesh); })
    .catch(e => console.error('objeto', file, e));
  g.userData.mat = mat;
  g.userData.dispose = () => mat.dispose();
  return g;
}
/* Bola de energía de sombra de Umbra (umbra_bola.glb, por capas hechas en Blender). Cada capa tiene su material y su giro:
   transparentes (halo, embudo, espirales) con alfa en los vértices; núcleo, cuchillas y cristales opacos. g.userData.tick(t) la anima. */
let _orb = null;
const _orbT = new Map();
function orbTint(geo) {   // mismos colores de vértice pasados a azul celeste (los claros, casi blancos)
  if (_orbT.has(geo)) return _orbT.get(geo);
  const g2 = geo.clone(), c = g2.getAttribute('color');
  if (c) { const a = c.array.slice(), n = c.itemSize; for (let i = 0; i < a.length; i += n) { const l = Math.min(1, .3 * a[i] + .55 * a[i + 1] + .45 * a[i + 2]), w = Math.max(0, (l - .65) / .35);
      a[i] = .3 * l * 1.4 * (1 - w) + w; a[i + 1] = .82 * l * 1.4 * (1 - w) + w; a[i + 2] = Math.min(1, 1.0 * l * 1.5) * (1 - w) + w; }
    g2.setAttribute('color', new THREE.BufferAttribute(a, n, c.normalized)); }
  _orbT.set(geo, g2); return g2;
}
const ORB_ADD = { halo: 1, funnel: 2, arms: 3 }, ORB_SPIN = { funnel: 2.2, arms: 4.2, blades: 1.3, shards: -.55, halo: 0, core: 0 };
export function createOrb(size, tint = null) {   // tint 'celeste': bola de Caros (fuego azul celeste)
  const g = new THREE.Group(), mats = [], parts = [];
  (_orb || (_orb = new Promise((res, rej) => _loader.load('assets/models/umbra_bola.glb', r => res(r.scene), undefined, rej))))
    .then(sc => { sc.traverse(o => { if (!o.isMesh) return; let nm = o.name; for (let p = o; p; p = p.parent) if (ORB_SPIN[p.name] !== undefined) { nm = p.name; break; }
        const add = !!ORB_ADD[nm], m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: add, depthWrite: !add });
        const me = new THREE.Mesh(tint ? orbTint(o.geometry) : o.geometry, m); me.name = nm; me.renderOrder = ORB_ADD[nm] || 0; me.scale.setScalar(size); mats.push(m); parts.push(me); g.add(me); }); })
    .catch(e => console.error('bola', e));
  g.userData.tick = t => { for (const p of parts) { p.rotation.z = -t * ORB_SPIN[p.name]; if (p.name === 'halo') p.scale.setScalar(size * (1 + Math.sin(t * 9) * .06)); } };
  g.userData.dispose = () => mats.forEach(m => m.dispose());
  return g;
}
/* Portal de abducción de Aly (aly_portal.glb, por capas hechas en Blender: tools/blender/aly_portal.py). Se tumba en el suelo.
   g.userData.tick(t, open) lo anima: open 0..1 abre/cierra (escala del aro, haz que sube, remolino que gira). */
const _portal = {};   // por archivo: aly_portal (Aly) y aly_portal_dulce (skin de chuches)
const PORTAL_ADD = { runes: 3, vortex: 2, beam: 5, halo: 1, motes: 6 }, PORTAL_SPIN = { ring: .5, bolts: .5, runes: -1.4, vortex: 3.2, core: 0, beam: .6, halo: 0, shards: .7, motes: -1.1 };
export function createPortal(size, file = 'aly_portal') {
  const g = new THREE.Group(), flat = new THREE.Group(), mats = [], parts = []; flat.rotation.x = -Math.PI / 2; g.add(flat);
  (_portal[file] || (_portal[file] = new Promise((res, rej) => _loader.load(`assets/models/${file}.glb`, r => res(r.scene), undefined, rej))))
    .then(sc => { sc.traverse(o => { if (!o.isMesh) return; let nm = o.name; for (let p = o; p; p = p.parent) if (PORTAL_SPIN[p.name] !== undefined) { nm = p.name; break; }
        const add = !!PORTAL_ADD[nm], sw = file !== 'aly_portal' && (nm === 'vortex' || nm === 'motes'), m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: add, depthWrite: !add, blending: add && !sw ? THREE.AdditiveBlending : THREE.NormalBlending });
        const me = new THREE.Mesh(o.geometry, m); me.name = nm; me.renderOrder = PORTAL_ADD[nm] || 0; me.scale.setScalar(size); mats.push(m); parts.push(me); flat.add(me); }); })
    .catch(e => console.error('portal', e));
  g.userData.tick = (t, open = 1) => {
    const o = Math.max(.001, open), e = 1 - Math.pow(1 - Math.min(1, o), 3);
    for (const p of parts) {
      p.rotation.z = t * PORTAL_SPIN[p.name];
      const n = p.name;
      if (n === 'beam') p.scale.set(size * e, size * e, size * Math.max(.001, Math.min(1, o * 1.4 - .2)));
      else if (n === 'motes') { p.scale.set(size * e, size * e, size * (1 + (t * .8) % .4)); p.position.z = ((t * .9) % .5) * size; }
      else if (n === 'shards') { p.scale.setScalar(size * e); p.position.z = Math.sin(t * 3) * .05 * size; }
      else if (n === 'halo') p.scale.setScalar(size * e * (1 + Math.sin(t * 10) * .05));
      else p.scale.setScalar(size * e);
    }
  };
  g.userData.dispose = () => mats.forEach(m => m.dispose());
  return g;
}
/* Murciélago de Barny (barny_bat.glb: 'body', 'wingR', 'wingL' con colores en los vértices). tint = [r, g, b] multiplica
   sus colores (tandas roja y morada). g.userData.tick(t) aletea. Mira hacia +z. */

const _batT = new Map(), _batF = {};
function batTint(geo, tint) {   // grifo: se tiñe entero según su luz (multiplicar el color dorado no daba morado)
  const k = geo.uuid + tint.join(); if (_batT.has(k)) return _batT.get(k);
  const g2 = geo.clone(), c = g2.getAttribute('color'), a = new Float32Array(c.count * 3);
  for (let i = 0; i < c.count; i++) { const l = .06 + .3 * c.getX(i) + .59 * c.getY(i) + .11 * c.getZ(i); a[i * 3] = l * tint[0]; a[i * 3 + 1] = l * tint[1]; a[i * 3 + 2] = l * tint[2]; }
  g2.setAttribute('color', new THREE.BufferAttribute(a, 3)); _batT.set(k, g2); return g2;
}
export function createBat(size, tint = null, file = null) {
  const g = new THREE.Group(), mats = [], wings = [];
  (_batF[file] || (_batF[file] = new Promise((res, rej) => _loader.load(`assets/models/${file || 'barny_bat'}.glb`, r => res(r.scene), undefined, rej))))
    .then(sc => { sc.traverse(o => { if (!o.isMesh) return;
        const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }); if (tint && !file) m.color.setRGB(...tint); mats.push(m);
        const me = new THREE.Mesh(file && tint ? batTint(o.geometry, tint) : o.geometry, m), nm = o.name || (o.parent && o.parent.name) || '';
        if (/wing/.test(nm)) { const px = (/R/.test(nm) ? -1 : 1) * (file ? .21 : .12), piv = new THREE.Group(); piv.position.x = px * size; me.position.x = -px * size; me.scale.setScalar(size); piv.add(me); piv.userData.s = /R/.test(nm) ? 1 : -1; wings.push(piv); g.add(piv); }
        else { me.scale.setScalar(size); g.add(me); } }); })
    .catch(e => console.error('murciélago', e));
  g.userData.tick = t => { const a = Math.sin(t * 22) * .7; for (const w of wings) w.rotation.z = a * w.userData.s; };
  g.userData.dispose = () => mats.forEach(m => m.dispose());
  return g;
}
/* Moneda 3D (assets/models/moneda.glb, colores en los vértices): se monta en un elemento con su propio lienzo y gira sobre su eje.
   Devuelve una función para liberarla. o.spin = false la deja quieta en o.rot (radianes). */
export function mountCoin(el, o = {}) {
  const size = o.size || 256, dpr = Math.min(2, window.devicePixelRatio || 1);
  let r; try { r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: !!o.keep }); } catch (e) { return null; }
  r.setPixelRatio(dpr); r.setSize(size, size); r.setClearColor(0, 0); r.outputColorSpace = THREE.SRGBColorSpace; r.domElement.style.cssText = 'width:100%;height:100%;display:block';
  el.appendChild(r.domElement);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 20); cam.position.set(0, 0, 2.55);
  sc.add(new THREE.AmbientLight(0xffffff, 1.3)); const k = new THREE.DirectionalLight(0xfff2d0, 2.2); k.position.set(2, 3, 4); sc.add(k); const f = new THREE.DirectionalLight(0x9ac8ff, .9); f.position.set(-3, -1, 2); sc.add(f);
  // o.copias: otros sitios con la misma moneda; se copia la imagen en vez de abrir otro lienzo 3D (el móvil solo admite unos 8)
  const cop = (o.copias || []).map(b => { const c = document.createElement('canvas'); c.width = c.height = Math.round(size * dpr); c.style.cssText = 'width:100%;height:100%;display:block'; b.appendChild(c); return c; });
  const pivot = new THREE.Group(); sc.add(pivot); let alive = true, raf = 0, t0 = performance.now();
  _loader.load('assets/models/moneda.glb', g => {
    let me = null; g.scene.traverse(x => { if (x.isMesh && !me) me = x; }); if (!me || !alive) return;
    const mat = new THREE.MeshBasicMaterial({ map: me.material.map, color: new THREE.Color(1.12, 1.12, 1.12) }), m = new THREE.Mesh(me.geometry, mat);   // colores claros del modelo, sin oscurecer
    me.geometry.computeBoundingBox(); const c = me.geometry.boundingBox.getCenter(new THREE.Vector3()); m.position.sub(c); pivot.add(m);
    pivot.userData.mat = mat;
    if (o.onReady) requestAnimationFrame(() => requestAnimationFrame(o.onReady));   // avisa cuando ya se ve la moneda 3D
  }, undefined, e => console.error('moneda', e));
  let ultm = 0; const loop = () => { if (!alive) return; raf = requestAnimationFrame(loop); const ah = performance.now(); if (ah - ultm < (window.__lowGfx ? 60 : 30)) return; if (!el.offsetParent && !cop.some(c => c.offsetParent)) return; ultm = ah; const t = (ah - t0) / 1000; pivot.rotation.y = o.spin === false ? (o.rot || 0) : t * 2.4; pivot.rotation.x = o.spin === false ? (o.tilt || 0) : Math.sin(t * 1.3) * .12; r.render(sc, cam); for (const c of cop) if (c.offsetParent) { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(r.domElement, 0, 0); } };
  loop();
  return () => { alive = false; cancelAnimationFrame(raf); r.dispose(); try { r.forceContextLoss(); } catch (e) { } r.domElement.remove(); };   // libera el contexto WebGL (el móvil solo admite unos pocos)
}
/* LABORATORIO: la máquina de las llaves (lab_maquina.glb) encima de la mesa del fondo. Las unidades de la escena son píxeles/100 de la
   imagen de fondo (941×1672), así que la máquina queda siempre en su sitio. El orbe y las 3 barras de batería se pintan en el sombreador
   (zonas verdes de la textura, por su posición en el modelo). La llave la lleva el jugador:
   take(archivo, x, y) la saca bajo el dedo, hit/grab la vuelven a coger, move la arrastra (true = encima de la ranura), drop la suelta, run la mete y arranca. */
export function mountLab(el, o = {}) {
  let r; try { r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: !!o.keep }); } catch (e) { return null; }
  r.setClearColor(0, 0); r.outputColorSpace = THREE.SRGBColorSpace; r.domElement.style.cssText = 'width:100%;height:100%;display:block'; el.appendChild(r.domElement);
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-4.7, 4.7, 8.36, -8.36, .1, 60); cam.position.set(0, 0, 30);
  const Y = px => (836 - px) / 100, SZ = 6.3, BASE = Y(1078), U = { orb: { value: new THREE.Color(.13, 1, .06) }, bar: { value: 0 }, barC: { value: new THREE.Color(.13, 1, .06) }, pul: { value: 0 } };
  const mac = new THREE.Group(); mac.position.set(0, BASE, 0); mac.rotation.x = .13; sc.add(mac);
  const blob = (w, h, stops, add) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([p, k]) => g.addColorStop(p, k)); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: !add, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); };
  const sh = blob(8.4, 1.5, [[0, 'rgba(18,8,60,.85)'], [.6, 'rgba(18,8,60,.55)'], [1, 'rgba(18,8,60,0)']]); sh.position.set(0, BASE - .05, -10); sc.add(sh);
  const glow = blob(5.6, 5.6, [[0, 'rgba(255,255,255,.75)'], [.35, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']], true); glow.position.set(0, .451 * SZ, 6); glow.renderOrder = 5; mac.add(glow);
  const flash = blob(12, 12, [[0, '#fff'], [.4, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,0)']], true); flash.position.set(0, BASE + .451 * SZ, 12); flash.renderOrder = 9; flash.material.opacity = 0; sc.add(flash);
  let alive = true, raf = 0, last = performance.now(), job = null, tm = 0; const GREEN = new THREE.Color(.13, 1, .06), mats = [];
  _loader.load('assets/models/lab_maquina.glb', g => { let me = null; g.scene.traverse(x => { if (x.isMesh && !me) me = x; }); if (!me || !alive) return;
    const m = new THREE.MeshBasicMaterial({ map: me.material.map }); mats.push(m);
    m.onBeforeCompile = s => { s.uniforms.uOrb = U.orb; s.uniforms.uBar = U.bar; s.uniforms.uBarC = U.barC; s.uniforms.uPul = U.pul;
      s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
      s.fragmentShader = 'varying vec3 vP; uniform vec3 uOrb; uniform vec3 uBarC; uniform float uBar; uniform float uPul;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 k = diffuseColor.rgb; float hi = clamp((min(k.r, k.g) - .13) * 1.3, 0., .8);
          if (vP.z > 0. && distance(vP.xy, vec2(0., .451)) < .224) { float v = smoothstep(.08, .3, k.g - k.b); diffuseColor.rgb = mix(k, mix(uOrb, vec3(1.), hi) * (.35 + .65 * k.g) * (1. + uPul * .5), v); }
          else if (vP.z > 0. && vP.x > -.437 && vP.x < -.318 && vP.y > .345 && vP.y < .518) {   // batería: 3 barras, de abajo arriba
            float n = vP.y < .4105 ? 0. : vP.y < .459 ? 1. : 2., f = clamp(uBar - n, 0., 1.), px = (vP.x + .419) / .086, on = step(px, f) * step(.001, f), v = smoothstep(.03, .25, k.g - k.b);
            diffuseColor.rgb = mix(k * vec3(.5, .35, .6), mix(vec3(.02, .05, .04) + k.g * .035, mix(uBarC, vec3(1.), hi * .8) * k.g, on), v); } }`); };
    const q = new THREE.Mesh(me.geometry, m); q.scale.setScalar(SZ); mac.add(q); o.onReady && o.onReady(); }, undefined, e => console.error('máquina', e));
  const N = 46, pp = new Float32Array(N * 3), pd = Array.from({ length: N }, () => ({ a: Math.random() * 6.28, k: Math.random(), r: 2.6 + Math.random() * 2.2 })), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pm = new THREE.PointsMaterial({ map: glow.material.map, size: 16, sizeAttenuation: false, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }), pts = new THREE.Points(pg, pm); pts.renderOrder = 6; pts.frustumCulled = false; sc.add(pts);
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; const d = Math.min(2, window.devicePixelRatio || 1); if (r.domElement.width === Math.round(w * d) && r.domElement.height === Math.round(h * d)) return; r.setPixelRatio(d); r.setSize(w, h, false); cam.left = -8.36 * w / h; cam.right = -cam.left; cam.updateProjectionMatrix(); };
  const ez = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, T2 = .55, T3 = .6, T4 = T3 + 3.1;   // se mete recta · carga
  const slot = new THREE.Vector3(), slotAt = () => { mac.updateMatrixWorld(); return mac.localToWorld(slot.set(.366 * SZ, .376 * SZ, .33 * SZ)); };
  // marco de luz de la ranura: late mientras llevas una llave y se enciende del todo cuando la tienes encima
  const mark = (() => { const c = document.createElement('canvas'); c.width = 182; c.height = 224; const x = c.getContext('2d'); x.lineJoin = 'round'; x.shadowColor = '#fff'; for (const [w, b, a] of [[16, 26, .35], [10, 12, .7], [6, 0, 1]]) { x.lineWidth = w; x.shadowBlur = b; x.strokeStyle = `rgba(255,255,255,${a})`; x.beginPath(); x.roundRect(38, 30, 106, 164, 26); x.stroke(); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(.366 * SZ, .376 * SZ, .37 * SZ); m.renderOrder = 7; mac.add(m); return m; })();
  let H = null, markK = 0;   // H = llave en la mano o suelta por la pantalla: { g (sitio), i (giro), x, y, held, over, a (0 = normal, 1 = mirando a la ranura) }
  const pt = (x, y) => { const b = r.domElement.getBoundingClientRect(), u = 16.72 / b.height; return { x: (x - b.left - b.width / 2) * u, y: (b.top + b.height / 2 - y) * u, w: b.width / 2 * u }; };
  const dropKey = () => { if (!H) return; sc.remove(H.g); H.i.userData.dispose(); H = null; };
  const pose = (h, k) => { h.i.rotation.set(1.15 * k, 1.571 * k, 0); h.g.scale.setScalar(1.35 - .4 * k); };
  (o.keys || []).forEach(f => createProp(f, 1).userData.dispose());   // se dejan cargadas para que salgan al momento
  const loop = () => {
    if (!alive) return; raf = requestAnimationFrame(loop); if (!el.offsetParent && !o.keep) return; size();
    const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; tm += dt;
    let sx = 0, ry = Math.sin(tm * .8) * .05, ch = 0;
    if (job) { const J = job, t = J.t += dt;
      if (J.key) { const h = J.key, k2 = ez(Math.min(1, t / T2)), q = slotAt(), out = Math.max(0, Math.min(1, (t - T3) / .25));
        h.a += (1 - h.a) * Math.min(1, dt * 14); pose(h, h.a); h.g.position.set(q.x, q.y, 4.4 - 2.1 * k2 - 1.2 * out); h.g.scale.multiplyScalar(1 - .2 * k2); h.g.scale.multiplyScalar(1 - out);
        if (k2 >= 1 && !J.in) { J.in = 1; J.on('mete'); } if (out >= 1) { sc.remove(h.g); h.i.userData.dispose(); J.key = null; } }
      if (t > T3) { ch = Math.min(1, (t - T3) / (T4 - T3)); const n = Math.floor(ch * 3 + 1e-6); if (n > J.n) { J.n = n; J.on('barra', n); }
        U.bar.value = ch * 3; const c = Math.min(1, ch * 2.2); U.orb.value.copy(GREEN).lerp(J.col, c); U.barC.value.copy(U.orb.value); sx = Math.sin(tm * 70) * .05 * ch * ch; ry *= 1 - ch; }
      if (t > T4) { const f = (t - T4) / .45; flash.material.opacity = Math.max(0, f < .35 ? f / .35 : 1 - (f - .35) / .65); flash.scale.setScalar(.6 + f * 1.2); if (f >= .3 && !J.end) { J.end = 1; J.on('premio'); }
        if (f >= 1) { flash.material.opacity = 0; job = null; back = 1; } }
    }
    if (back > 0 && !job) { back = Math.max(0, back - dt * .9); U.bar.value = 3 * back; U.orb.value.lerpColors(GREEN, lastC, back); U.barC.value.copy(U.orb.value); }
    if (H) { const q = slotAt(), m = Math.min(1, dt * 16), on = H.held && H.over; H.a += ((on ? 1 : 0) - H.a) * m; pose(H, H.a); H.cx += ((on ? q.x : H.x) - H.cx) * (on ? m : 1); H.cy += ((on ? q.y : H.y) - H.cy) * (on ? m : 1); H.g.position.set(H.cx, H.cy, 12 - 7.6 * H.a); }
    markK += ((H ? 1 : 0) - markK) * Math.min(1, dt * 8); { const on = H && H.held && H.over; mark.material.opacity = markK * (on ? 1 : .45 + .45 * Math.sin(tm * 6)); mark.material.color.set(on ? 0x8dff5a : 0xffe27a); mark.scale.setScalar(on ? 1.12 : 1 + .05 * Math.sin(tm * 6)); }
    const pu = .5 + .5 * Math.sin(tm * (2 + ch * 16)); U.pul.value = pu * (.18 + ch * .9);
    glow.material.color.copy(U.orb.value); glow.material.opacity = .28 + pu * .12 + ch * .5; glow.scale.setScalar(1 + ch * .35 + pu * .05);
    mac.position.x = sx; mac.rotation.y = ry; mac.scale.setScalar(1 + ch * .02 * pu);
    pm.opacity = Math.min(1, ch * 3) * (job && job.end ? 0 : 1); pm.color.copy(U.orb.value).lerp(new THREE.Color(1, 1, 1), .35);
    if (ch > 0) { for (let i = 0; i < N; i++) { const d = pd[i]; d.k += dt * (.7 + ch * 1.4); if (d.k >= 1) { d.k = 0; d.a = Math.random() * 6.28; d.r = 2.6 + Math.random() * 2.2; } const q = d.r * (1 - d.k * d.k), a = d.a + d.k * 1.6; pp[i * 3] = Math.cos(a) * q; pp[i * 3 + 1] = BASE + .451 * SZ + Math.sin(a) * q; pp[i * 3 + 2] = 11; } pg.attributes.position.needsUpdate = true; }
    r.render(sc, cam);
  };
  let back = 0; const lastC = new THREE.Color(); loop();
  return {
    take(file, x, y) { if (job) return; dropKey(); const g = new THREE.Group(), i = createProp(file, 1.5); g.add(i); sc.add(g); H = { g, i, held: true, over: false, a: 0, x: 0, y: 0, dx: 0, dy: .55 }; this.move(x, y); H.cx = H.x; H.cy = H.y; },   // un poco por encima del dedo, para que se vea
    hit(x, y) { if (!H || job) return false; const p = pt(x, y); return Math.abs(p.x - H.x) < .8 && Math.abs(p.y - H.y) < 1.25; },
    grab(x, y) { const p = pt(x, y); H.held = true; H.dx = H.x - p.x; H.dy = H.y - p.y; },
    move(x, y) { if (!H) return false; const p = pt(x, y), q = slotAt(); H.x = Math.max(.5 - p.w, Math.min(p.w - .5, p.x + H.dx)); H.y = Math.max(-7.3, Math.min(7.3, p.y + H.dy)); H.over = Math.abs(H.x - q.x) < .6 && Math.abs(H.y - q.y) < .95; return H.over; },
    slot() { const q = slotAt(), b = r.domElement.getBoundingClientRect(), u = 16.72 / b.height; return { x: b.left + b.width / 2 + q.x / u, y: b.top + b.height / 2 - q.y / u }; },   // dónde está la ranura en la pantalla
    drop() { if (!H) return false; H.held = false; const v = H.over; if (!v) { H.cx = H.x; H.cy = H.y; } return v; },
    clear: dropKey,
    run(color, on) { back = 0; U.bar.value = 0; lastC.set(color); job = { t: 0, key: H, col: lastC.clone(), n: 0, on }; H = null; },
    stop() { alive = false; cancelAnimationFrame(raf); mats.forEach(m => m.dispose()); r.dispose(); try { r.forceContextLoss(); } catch (e) { } r.domElement.remove(); }
  };
}
/* Caja de juguete (blíster) de personaje nuevo: se ve de espaldas; al llamar a flip() da la vuelta y dentro del plástico
   está el personaje en 3D. Frente y dorso: assets/caja/frente.webp y dorso.webp (recortes de la imagen del usuario, 646x940).
   La ventana de plástico ocupa en la imagen u 0,031–0,974 y v 0,184–0,913. Devuelve { flip, stop }. */
export function mountBlister(el, type, o = {}) {
  const W = o.w || 330, H = o.h || 480, dpr = Math.min(1.5, window.devicePixelRatio || 1);
  let r; try { r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: !!o.keep }); } catch (e) { return null; }
  r.setPixelRatio(dpr); r.setSize(W, H); r.setClearColor(0, 0); r.domElement.style.cssText = 'width:100%;height:100%;display:block';
  el.appendChild(r.domElement);
  const sc = new THREE.Scene(); setupScene(r, sc, { shadows: false });
  const cam = new THREE.PerspectiveCamera(20, W / H, .1, 60); cam.position.set(0, 0, 10); cam.lookAt(0, 0, 0);
  const CH = 3, CW = CH * 646 / 940, box = new THREE.Group(), pivot = new THREE.Group(); pivot.add(box); sc.add(pivot);
  const tl = new THREE.TextureLoader(), tex = f => { const t = tl.load('assets/caja/' + f + '.webp'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const plane = (f, back) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshBasicMaterial({ map: tex(f), alphaTest: .5, side: THREE.FrontSide }));
    if (back) { m.rotation.y = Math.PI; m.position.z = -.012; } return m; };
  box.add(plane('frente'), plane('dorso', true));
  // canto de cartón (fino) para que al girar no desaparezca
  const edge = new THREE.Mesh(new THREE.BoxGeometry(CW * .985, CH * .985, .009), new THREE.MeshBasicMaterial({ color: 0x4a1f8c })); edge.position.z = -.006; box.add(edge);
  // ventana pintada de la caja: el personaje va en 3D dentro
  const wx = (.031 + .974) / 2 * CW - CW / 2, wy = CH / 2 - (.184 + .913) / 2 * CH, ww = (.974 - .031) * CW, wh = (.913 - .184) * CH;
  const BV = .26;   // margen del borde de la ventana
  let depth = 1;    // fondo: se ajusta a cada personaje
  const plast = new THREE.Group(); box.add(plast);
  // sin plástico 3D encima: el plástico es el de la imagen de la caja; el personaje va en 3D dentro de la ventana
  r.localClippingEnabled = true;
  const cx0 = wx - ww / 2 + BV, cx1 = wx + ww / 2 - BV, cy0 = wy - wh / 2 + BV, cy1 = wy + wh / 2 - BV;   // recorte: el interior de la ventana pintada
  const clipL = [new THREE.Plane(new THREE.Vector3(1, 0, 0), -cx0), new THREE.Plane(new THREE.Vector3(-1, 0, 0), cx1), new THREE.Plane(new THREE.Vector3(0, 1, 0), -cy0), new THREE.Plane(new THREE.Vector3(0, -1, 0), cy1), new THREE.Plane(new THREE.Vector3(0, 0, -1), 1)];
  const clipW = clipL.map(p => p.clone());
  const makeBlister = F => { clipL[4].constant = F; };   // solo fija el corte delantero (lo que sobresalga de la caja no se ve)
  makeBlister(depth);
  // personaje dentro (de pie sobre el fondo de la ventana)
  const rig = createCharacter(type), holder = new THREE.Group(); holder.add(rig.root); box.add(holder);
  // se mide el personaje (alto, ancho y fondo, ya en su pose) y se escala para que quepa entero en la ventana
  // (el modelo se carga aparte: se mide cuando ya está y lleva un par de fotogramas animándose)
  let fitted = false, seen = 0;
  const clipMats = new Map();   // una copia por material (no se crean copias nuevas cada fotograma)
  const clipAll = () => rig.root.traverse(m => {   // también las piezas que el personaje saca después (bolas, efectos)
    if (!m.material) return; const cl = x => { if (x.clippingPlanes === clipW) return x; let c = clipMats.get(x); if (!c) { c = x.clone(); c.clippingPlanes = clipW; clipMats.set(x, c); } return c; };
    m.material = Array.isArray(m.material) ? m.material.map(cl) : cl(m.material); });
  const fit = () => {
    let has = false; rig.root.traverse(m => { if (m.isMesh) has = true; }); if (!has || ++seen < 3) return;
    holder.scale.setScalar(1); holder.position.set(0, 0, 0); holder.updateMatrixWorld(true);
    const inv = holder.matrixWorld.clone().invert(), bb = new THREE.Box3(), vis = o => { for (; o && o !== holder; o = o.parent) if (!o.visible) return false; return true; };
    const parts = []; rig.root.traverse(m => { if ((m.isMesh || m.isSkinnedMesh) && !m.isSprite && vis(m)) parts.push(new THREE.Box3().setFromObject(m, true)); });   // solo lo que se ve (sin efectos ocultos)
    // se mide el cuerpo: las piezas sueltas que estén lejos de la pieza más grande (bolas lanzadas, props en el aire) no cuentan
    const big = parts.reduce((a, b) => a && a.getSize(new THREE.Vector3()).lengthSq() >= b.getSize(new THREE.Vector3()).lengthSq() ? a : b, null);
    const zone = big ? big.clone().expandByVector(big.getSize(new THREE.Vector3()).multiplyScalar(.5)) : null;
    for (const p of parts) if (!zone || zone.containsPoint(p.getCenter(new THREE.Vector3()))) bb.union(p);
    bb.applyMatrix4(inv);
    const sz = bb.getSize(new THREE.Vector3()), cn = bb.getCenter(new THREE.Vector3()); if (!(sz.y > 0)) return;
    // lo que sobresale hacia la cámara se ve más grande (perspectiva): se compensa con la parte más cercana
    // todos ocupan lo mismo (el 76 % de la ventana en su lado más justo), centrados y flotando;
    // el blíster tiene el fondo justo para que quepa el personaje entero entre el cartón y el plástico
    const iw = ww - 2 * BV, ih = wh - 2 * BV;   // cabe en la cara frontal (la más pequeña)
    let s = Math.min(ih * .9 / sz.y, iw * .9 / sz.x);
    for (let i = 0; i < 3; i++) { depth = Math.max(.75, sz.z * s + .22); s = Math.min(ih * .9 / sz.y, iw * .9 / sz.x) * (cam.position.z - depth * .7) / cam.position.z; }
    makeBlister(depth); holder.scale.setScalar(s);
    // lo que se salga del blíster (props que lanza, efectos) se recorta: materiales propios de esta caja con planos de corte
 holder.position.set(wx - cn.x * s, wy - cn.y * s, depth / 2 - cn.z * s); fitted = true;
  };
  let alive = true, raf = 0, last = performance.now(), flipT = -1, t = 0, cheer = 0;
  pivot.rotation.y = Math.PI;   // empieza de espaldas
  const loop = () => {
    if (!alive) return; raf = requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    if (flipT >= 0 && flipT < 1) {
      flipT = Math.min(1, flipT + dt / .3); const k = 1 - Math.pow(1 - flipT, 3);
      pivot.rotation.y = Math.PI * (1 - k) + Math.sin(k * Math.PI) * .25; pivot.position.z = Math.sin(k * Math.PI) * 1.2; pivot.rotation.x = Math.sin(k * Math.PI) * -.12;
      if (flipT >= 1) { cheer = 1.6; o.onFlip && o.onFlip(); }
    } else if (flipT < 0) { pivot.rotation.y = Math.PI + Math.sin(t * 1.6) * .08; pivot.position.y = Math.sin(t * 2.2) * .05; }
    else { pivot.rotation.y = Math.sin(t * .9) * .16; pivot.rotation.x = Math.sin(t * .7) * .04; pivot.position.y = Math.sin(t * 1.4) * .04; }
    box.updateMatrixWorld(true); clipL.forEach((p, i) => clipW[i].copy(p).applyMatrix4(box.matrixWorld));
    if (!fitted) fit(); else clipAll(); holder.visible = fitted && Math.cos(pivot.rotation.y) > 0; plast.visible = Math.cos(pivot.rotation.y) > 0;    // de espaldas no se ve (algunas piezas del modelo se transparentaban a través del cartón)
    if (cheer > 0) cheer -= dt;
    rig.update(dt, { cheer: cheer > 0 });
    r.render(sc, cam);
  };
  loop();
  return {
    flip() { if (flipT < 0) flipT = 0; },
    stop() { alive = false; cancelAnimationFrame(raf); r.dispose(); try { r.forceContextLoss(); } catch (e) { } r.domElement.remove(); },
  };
}
export { THREE };
