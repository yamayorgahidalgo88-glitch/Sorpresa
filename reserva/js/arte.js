// Todo lo visual: materiales, esculturas animadas, isla, mar, hierba, cielo, partículas.
import * as T from './three.module.min.js';
let DATOS = {};
export async function cargarEsculturas() { DATOS = (await import('./esculturas.js')).default; }
export const TAM = 2.3, AGUA = -.42, uT = { value: 0 }, uNoche = { value: 0 }, uSol = { value: new T.Vector3(.5, .8, .45).normalize() }, uSolC = { value: new T.Color('#fff') }, uCielo = { value: new T.Color('#bfe6f2') }, uAlto = { value: new T.Color('#3f9fd0') }, uNubes = { value: .2 };
const mezcla = (a, b, t) => a + (b - a) * t, suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function azarS(s) { return () => { s = (s * 16807) % 2147483647; return (s & 0xfffffff) / 0x10000000; }; }

// ---- textura de ruido que se repite sin costuras (r,g = ruido; b,a = pendiente) ----
const N = 256, campo = (() => {
  const r = azarS(77), out = new Float32Array(N * N);
  for (const [f, w] of [[4, .5], [8, .27], [16, .14], [32, .07], [64, .04]]) { const g = Array.from({ length: f * f }, r), c = N / f; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / c, Y = y / c, i = X | 0, j = Y | 0, u = suave(0, 1, X - i), v = suave(0, 1, Y - j), a = g[j % f * f + i % f], b = g[j % f * f + (i + 1) % f], d = g[(j + 1) % f * f + i % f], e = g[(j + 1) % f * f + (i + 1) % f]; out[y * N + x] += w * mezcla(mezcla(a, b, u), mezcla(d, e, u), v); } } return out;
})();
const ruido = (x, z) => { x = ((x % 1) + 1) % 1 * N; z = ((z % 1) + 1) % 1 * N; const i = x | 0, j = z | 0, u = x - i, v = z - j, q = (a, b) => campo[(b % N) * N + a % N]; return mezcla(mezcla(q(i, j), q(i + 1, j), u), mezcla(q(i, j + 1), q(i + 1, j + 1), u), v); };
const texRuido = (() => { const d = new Uint8Array(N * N * 4), q = (x, y) => campo[((y + N) % N) * N + (x + N) % N]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; d[i] = q(x, y) * 255; d[i + 1] = q(x * 3, y * 3 + 90) * 255; d[i + 2] = 128 + (q(x + 1, y) - q(x - 1, y)) * 1300; d[i + 3] = 128 + (q(x, y + 1) - q(x, y - 1)) * 1300; } const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
export const uR = { value: texRuido };
const NUBE = `float nube(vec2 p){ float n = texture2D(uR, p*.021 + uT*vec2(.0045,.002)).r; return 1. - uNubes*smoothstep(.5,.66,n); }`;

// ---- material de las esculturas: pelo, roca, cristal, brillo y sombra horneada ----
function parche(m, extra = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT, uR, uNoche, uCielo, uNubes });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 tinte; attribute vec4 dato; varying vec4 vT; varying vec4 vD; varying vec3 vO; varying vec3 vNO; varying vec2 vMu;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = tinte; vD = dato; vO = position; vNO = normal;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\n{ vec4 q = vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq = instanceMatrix*q;\n#endif\nvMu = (modelMatrix*q).xz; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vT; varying vec4 vD; varying vec3 vO; varying vec3 vNO; varying vec2 vMu; uniform sampler2D uR; uniform float uT, uNoche, uNubes; uniform vec3 uCielo; float gPelo; ${NUBE}
      vec4 tri(vec3 p){ vec3 w = pow(abs(vNO),vec3(4.)); w /= w.x+w.y+w.z; return texture2D(uR,p.zy)*w.x + texture2D(uR,p.xz)*w.y + texture2D(uR,p.xy)*w.z; }`)
      .replace('#include <color_fragment>', `vec3 base = pow(vT.rgb, vec3(2.2)); base = max(mix(vec3(dot(base,vec3(.3,.6,.1))), base, 1.22), 0.); if (vD.w > .1) { vec3 p = vO; float nr = texture2D(uR, p.zy*.55).r - .5;
        if (vD.w < .3) { float cu = smoothstep(.95,1.12, p.y*.8 + p.z*.55 - .02); float pa = smoothstep(.70,.56,p.y); float f = mix(mix(p.z*25. + sin(p.y*5.)*1.1, p.y*44., pa), (p.y*.8+p.z*.62)*30., cu); float e = sin(f + nr*5.) + .12 + .5*(1.-cu)*(1.-pa)*smoothstep(.72,.62,p.y); base = mix(vec3(.022,.018,.022), base, smoothstep(-.12,.12,e)); }
        else if (vD.w < .5) { vec3 q = p*vec3(5.2,4.6,5.2) + nr*1.3, c = floor(q); float a = 9., b = 9.; for (int i=-1;i<2;i++) for (int j=-1;j<2;j++) for (int k=-1;k<2;k++) { vec3 o = c+vec3(i,j,k); vec3 h = fract(sin(vec3(dot(o,vec3(127.1,311.7,74.7)),dot(o,vec3(269.5,183.3,246.1)),dot(o,vec3(113.5,271.9,124.6))))*43758.5453); float d = length(o+.15+.7*h-q); if (d<a) { b = a; a = d; } else if (d<b) b = d; } float m = smoothstep(.07,.14,b-a)*smoothstep(.45,.75,p.y); base = mix(base, vec3(.50,.20,.055)*(.85+nr*.9), m*.95); }
        else { float w = abs(sin(p.z*17. + sin(p.y*9.+p.x*6.)*1.4 + nr*6.)); base *= .78 + .25*smoothstep(0.,.22,w); } }
      vec4 rp = tri(vO*vec3(2.6,1.15,2.6)); gPelo = (rp.g-.5); base *= 1. + gPelo*(.14 + vD.z*.95)*(1.-vT.a); diffuseColor.rgb = base;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vD.y + gPelo*.25, .04, 1.);')
      .replace('#include <normal_fragment_maps>', '{ vec2 g = (rp.ba-.5)*(vD.z*1.0 + .22*step(.35,vD.y))*(1.-vT.a); normal = normalize(normal + vec3(g,0.)); }')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = base*vT.a*(1.15 + uNoche*1.5);')
      .replace('#include <aomap_fragment>', `float ao = vD.x; reflectedLight.indirectDiffuse *= mix(vec3(ao), vec3(1.), .12) * mix(vec3(1.05,.96,.93), vec3(1.), ao); reflectedLight.indirectSpecular *= ao*ao; reflectedLight.directDiffuse *= mix(1., ao, .45)*nube(vMu);
        float borde = pow(1.-saturate(dot(normal, normalize(vViewPosition))), 3.); reflectedLight.indirectDiffuse += (uCielo*.35 + base*.5)*borde*ao*(.25 + vD.z*.75)*(1.-uNoche*.6);`);
  };
  m.customProgramCacheKey = () => 'escultura' + JSON.stringify(extra); return m;
}
export const MAT = parche(new T.MeshStandardMaterial({ metalness: 0 }));
const geos = {};
export function geo(n) {
  if (geos[n]) return geos[n]; const D = DATOS[n], s = atob(D.b), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i);
  let o = 0; const toma = (C, k) => { const l = D.n * k * C.BYTES_PER_ELEMENT, a = new C(u.buffer.slice(o, o + l)); o += l; return a; }, g = new T.BufferGeometry(), q = toma(Uint16Array, 4), p = new Float32Array(D.n * 3);
  for (let i = 0; i < D.n; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = D.lo[k] + q[i * 4 + k] / 65535 * D.t[k];
  g.setAttribute('position', new T.BufferAttribute(p, 3)); const nn = toma(Int8Array, 4), n3 = new Float32Array(D.n * 3); for (let i = 0; i < D.n; i++) for (let k = 0; k < 3; k++) n3[i * 3 + k] = nn[i * 4 + k] / 127; g.setAttribute('normal', new T.BufferAttribute(n3, 3));
  g.setAttribute('tinte', new T.BufferAttribute(toma(Uint8Array, 4), 4, true)); g.setAttribute('dato', new T.BufferAttribute(toma(Uint8Array, 4), 4, true));
  if (D.h) { g.setAttribute('skinIndex', new T.BufferAttribute(toma(Uint8Array, 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(toma(Uint8Array, 4), 4, true)); }
  g.setIndex(new T.BufferAttribute(new Uint16Array(u.buffer.slice(o)), 1)); g.computeBoundingBox(); g.computeBoundingSphere(); delete D.b; return geos[n] = g;
}
export function modelo(n) {
  const g = geo(n), H = DATOS[n].h; let m;
  if (H) {
    m = new T.SkinnedMesh(g, MAT); const hs = H.map(([nombre, p], i) => { const b = new T.Bone(); b.name = nombre; b.position.set(...p); if (i) hs0.add(b); else hs0 = b; return b; }); m.add(hs[0]); m.updateMatrixWorld(true); m.bind(new T.Skeleton(hs)); m.h = Object.fromEntries(hs.map(b => [b.name, b])); m.h.y0 = H[0][1][1]; m.frustumCulled = false;
  } else m = new T.Mesh(g, MAT);
  m.castShadow = m.receiveShadow = true; return m;
}
let hs0;
// ---- animación de las criaturas ----
const ALADOS = { ventisol: 1, lunabu: 1 };
export function animar(m, n, t, anda, alegre = 0) { // anda 0..1
  const h = m.h, w = t * 9, z = Math.sin, resp = z(t * 2.1);
  h.raiz.scale.set(1 - resp * .008, 1 + resp * .014, 1 - resp * .008); h.raiz.rotation.z = z(w) * .03 * anda; h.raiz.position.y = Math.abs(z(w)) * .045 * anda;
  h.cabeza.rotation.set(z(t * .9) * .05 - alegre * .22 + z(w * 2) * .03 * anda, z(t * .53) * .28 * (1 - anda), z(t * .7 + 1) * .07 + alegre * z(t * 14) * .14);
  h.cola.rotation.set(z(t * 1.7) * .08, z(t * (2 + alegre * 12)) * (.2 + alegre * .3), 0);
  const p = [[0, 1], [1, -1], [2, -1], [3, 1]]; for (const [i, s] of p) h['pata' + i].rotation.x = z(w) * s * .55 * anda;
  let a = 0, b = 0;
  if (n === 'velamar') { a = z(t * 2.2) * .28; h.raiz.position.y = .12 + z(t * 1.3) * .1; }
  else if (n === 'nublino') h.raiz.position.y = .08 + z(t * 1.4) * .07;
  else if (ALADOS[n]) a = alegre * Math.abs(z(t * 18)) * 1.1 + Math.max(0, z(t * .8) - .93) * 8 * Math.abs(z(t * 16));
  else if (n === 'coralote') { a = z(t * 1.6) * .1; b = z(t * 2.3) * .18 + alegre * .5; for (let i = 0; i < 3; i++) h['pata' + i].rotation.set(0, 0, z(w * 1.5 + i * 2) * .1 * anda); }
  else if (n.startsWith('visita')) { h.alaI.rotation.x = -z(w) * .5 * anda; h.alaD.rotation.x = z(w) * .5 * anda; return; }
  h.alaI.rotation.z = -a; h.alaD.rotation.z = a; h.alaI.rotation.x = h.alaD.rotation.x = -b;
}

// ---- forma de la isla ----
export function borde(x, z, R) { const a = Math.abs(z), b = Math.abs(x * .866 + z * .5), c = Math.abs(x * .866 - z * .5), k = 1.1, sm = (p, q) => { const h = Math.max(k - Math.abs(p - q), 0) / k; return Math.max(p, q) + h * h * k * .25; }; return sm(sm(a, b), c) - (1.5 * R + .95) * TAM + (ruido(x * .05 + .3, z * .05) - .5) * 2.1; }
export const altura = (x, z, R) => { const d = borde(x, z, R), dentro = (ruido(x * .09, z * .09 + .4) - .5) * .09; return d < 0 ? dentro * suave(0, -.6, d) + .0 : -1.05 * suave(0, 2.6, d) - 1.5 * suave(1.6, 6, d) + (ruido(x * .16, z * .16) - .5) * .18 * suave(0, 1, d); };
export function crearIsla() {
  const grupo = new T.Group(), lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 512; const cx = lienzo.getContext('2d', { willReadFrequently: true }), mascara = new T.CanvasTexture(lienzo); mascara.flipY = false;
  const uM = { value: mascara }, uL = { value: 20 }, uGuia = { value: 0 }, uRad = { value: 2 };
  const mt = new T.MeshStandardMaterial({ roughness: 1, envMapIntensity: .08 });
  mt.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT, uR, uM, uL, uGuia, uNubes, uSolC });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float orilla; varying float vB; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = orilla; vP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vB; varying vec3 vP; uniform sampler2D uR, uM; uniform float uT, uL, uGuia, uNubes; uniform vec3 uSolC; float gH; ${NUBE}
      float hex(vec2 p){ p /= ${TAM.toFixed(3)}; vec2 s = vec2(1.7320508,3.); vec2 a = mod(p+s*.5,s)-s*.5, b = mod(p,s)-s*.5; vec2 g = dot(a,a)<dot(b,b)?a:b; g = abs(g); return max(g.x, dot(g, vec2(.5,.8660254))); }`)
      .replace('#include <color_fragment>', `vec4 n1 = texture2D(uR, vP.xz*.07), n2 = texture2D(uR, vP.xz*.42), n3 = texture2D(uR, vP.xz*1.3); vec4 ms = texture2D(uM, vP.xz/uL*.5+.5);
        vec3 hierba = mix(vec3(.055,.20,.022), vec3(.165,.36,.040), smoothstep(.3,.7,n1.r)); hierba = mix(hierba, vec3(.30,.40,.055), smoothstep(.56,.72,n1.g)*.5); hierba *= .72 + n2.r*.42 + (n3.g-.5)*.35;
        vec3 arena = mix(vec3(.72,.50,.26), vec3(.90,.72,.44), n2.r) * (.9 + n3.g*.2); arena = mix(arena, arena*vec3(.52,.50,.50), smoothstep(-.28,-.44,vP.y)); 
        vec3 tierra = mix(vec3(.34,.19,.085), vec3(.56,.36,.17), n2.g)*(.8 + n3.r*.4);
        float fa = smoothstep(-.35,.25, vB + (n2.r-.5)*1.3); vec3 col = mix(hierba, arena, fa); gH = 1.-fa;
        float ft = smoothstep(.3,.62, ms.r + (n2.r-.5)*.5); col = mix(col, mix(tierra,arena,fa), ft*.92); gH *= 1.-ft; col *= 1.-ms.g*.35;
        float bajo = smoothstep(${(AGUA + .02).toFixed(2)}, -1.3, vP.y); float ca = texture2D(uR, vP.xz*.22+uT*.018).r + texture2D(uR, vP.xz*.27-uT*.014).g; col *= mix(vec3(1.), vec3(.35,.72,.75), bajo); col += uSolC*pow(1.-abs(ca-1.)*1.,22.)*.14*smoothstep(-.44,-.6,vP.y)*(1.-bajo);
        float hx = hex(vP.xz); float li = smoothstep(.80,.855,hx); col = mix(col, vec3(1.,.93,.62), uGuia*(1.-fa*.6)*(li*.75 + .13)*step(vB,.6)); diffuseColor.rgb = col;`)
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix*vec4((n2.b-.5)*.5+(n3.b-.5)*.4,0.,(n2.a-.5)*.5+(n3.a-.5)*.4,0.)).xyz);')
      .replace('#include <aomap_fragment>', 'reflectedLight.directDiffuse *= nube(vP.xz);');
  };
  const G = 150, suelo = new T.Mesh(new T.PlaneGeometry(1, 1, G, G), mt); suelo.receiveShadow = true; suelo.frustumCulled = false; suelo.geometry.setAttribute('orilla', new T.BufferAttribute(new Float32Array((G + 1) ** 2), 1)); grupo.add(suelo);
  const PF = 192, pf = new Float32Array(PF * PF), texF = new T.DataTexture(pf, PF, PF, T.RedFormat, T.FloatType); const pf8 = new Uint8Array(PF * PF), texF8 = new T.DataTexture(pf8, PF, PF, T.RedFormat); texF8.magFilter = texF8.minFilter = T.LinearFilter; texF.dispose();
  // hierba
  const hoja = (() => { const p = [], t = [], ix = []; const r = azarS(5); for (let k = 0; k < 5; k++) { const a = k * 2.4 + r(), c = Math.cos(a), s = Math.sin(a), ox = c * .05, oz = s * .05, al = .75 + r() * .5, w = .017, inc = .1 + r() * .1, b = p.length / 3; for (const [y, v] of [[0, 1], [.5, .8]]) for (const l of [-1, 1]) { p.push(ox - s * w * l * v + c * inc * y * y, y * al, oz + c * w * l * v + s * inc * y * y); t.push(y); } p.push(ox + c * inc, al, oz + s * inc); t.push(1); ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('pt', new T.Float32BufferAttribute(t, 1)); g.setIndex(ix); return g; })();
  const mh = new T.MeshLambertMaterial({ side: T.DoubleSide });
  mh.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT, uR, uNubes });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float pt; uniform float uT; varying float vPt; varying vec2 vW;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vPt = pt; vec3 cen = instanceMatrix[3].xyz; vW = cen.xz; float rf = sin(uT*1.6 + cen.x*.7 + cen.z*.5)*.5 + sin(uT*3.1 + cen.x*2.3)*.2 + .25; transformed.x += rf*pt*pt*.34; transformed.z += rf*pt*pt*.12;`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.,1.,0.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vPt; varying vec2 vW; uniform sampler2D uR; uniform float uT, uNubes; ${NUBE}`).replace('#include <color_fragment>', `float n = texture2D(uR, vW*.07).r, m = texture2D(uR, vW*.07).g; vec3 c = mix(vec3(.055,.20,.022), vec3(.165,.36,.040), smoothstep(.3,.7,n)); c = mix(c, vec3(.30,.40,.055), smoothstep(.56,.72,m)*.5); diffuseColor.rgb = mix(c*.7, c*1.75 + vec3(.05,.07,0.), vPt)*(.55+.45*nube(vW));`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  let hierba, adornos = new T.Group(), R0 = -1, Q0 = -1, puntos = []; grupo.add(adornos); const M4 = new T.Matrix4(), Qn = new T.Quaternion(), V1 = new T.Vector3(), V2 = new T.Vector3(), EJE = new T.Vector3(0, 1, 0);
  const libre = (x, z) => { const L = uL.value, d = cx._d, i = Math.round((x / L * .5 + .5) * 511), j = Math.round((z / L * .5 + .5) * 511); return i < 0 || j < 0 || i > 511 || j > 511 ? 0 : d[(j * 512 + i) * 4]; };
  function pintarMascara(obras, xz) { // suelo pisado, caminos y sombra de contacto
    const L = uL.value, P = (x, z) => [(x / L * .5 + .5) * 512, (z / L * .5 + .5) * 512], e = 256 / L; cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#000'; cx.fillRect(0, 0, 512, 512); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
    const mancha = (x, z, r, c) => { const [a, b] = P(x, z), g = cx.createRadialGradient(a, b, r * e * .55, a, b, r * e); g.addColorStop(0, c); g.addColorStop(1, '#000'); cx.fillStyle = g; cx.beginPath(); cx.arc(a, b, r * e, 0, 7); cx.fill(); };
    mancha(0, 0, 2.5, '#f00'); mancha(0, 0, 2.1, '#060');
    for (const o of obras) { const [x, z] = xz(o.q, o.r); mancha(x, z, o.casa ? 2.3 : 1.5, o.casa ? '#f00' : '#b00'); mancha(x, z, o.casa ? 2.0 : 1.2, '#060'); if (o.casa) for (const [an, c] of [[1.35, '#600'], [.9, '#900']]) { cx.strokeStyle = c; cx.lineWidth = an * e; cx.beginPath(); cx.moveTo(...P(0, 0)); const d = Math.hypot(x, z), k = (o.q * 31 + o.r * 17) % 2 ? .18 : -.18; cx.quadraticCurveTo(...P(x / 2 - z * k, z / 2 + x * k), ...P(x, z)); cx.stroke(); } }
    cx.strokeStyle = '#900'; cx.lineWidth = 1.1 * e; cx.beginPath(); cx.moveTo(...P(0, 0)); cx.quadraticCurveTo(...P(-1.2, 1.5 * R0 * .7), ...P(0, 20)); cx.stroke();
    cx._d = cx.getImageData(0, 0, 512, 512).data; mascara.needsUpdate = true;
    if (hierba) { let n = 0; for (const p of puntos) { if (libre(p[0], p[1]) > 95) continue; const s = p[3]; M4.compose(V1.set(p[0], p[2] - .01, p[1]), Qn.setFromAxisAngle(EJE, p[4]), V2.set(s * 2, s * p[5], s * 2)); hierba.setMatrixAt(n++, M4); } hierba.count = n; hierba.instanceMatrix.needsUpdate = true; }
  }
  function rehacer(R, cal) {
    if (R === R0 && cal === Q0) return; const nuevoR = R !== R0; R0 = R; Q0 = cal; uRad.value = R;
    if (nuevoR) { const L = uL.value = 1.75 * R * TAM + 9, p = suelo.geometry.attributes.position, o = suelo.geometry.attributes.orilla; for (let j = 0, i = 0; j <= G; j++) for (let k = 0; k <= G; k++, i++) { const x = (k / G * 2 - 1) * L, z = (j / G * 2 - 1) * L; p.setXYZ(i, x, altura(x, z, R), z); o.array[i] = borde(x, z, R); } if (!suelo._v) { suelo._v = 1; } p.needsUpdate = o.needsUpdate = true; suelo.geometry.computeVertexNormals(); for (let j = 0; j < PF; j++) for (let k = 0; k < PF; k++) pf8[j * PF + k] = Math.max(0, Math.min(255, (altura(((k + .5) / PF * 2 - 1) * L, ((j + .5) / PF * 2 - 1) * L, R) + 2.6) / 2.6 * 255)); texF8.needsUpdate = true; }
    if (hierba) { grupo.remove(hierba); hierba.dispose(); } const cant = [3500, 11000, 26000][cal] * Math.min(1, (R + 1) ** 2 / 12) | 0, r = azarS(11), L = 1.75 * R * TAM + 1; puntos = [];
    for (let k = 0; puntos.length < cant && k < cant * 6; k++) { const x = (r() * 2 - 1) * L, z = (r() * 2 - 1) * L, d = borde(x, z, R), f = ruido(x * .42, z * .42); if (d > -.1 - f * .5 || ruido(x * .2, z * .2 + .5) + r() * .45 < .44) continue; puntos.push([x, z, altura(x, z, R), .13 + r() * .13, r() * 6.3, .75 + r() * .7]); }
    hierba = new T.InstancedMesh(hoja, mh, cant); hierba.receiveShadow = true; hierba.frustumCulled = false; grupo.add(hierba);
    if (nuevoR) { adornos.clear(); const r = azarS(40 + R), sitios = { palmera: [], arbusto: [], piedra: [], flores: [], escollo0: [], escollo2: [] }; const ap = (R * 1.5 + .95) * TAM;
      for (let k = 0; k < 420; k++) { const a = r() * 6.283, d = ap * (.95 + r() * .5), x = Math.cos(a) * d, z = Math.sin(a) * d, b = borde(x, z, R); const t = b > .15 && b < .75 ? (r() < .3 ? 'palmera' : 'piedra') : b > -.35 && b < .15 ? 'arbusto' : b > 2.2 && b < 4 ? (r() < .5 ? 'escollo0' : 'escollo2') : 0; if (!t || Math.abs(x) < 1.7 && z > 0) continue; const sep = { palmera: 3.2, piedra: 2, arbusto: 1.7, escollo0: 3.4, escollo2: 3.4 }[t]; if (Object.values(sitios).flat().some(s => Math.hypot(s[0] - x, s[1] - z) < sep)) continue; sitios[t].push([x, z, altura(x, z, R), r() * 6.3, { palmera: 1.5, piedra: .7, arbusto: .95, escollo0: 1.1, escollo2: 1.3 }[t] * (.75 + r() * .55)]); }
      for (const [n, l] of Object.entries(sitios)) if (l.length) { const m = new T.InstancedMesh(geo(n), MAT, l.length); l.forEach(([x, z, y, a, s], i) => m.setMatrixAt(i, M4.compose(V1.set(x, n[0] === 'e' ? AGUA - .12 : y - .03, z), Qn.setFromAxisAngle(EJE, a), V2.setScalar(s)))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; adornos.add(m); }
      let z = ap; while (altura(0, z, R) > AGUA - .28) z += .1; const mu = [0, 1, 2].map(i => { const m = modelo('muelle'); m.rotation.y = Math.PI / 2 * 0; m.position.set(0, AGUA + .02, z - .75 + i * .95); adornos.add(m); return m; }); adornos.barca = modelo('barca'); adornos.barca.position.set(1.15, AGUA - .05, z + .75); adornos.barca.scale.setScalar(.85); adornos.add(adornos.barca); }
  }
  return { grupo, rehacer, pintarMascara, uL, uGuia, fondo: texF8, adornos };
}

// ---- mar ----
export function crearMar(fondo, uL, seg = 1) {
  const u = { uT, uR, uSol, uSolC, uCielo, uAlto, uNoche, uF: { value: fondo }, uL, uHondo: { value: new T.Color('#0a5f7c') }, uClaro: { value: new T.Color('#35c3c4') }, uNiebla: { value: new T.Color('#bfe6f2') }, uLejos: { value: new T.Vector2(45, 120) }, uRej: { value: new T.Vector4(0, 0, 0, 0) } };
  const m = new T.Mesh(new T.CircleGeometry(160, 48), new T.ShaderMaterial({ transparent: true, uniforms: u, vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: `
    varying vec3 vW; uniform float uT,uL,uNoche; uniform sampler2D uR,uF; uniform vec3 uSol,uSolC,uCielo,uAlto,uHondo,uClaro,uNiebla; uniform vec2 uLejos; uniform vec4 uRej;
    void main(){ vec2 p = vW.xz; vec2 q = p/uL*.5+.5; float fo = 1.; float en = step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.); float h = mix(0., texture2D(uF,q).r, en)*2.6-2.6; float prof = ${AGUA.toFixed(2)} - h;
      float dist = length(cameraPosition-vW); float cerca = exp(-dist*.02);
      vec4 a = texture2D(uR, p*.055 + uT*vec2(.011,.006)), b = texture2D(uR, p*.14 - uT*vec2(.013,-.017)), c = texture2D(uR, p*.37 + uT*vec2(-.02,.024));
      vec2 g = (a.ba-.5)*.7 + (b.ba-.5)*.75 + (c.ba-.5)*.6*cerca; vec3 n = normalize(vec3(-g.x*.62, 1., -g.y*.62)); vec3 v = normalize(cameraPosition-vW);
      float pr = clamp(prof + (b.r-.5)*.12,0.,2.); vec3 col = mix(uClaro, uHondo, 1.-exp(-pr*1.55)); col *= .93 + a.r*.14; col += uClaro*pow(b.r*c.r*2.1,3.)*.1;
      float luz = .35 + .65*max(0.,dot(n,uSol)); col *= mix(luz, .8, .3);
      float fr = .03 + .75*pow(1.-max(dot(n,v),0.),4.5); vec3 rf = reflect(-v,n); col = mix(col, mix(uCielo,uAlto,clamp(rf.y*1.1,0.,1.)), fr);
      vec3 hh = normalize(uSol+v); float es = pow(max(dot(n,hh),0.), 260.)*2.6 + pow(max(dot(n,hh),0.), 40.)*.16; col += uSolC*es;
      float ol = sin(prof*11. - uT*1.25 + a.r*7.); float esp = smoothstep(.55,.95,ol)*smoothstep(.5,.08,prof)*smoothstep(.35,.6,b.r+c.g*.25); esp = max(esp, smoothstep(.13,.02, prof + (b.r-.5)*.16)); esp = max(esp, smoothstep(.60,.70,c.r*.55+b.g*.5)*.05); col = mix(col, vec3(.95,.99,1.)*(1.-uNoche*.55)*(.5+.5*uSolC), esp*.88);
      if(uRej.z>0.){ vec2 r = (p-uRej.xy)/uRej.zw; if(r.x>0.&&r.y>0.&&r.x<1.&&r.y<1.){ vec2 k = (p-uRej.xy)/${(1.5).toFixed(1)}; vec2 f = abs(fract(k)-.5); float lin = smoothstep(.455,.49,max(f.x,f.y)); float pu = 1.-smoothstep(.0,.45,min(f.x,f.y)); col = mix(col, vec3(.85,1.,1.), lin*.16); col *= 1.+.07*(mod(floor(k.x)+floor(k.y),2.)*2.-1.); } }
      float al = mix(smoothstep(-.02,.12,prof)*.62 + smoothstep(.1,1.1,prof)*.36, 1., max(esp, fr)); col = mix(col, uNiebla, smoothstep(uLejos.x,uLejos.y,dist)); gl_FragColor = vec4(col, clamp(al,0.,1.));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); m.rotation.x = -Math.PI / 2; m.position.y = AGUA; m.renderOrder = 1; m.u = u; m.frustumCulled = false; return m;
}
// ---- cielo ----
export function crearCielo() {
  const m = new T.Mesh(new T.SphereGeometry(190, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { uT, uR, uSol, uSolC, uCielo, uAlto, uNoche }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `
    varying vec3 vP; uniform float uT,uNoche; uniform sampler2D uR; uniform vec3 uSol,uSolC,uCielo,uAlto;
    void main(){ vec3 d = normalize(vP); float y = max(d.y,0.); vec3 c = mix(uCielo,uAlto,pow(y,.55)); float s = clamp(dot(d,normalize(uSol)),0.,1.); c += uSolC*(pow(s,900.)*6. + pow(s,24.)*.28 + pow(s,5.)*.12);
      vec2 p = d.xz/(y+.18); float n = texture2D(uR,p*.11+uT*.0012).r*.65 + texture2D(uR,p*.34+uT*.002).r*.35; float k = smoothstep(.5,.72,n)*smoothstep(.02,.2,d.y); float n2 = texture2D(uR,(p+uSol.xz*.18)*.11+uT*.0012).r; vec3 nb = mix(uCielo*.8, vec3(1.)*(.35+.65*uSolC), clamp(.55+(n-n2)*3.,0.,1.)); c = mix(c, nb*(1.-uNoche*.6), k*.85);
      float e = pow(texture2D(uR,p*1.9).g,12.)*260.; c += e*uNoche*(1.-k)*smoothstep(.05,.3,d.y); gl_FragColor = vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = -1; return m;
}
// ---- momentos del día ----
const C = h => new T.Color(h), MOM = {
  dia: { sol: [.55, .78, .5], sc: C('#fff0d2'), si: 3.5, ci: C('#cfeefb'), al: C('#2f93d6'), he: C('#cfe9ff'), hs: C('#8f9a5a'), hi: .75, ho: C('#07597c'), cl: C('#2fc4c2'), no: 0, en: .55, nb: .38 },
  ocaso: { sol: [-.62, .36, .42], sc: C('#ffb066'), si: 3.6, ci: C('#ffb27c'), al: C('#4c5fb4'), he: C('#ffd2c0'), hs: C('#8a6a5a'), hi: .75, ho: C('#1e4a78'), cl: C('#4fb3b4'), no: .35, en: .5, nb: .2 },
  noche: { sol: [.4, .75, .35], sc: C('#86a8ff'), si: .62, ci: C('#27467e'), al: C('#0b1636'), he: C('#5f82e6'), hs: C('#1a2548'), hi: .42, ho: C('#06203f'), cl: C('#1b6f8a'), no: 1, en: .1, nb: .1 } };
const sal = { sol: new T.Vector3(), sc: C(0), ho: C(0), cl: C(0), he: C(0), hs: C(0), ci: C(0), al: C(0) };
export function momento(a, b, k) { const A = MOM[a], B = MOM[b]; sal.sol.set(...A.sol).lerp(new T.Vector3(...B.sol), k).normalize(); for (const c of ['sc', 'ho', 'cl', 'he', 'hs', 'ci', 'al']) sal[c].copy(A[c]).lerp(B[c], k); for (const c of ['si', 'hi', 'no', 'en', 'nb']) sal[c] = mezcla(A[c], B[c], k); return sal; }
export function aplicar(m, sc, sol, hemi, mar) { uSol.value.copy(m.sol); uSolC.value.copy(m.sc).multiplyScalar(m.no > .6 ? .55 : 1); uCielo.value.copy(m.ci); uAlto.value.copy(m.al); uNoche.value = m.no; uNubes.value = m.nb; sol.color.copy(m.sc); sol.intensity = m.si; hemi.color.copy(m.he); hemi.groundColor.copy(m.hs); hemi.intensity = m.hi; sc.fog.color.copy(m.ci); mar.u.uHondo.value.copy(m.ho); mar.u.uClaro.value.copy(m.cl); mar.u.uNiebla.value.copy(m.ci); MAT.envMapIntensity = m.en; }
export function entorno(r) { // reflejos de cielo
  const s = new T.Scene(), a = [uCielo.value.clone(), uAlto.value.clone()]; uCielo.value.set('#dff2fb'); uAlto.value.set('#5fb2e6'); const c = crearCielo(); s.add(c); const su = new T.Mesh(new T.CircleGeometry(150, 24), new T.MeshBasicMaterial({ color: '#8fa673' })); su.rotation.x = -Math.PI / 2; su.position.y = -14; s.add(su); const p = new T.PMREMGenerator(r), t = p.fromScene(s, .02, .1, 400).texture; p.dispose(); uCielo.value.copy(a[0]); uAlto.value.copy(a[1]); return t;
}

// ---- partículas ----
const atlas = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); const g = (i, st) => { const q = x.createRadialGradient(i * 64 + 32, 32, 0, i * 64 + 32, 32, 31); st.forEach(([p, a]) => q.addColorStop(p, `rgba(255,255,255,${a})`)); x.fillStyle = q; x.fillRect(i * 64, 0, 64, 64); }; g(0, [[0, 1], [.25, .65], [1, 0]]); g(3, [[0, .6], [.5, .4], [1, 0]]); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(96, 54); x.bezierCurveTo(54, 30, 74, 4, 96, 20); x.bezierCurveTo(118, 4, 138, 30, 96, 54); x.fill(); x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 7 : 29; x.lineTo(160 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.fill(); const t = new T.CanvasTexture(c); return t; })();
export function crearParticulas(max = 420) {
  const g = new T.BufferGeometry(), P = new Float32Array(max * 3), K = new Float32Array(max * 4), D = new Float32Array(max * 2), vivas = []; for (const [n, a, k] of [['position', P, 3], ['col', K, 4], ['dt', D, 2]]) g.setAttribute(n, new T.BufferAttribute(a, k).setUsage(T.DynamicDrawUsage));
  const uE = { value: 400 }, m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uA: { value: atlas }, uE }, vertexShader: 'attribute vec4 col; attribute vec2 dt; varying vec4 vC; varying float vK; uniform float uE; void main(){ vC = col; vK = dt.y; vec4 q = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*q; gl_PointSize = dt.x*uE/-q.z; }', fragmentShader: 'varying vec4 vC; varying float vK; uniform sampler2D uA; void main(){ float k = mod(vK,10.); float add = step(9.5,vK); vec2 p = gl_PointCoord; float a = texture2D(uA, vec2((k+clamp(p.x,.02,.98))/4., 1.-p.y)).a*vC.a; gl_FragColor = vec4(vC.rgb*a, a*(1.-add));\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 3;
  m.echar = (o) => { if (vivas.length < max) vivas.push({ t: 0, v: 1, vx: 0, vy: 0, vz: 0, s: .2, s1: null, k: 0, c: [1, 1, 1], a: 1, g: 0, ...o }); };
  m.paso = (dt, alto) => { uE.value = alto; let n = 0; for (let i = vivas.length - 1; i >= 0; i--) { const p = vivas[i]; p.t += dt / p.v; if (p.t >= 1) { vivas.splice(i, 1); continue; } p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } for (const p of vivas) { P.set([p.x, p.y, p.z], n * 3); K.set([...p.c, p.a * Math.min(1, p.t * 8) * (1 - p.t) ** .8], n * 4); D[n * 2] = mezcla(p.s, p.s1 ?? p.s, p.t); D[n * 2 + 1] = p.k; n++; } g.setDrawRange(0, n); for (const a of Object.values(g.attributes)) a.needsUpdate = true; }; m.limpiar = () => vivas.length = 0;
  return m;
}
const texHalo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.18, 'rgba(255,255,255,.34)'); g.addColorStop(.5, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
export function halo(color, s) { const h = new T.Sprite(new T.SpriteMaterial({ map: texHalo, color, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); h.scale.setScalar(s); h.renderOrder = 4; return h; }
export function crearHaz() { const g = new T.Group(), geoH = new T.CylinderGeometry(2.1, .2, 15, 28, 1, true); geoH.translate(0, 7.5, 0); geoH.rotateX(Math.PI / 2); const mt = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uF: { value: 1 }, uT, uR }, vertexShader: 'varying vec3 vP; varying float vF; void main(){ vP = position; vec3 n = normalize(normalMatrix*vec3(position.xy,0.)); vec4 q = modelViewMatrix*vec4(position,1.); vF = abs(dot(n,normalize(-q.xyz))); gl_Position = projectionMatrix*q; }', fragmentShader: 'varying vec3 vP; varying float vF; uniform float uF,uT; uniform sampler2D uR; void main(){ float l = vP.z/15.; float a = pow(1.-l,1.6)*pow(vF,2.2)*smoothstep(0.,.03,l)*(.75+.5*texture2D(uR,vP.xz*.06+uT*.02).r)*.34*uF; gl_FragColor = vec4(vec3(1.,.86,.5)*a, a); }' }); for (const r of [0, Math.PI]) { const m = new T.Mesh(geoH, mt); m.rotation.y = r; m.frustumCulled = false; m.renderOrder = 2; g.add(m); } g.fuerza = mt.uniforms.uF; return g; }
// ---- remolinos, corrientes y marcas de la salida ----
export function plano(tipo, s = 1.5) {
  const FR = { remolino: 'vec2 p = vU*2.-1.; float r = length(p), a = atan(p.y,p.x); float e = sin(a*3. + log(r+.05)*6. + uT*4.); float k = smoothstep(.15,.8,e)*smoothstep(1.,.75,r)*smoothstep(.1,.3,r); float ho = smoothstep(.55,.0,r); gl_FragColor = vec4(mix(vec3(.9,1.,1.),vec3(.01,.12,.2),ho*(1.-k*.6)), max(k*.85, ho*.85)*smoothstep(1.,.85,r));', corriente: 'vec2 p = vU*2.-1.; float y = p.y; float f = fract((y - abs(p.x)*-.55)*.95 - uT*.75); float ch = smoothstep(.0,.08,f)*smoothstep(.36,.26,f)*smoothstep(.62,.5,abs(p.x)); float st = smoothstep(.62,.8, texture2D(uR, vec2(vU.x*.6, vU.y*.14 - uT*.16)).g)*.6; float b = smoothstep(1.,.7,abs(p.x))*smoothstep(1.,.72,abs(p.y)); gl_FragColor = vec4(mix(vec3(.55,.95,.95),vec3(1.),ch), (ch*.92 + st*.45 + .12)*b);', marca: 'vec2 p = abs(vU*2.-1.); float d = length(max(p-.52,0.)) - .3; float l = smoothstep(.07,.0,abs(d)); float r = smoothstep(.02,-.3,d)*.16; gl_FragColor = vec4(vec3(1.,.87,.42), (l*.95 + r)*(.75+.25*sin(uT*4.)));', aro: 'vec2 p = vU*2.-1.; float r = length(p); float f = fract(uT*.6); float l = smoothstep(.06,0.,abs(r-.25-f*.7))*(1.-f); float q = smoothstep(.05,0.,abs(r-.7)); gl_FragColor = vec4(vec3(1.,.87,.42), max(l,q*.8));', claro: 'vec2 p = abs(vU*2.-1.); float d = max(p.x*1.1547*.866+p.y*0., max(p.y,p.x*.866+p.y*.5)); gl_FragColor = vec4(1.,.9,.5,.5*smoothstep(1.,.8,d));' };
  const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT, uR }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; uniform float uT; uniform sampler2D uR; void main(){ ${FR[tipo]}\n#include <colorspace_fragment>\n}` })); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m;
}
// ---- fotos para las fichas ----
export function fotos(r, env, lista) {
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, .1, 60), out = {}; sc.environment = env; sc.add(new T.HemisphereLight('#e6f3ff', '#d8b79a', 1.3)); const l = new T.DirectionalLight('#fff0d8', 3.4); l.position.set(3, 5, 5); const l2 = new T.DirectionalLight('#9fd0ff', 1.6); l2.position.set(-4, 3, -4); sc.add(l, l2);
  const nb = uNubes.value; uNubes.value = 0; MAT.envMapIntensity = .7; r.setPixelRatio(1); r.setSize(288, 288, false); r.setClearColor(0, 0); const v = new T.Vector3();
  for (const n of lista) { const m = modelo(n); m.castShadow = m.receiveShadow = false; m.rotation.y = .45; sc.add(m); m.updateMatrixWorld(true); const p = geo(n).attributes.position, dir = new T.Vector3(0, .42, 1).normalize(), b = new T.Box3().copy(geo(n).boundingBox), c = b.getCenter(new T.Vector3()).applyMatrix4(m.matrixWorld); let d = 3; for (let k = 0; k < 7; k++) { cam.position.copy(c).addScaledVector(dir, d); cam.lookAt(c); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } const q = Math.tan(.192) * d; c.x += (x0 + x1) / 2 * q; c.y += (y0 + y1) / 2 * q; d *= Math.max(x1 - x0, y1 - y0) / 1.88; } cam.position.copy(c).addScaledVector(dir, d); cam.lookAt(c); r.render(sc, cam); out[n] = r.domElement.toDataURL(); sc.remove(m); }
  uNubes.value = nb; return out;
}
export { T, suave, ruido, mezcla };
