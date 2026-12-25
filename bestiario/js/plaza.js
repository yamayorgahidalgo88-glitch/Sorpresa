/* GREVOS · APARTADO SOCIAL: la plaza (fuente, amigos y clan) y el salón del clan. Encima de la imagen va un lienzo 3D transparente con el agua, el fuego y las banderas
   en movimiento y con personajes que pasean, se paran a hablar y miran cosas. Todo en coordenadas de la imagen original (941 × 1672, y hacia abajo). */
import * as THREE from 'three';
const S = () => window.__sapi, R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], INCL = .6;
/* ---------- lugares: nodos por los que se anda, uniones, sitios para charlar y cosas que mirar ---------- */
export const LUGAR = {
  plaza: { img: 'assets/social/plaza.webp', W: 941, H: 1672, foco: .5, alto: 150, max: 10,
    nodos: { ne: [655, 716], e: [752, 812], se: [640, 935], s: [545, 1032], so: [330, 1010], o: [238, 880], no: [292, 730], arr: [628, 655], s2: [425, 1120], s3: [440, 1232], esc: [452, 1330], baj: [380, 1430], pu: [290, 1530], fin: [185, 1610] },
    unir: 'ne-e e-se se-s s-so so-o o-no arr-ne so-s2 s-s2 s2-s3 s3-esc esc-baj baj-pu pu-fin', charla: ['ne', 'e', 'se', 's', 'so', 'o', 'no', 's2', 's3'], mirar: [],
    capas: [{ k: 0, b: [350, 730, 630, 905], a: [[426, 848], [527, 865], [566, 813], [427, 783]] }, { k: 0, b: [0, 1425, 135, 1672] }, { k: 0, b: [330, 1545, 580, 1672] }, { k: 0, b: [845, 120, 941, 215] }, { k: 1, b: [343, 72, 432, 152] }, { k: 1, b: [764, 868, 840, 934] }, { k: 2, b: [254, 398, 328, 482] }, { k: 2, b: [492, 350, 548, 420] }, { k: 2, b: [636, 486, 684, 530] }],
    luz: [[253, 622, 120], [316, 1108, 130], [871, 1322, 130], [291, 450, 190], [519, 392, 170], [660, 512, 120], [394, 425, 170], [700, 1166, 150], [586, 122, 110]] },
  clan: { img: 'assets/social/clan.webp', W: 941, H: 1670, foco: .84, alto: 188, max: 10,
    nodos: { ent: [492, 1640], esc: [492, 1500], a: [480, 1330], b: [330, 1180], c: [250, 1010], d: [330, 850], e: [300, 740], f: [430, 645], g: [560, 650], h: [700, 688], m1: [392, 985], m2: [545, 1135], m3: [760, 1090], i: [640, 1230] },
    unir: 'ent-esc esc-a a-b b-c c-d d-e e-f f-g g-h b-m1 c-m1 b-m2 a-m2 a-i i-m2 i-m3 d-m1', charla: ['a', 'b', 'c', 'd', 'e', 'i', 'g'], mirar: [['f', 0, -1], ['h', .6, -1], ['m1', 1, -.35], ['m2', .35, -1], ['m3', -.6, -1]],
    capas: [{ k: 2, b: [222, 296, 300, 398] }, { k: 2, b: [574, 282, 650, 380] }], luz: [[261, 372, 230], [612, 356, 230], [175, 1296, 200], [813, 1396, 200], [121, 455, 130], [851, 412, 130]] },
};
const GLSL = `uniform sampler2D t; uniform float T; uniform float K; uniform vec4 B; uniform vec2 A[4]; varying vec2 u; varying vec2 p;
float azul(vec3 c){ return smoothstep(.22,.42,c.b-c.r)*smoothstep(.02,.12,c.g-c.r); }
float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5); }
float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
vec3 L(vec2 q){ return texture2D(t,vec2((q.x-B.x)/(B.z-B.x),1.-(q.y-B.y)/(B.w-B.y))).rgb; }
void main(){ vec2 q=p, e=min(q-B.xy,B.zw-q); float bo=smoothstep(0.,9.,min(e.x,e.y)); vec3 c=L(q); float a=bo;
 if(K<.5){ float m=azul(c); vec2 d=vec2(sin(q.y*.11+T*2.1)+n(q*.05+T*.6)*2.-1.,sin(q.x*.09-T*1.7))*3.2*bo; vec3 c2=L(q+d); c2=mix(c,c2,azul(c2)); float claro=smoothstep(.55,.8,c.g)*m;
  float raya=smoothstep(.55,.95,n(vec2(q.x*.42,q.y*.085-T*4.6))); c2+=claro*raya*vec3(.55,.32,.16); c2-=claro*(1.-raya)*vec3(.05,.07,.02);
  float bri=smoothstep(.76,.9,n(vec2(q.x*.045+T*.35,q.y*.13-T*.25)))*(1.-claro); c2+=bri*vec3(.18,.34,.3)*m;
  for(int i=0;i<4;i++){ if(A[i].x<1.) continue; float r=length((q-A[i])*vec2(1.,1.75)); float w=max(0.,sin(r*.34-T*7.))*exp(-r*.045)*smoothstep(5.,14.,r); c2+=w*m*(1.-claro)*vec3(.35,.5,.42); }
  c=c2; a*=smoothstep(.05,.3,m); }
 else if(K<1.5){ float x=(q.x-B.x)/(B.z-B.x); float w=sin(q.x*.13-T*6.)*5.*x*bo; c=L(q+vec2(0.,w)); c*=1.+.09*cos(q.x*.13-T*6.)*x; }
 else { float y=1.-(q.y-B.y)/(B.w-B.y); vec2 d=vec2((n(vec2(q.x*.05,q.y*.05+T*3.4))-.5)*20.*y,(n(vec2(q.x*.07+9.,q.y*.04+T*4.))-.5)*16.*y)*bo; vec3 f=L(q+d); c=mix(c,f,.95)*(1.+.12*sin(T*13.+q.y*.1)); }
 gl_FragColor=vec4(c,a); }`;
function bola() { const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(k); }
let REN = null, ACT = null, BOLA = null;   // un solo lienzo 3D para los dos lugares
export function monta(caja, sitio, gente) {   // gente: [{ t, tex, n }]  (n = nombre que se ve encima)
  quita(); const D = LUGAR[sitio], bajo = !!window.__lowGfx;
  if (!REN) { REN = new THREE.WebGLRenderer({ alpha: true, antialias: !bajo }); REN.setClearColor(0, 0); REN.domElement.className = 'plz3d'; }
  REN.setPixelRatio(Math.min(bajo ? 1 : 2, devicePixelRatio || 1)); caja.appendChild(REN.domElement); BOLA = BOLA || bola();
  const nom = document.createElement('div'); nom.className = 'plznom'; caja.appendChild(nom);
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 0, -1, -4000, 4000), E = ACT = { sitio, D, sc, cam, caja, nom, vivo: true, P: [], esc: 1, ox: 0, oy: 0 };
  sc.add(new THREE.HemisphereLight(0xfff3e6, 0x8a78c0, 2.1)); const sol = new THREE.DirectionalLight(0xfff0dc, 2.3); sol.position.set(-4, 9, 8); sc.add(sol);
  const T = { value: 0 }, mats = [];
  const im = new Image(); im.onload = () => { if (!E.vivo) return;   // cada zona animada es un recorte de la imagen con su propio movimiento
    for (const C of D.capas) { const [x0, y0, x1, y1] = C.b, k = im.naturalWidth / D.W, cv = document.createElement('canvas'); cv.width = Math.round((x1 - x0) * k); cv.height = Math.round((y1 - y0) * k); cv.getContext('2d').drawImage(im, x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, 0, 0, cv.width, cv.height);
      const t = new THREE.CanvasTexture(cv); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; const A = [0, 1, 2, 3].map(i => new THREE.Vector2(...((C.a || [])[i] || [0, 0])));
      const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { t: { value: t }, T, K: { value: C.k }, B: { value: new THREE.Vector4(x0, y0, x1, y1) }, A: { value: A } }, vertexShader: 'varying vec2 u; varying vec2 p; void main(){ u=uv; p=vec2(position.x,-position.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: GLSL });
      const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, -(y0 + y1) / 2, 0); const q = new THREE.Mesh(g, m); q.position.z = -3000; q.renderOrder = -5; sc.add(q); mats.push(m, t, g); } }; im.src = D.img;
  E.luces = D.luz.map(([x, y, s]) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: BOLA, color: 0xffb040, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false })); m.position.set(x, -y, -2900); m.scale.setScalar(s); m.renderOrder = -4; m.userData = { s, f: R(0, 9) }; sc.add(m); mats.push(m.material); return m; });
  // gotas de la fuente
  const got = []; if (sitio === 'plaza') { const g = new THREE.CircleGeometry(3.2, 8), m = new THREE.MeshBasicMaterial({ color: 0xc8f4ff, transparent: true, opacity: .9, depthTest: false }); mats.push(g, m); for (let i = 0; i < 26; i++) { const q = new THREE.Mesh(g, m); q.renderOrder = -3; q.position.z = -2800; q.userData = { t: 9 }; q.scale.setScalar(0); sc.add(q); got.push(q); } }
  // caminos
  const V = {}; for (const u of D.unir.split(' ')) { const [a, b] = u.split('-'); (V[a] = V[a] || []).push(b); (V[b] = V[b] || []).push(a); }
  const camino = (a, b) => { const de = { [a]: null }, Q = [a]; while (Q.length) { const x = Q.shift(); if (x === b) break; for (const y of V[x].slice().sort(() => Math.random() - .5)) if (!(y in de)) { de[y] = x; Q.push(y); } } const o = []; for (let x = b; x && x !== a; x = de[x]) o.unshift(x); return o; };
  const sombra = new THREE.MeshBasicMaterial({ map: BOLA, color: 0x1a0f3a, transparent: true, opacity: .5, depthTest: false, depthWrite: false }), sg = new THREE.PlaneGeometry(1, 1); mats.push(sombra, sg);
  const nodos = Object.keys(D.nodos), libres = nodos.slice().sort(() => Math.random() - .5);
  gente.slice(0, bajo ? Math.min(6, D.max) : D.max).forEach((g, i) => setTimeout(() => { if (!E.vivo) return; let rig; try { rig = S().createCharacter(g.t, g.tex || null); } catch (e) { return; }
    const nd = libres[i % libres.length], [x, y] = D.nodos[nd], base = new THREE.Group(), inc = new THREE.Group(), gira = new THREE.Group(), adj = new THREE.Group(), som = new THREE.Mesh(sg, sombra); inc.rotation.x = INCL; adj.add(rig.root); gira.add(adj); inc.add(gira); base.add(inc); som.renderOrder = -2; sc.add(base); sc.add(som); inc.visible = som.visible = false;
    const P = { ...g, rig, base, inc, gira, adj, som, nd, x: x + R(-16, 16), y: y + R(-10, 10), ruta: [], est: 'para', espera: R(.2, 3), dir: R(-1, 1), an: R(-1, 1), fr: 0, listo: false, vel: R(46, 66), salto: 0, sep: [R(-20, 20), R(-13, 13)] };
    if (g.n) { P.el = document.createElement('b'); P.el.className = 'plzn o'; P.el.textContent = g.n; P.el.style.visibility = 'hidden'; nom.appendChild(P.el); }
    P.bo = document.createElement('i'); P.bo.className = 'plzb'; P.bo.innerHTML = '<u></u><u></u><u></u>'; nom.appendChild(P.bo); E.P.push(P); }, i * 130));   // de uno en uno: así no se atasca al entrar
  const mide = P => {   // tamaño: todos con una altura parecida, sin que salga ninguno enorme
    let hay = !!P.rig.mainSc; if (!hay) P.rig.root.traverse(o => { if (o.isMesh) hay = true; }); if (!hay || ++P.fr < 4) return; P.adj.scale.setScalar(1); P.adj.position.set(0, 0, 0);
    const an = P.inc.rotation.x, ay = P.gira.rotation.y, v = new THREE.Vector3(), b = new THREE.Box3(), cu = new THREE.Box3(); P.inc.rotation.x = 0; P.gira.rotation.y = 0; P.base.position.set(0, 0, 0); P.base.updateMatrixWorld(true);
    P.rig.root.traverseVisible(o => { if (!o.isMesh || !o.geometry.attributes.position) return; if (o.isSkinnedMesh) o.skeleton.update(); const A = o.geometry.attributes, f = o.isSkinnedMesh && A.skinIndex ? o.skeleton.bones.map(q => /hand|arm|fore|claw|mech|club|shard|spark|^pet|flecha/i.test(q.name)) : null, N = A.position.count, pa = Math.max(1, Math.floor(N / 1500));
      for (let i = 0; i < N; i += pa) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld); b.expandByPoint(v); let q = 0; if (f) for (let j = 0; j < 4; j++) if (f[A.skinIndex.getComponent(i, j)]) q += A.skinWeight.getComponent(i, j); if (q < .5) cu.expandByPoint(v); } });
    P.inc.rotation.x = an; P.gira.rotation.y = ay; if (b.isEmpty()) { P.fr = 0; return; } if (cu.isEmpty()) cu.copy(b);
    const al = cu.max.y - cu.min.y, an2 = Math.max(cu.max.x - cu.min.x, .01), s = Math.min(1 / al, 1.05 / an2, 1.35 / Math.max(b.max.y - b.min.y, .01)) * D.alto * (.92 + .16 * (P.t.charCodeAt(0) % 5) / 4), c = cu.getCenter(new THREE.Vector3());
    P.adj.scale.setScalar(s); P.adj.position.set(-c.x * s, -Math.min(0, b.min.y) * s, -c.z * s); P.h = al * s; P.an2 = an2 * s; P.listo = true; P.inc.visible = P.som.visible = true; P.pop = 0; };
  const mira = (P, dx, dy) => { P.dir = Math.atan2(dx, dy / Math.sin(INCL + .35)); };
  const ve = (P, nd, sep) => { P.ruta = camino(P.nd, nd); P.sep = sep || [R(-20, 20), R(-13, 13)]; if (!P.ruta.length) P.ruta = [nd]; P.est = 'anda'; };
  const suelto = P => { P.est = 'para'; P.par = null; P.bo.classList.remove('on'); P.espera = R(.6, 2.6); };
  let prox = 2.5;
  const charla = () => { const L = E.P.filter(P => P.listo && !P.par && P.est !== 'mira'); if (L.length < 2) return; const a = pick(L), b = L.filter(x => x !== a).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[Math.random() < .7 ? 0 : Math.min(1, L.length - 2)];
    const us = new Set(E.P.map(P => P.cita).filter(Boolean)), si = D.charla.filter(n => !us.has(n)); if (!si.length) return; const nd = si.sort((p, q) => { const d = n => Math.hypot(D.nodos[n][0] - a.x, D.nodos[n][1] - a.y); return d(p) - d(q); })[0], w = D.alto * .33;
    const [iz, de] = a.x < b.x ? [a, b] : [b, a]; iz.par = de; de.par = iz; iz.cita = de.cita = nd; iz.lado = 1; de.lado = -1; iz.junto = de.junto = 0; ve(iz, nd, [-w, 0]); ve(de, nd, [w, 0]); };
  const llega = P => { P.est = 'para'; if (P.par) { P.junto = 1; mira(P, P.lado, .28); if (P.par.junto) { const t = R(5, 9); for (const q of [P, P.par]) { q.est = 'habla'; q.espera = t; q.turno = q === P ? 0 : 1.4; } } else { P.est = 'aguarda'; P.espera = 14; } return; }
    const M = D.mirar.find(m => m[0] === P.nd); if (M && Math.random() < .8) { P.est = 'mira'; P.espera = R(3.5, 7); return mira(P, M[1], M[2]); } P.espera = R(.4, 3.2); if (Math.random() < .5) mira(P, R(-1, 1), 1); };
  const paso = (P, dt) => {
    if (P.est === 'anda') { const o = P.ruta[0], [nx, ny] = D.nodos[o], ult = P.ruta.length === 1, tx = nx + P.sep[0] * (ult ? 1 : .8), ty = ny + P.sep[1] * (ult ? 1 : .8), dx = tx - P.x, dy = ty - P.y, d = Math.hypot(dx, dy), v = P.vel * dt * (D.alto / 150) * (P.par ? 1.35 : 1) * (.72 + .28 * Math.abs(dx) / Math.max(1, d)); if (d <= v + .5) { P.x = tx; P.y = ty; P.nd = o; P.ruta.shift(); if (!P.ruta.length) llega(P); } else { P.x += dx / d * v; P.y += dy / d * v; mira(P, dx, dy); } }
    else { P.espera -= dt; if (P.est === 'habla') { P.turno -= dt; if (P.turno <= 0) { P.turno = 2.8; P.bo.classList.add('on'); P.par && P.par.bo.classList.remove('on'); if (Math.random() < .45) P.salto = .9; } }
      if (P.est === 'para' && P.espera > .5 && Math.random() < dt * .12) P.salto = 1;
      if (P.espera <= 0) { if (P.par) { const q = P.par; P.cita = q.cita = null; suelto(P); suelto(q); } else { const o = nodos.filter(n => n !== P.nd && !E.P.some(q => q !== P && (q.ruta[q.ruta.length - 1] || q.nd) === n)); ve(P, pick(o.length ? o : nodos)); } } }
    P.salto = Math.max(0, P.salto - dt); let da = P.dir - P.an; da = Math.atan2(Math.sin(da), Math.cos(da)); P.an += da * Math.min(1, dt * 7);
  };
  let ult = performance.now(), acu = 0; const reloj = now => { if (!E.vivo) return; requestAnimationFrame(reloj); acu += Math.max(0, now - ult) / 1000; ult = now; if (document.hidden || !caja.offsetParent) { acu = 0; return; } if (acu < (bajo ? .045 : .022)) return; const dt = Math.min(.07, acu); acu = 0; T.value += dt; dibuja(dt); };
  const dibuja = dt => {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; if (w !== E.w || h !== E.h) { E.w = w; E.h = h; REN.setSize(w, h, false); E.esc = Math.max(w / D.W, h / D.H); E.ox = (D.W - w / E.esc) * D.foco; E.oy = (D.H - h / E.esc) / 2; cam.left = E.ox; cam.right = E.ox + w / E.esc; cam.top = -E.oy; cam.bottom = -(E.oy + h / E.esc); cam.updateProjectionMatrix(); if (E.talla) E.talla(E); }
    for (const l of E.luces) { const k = .84 + .1 * Math.sin(T.value * 9 + l.userData.f) + .08 * Math.sin(T.value * 23 + l.userData.f * 3); l.scale.setScalar(l.userData.s * k); l.material.opacity = .34 * k; }
    for (const q of got) { const u = q.userData; u.t += dt; if (u.t > u.d || !u.d) { const c = pick([[426, 846], [527, 862], [566, 811]]); u.x = c[0]; u.y = c[1]; u.vx = R(-26, 26); u.vy = R(-62, -30); u.t = 0; u.d = R(.35, .6); q.scale.setScalar(R(.5, 1.2)); } q.position.x = u.x + u.vx * u.t; q.position.y = -(u.y + u.vy * u.t + 150 * u.t * u.t); }
    if (E.P.length > 1 && (prox -= dt) <= 0) { prox = R(3, 7); charla(); }
    for (const P of E.P) {
      P.rig.update(dt, { moving: P.est === 'anda', cheer: P.salto > 0 }); if (!P.listo) { mide(P); if (!P.listo) continue; } paso(P, dt); P.pop = Math.min(1, P.pop + dt * 3); const k = P.pop * (2 - P.pop);
      P.base.position.set(P.x, -P.y, P.y); P.base.scale.setScalar(k); P.gira.rotation.y = P.an; P.som.position.set(P.x, -P.y, -2700); P.som.scale.set(P.an2 * 1.25, P.an2 * .62, 1);
      const px = (P.x - E.ox) * E.esc, py = (P.y - E.oy - P.h * .9 - 8) * E.esc; if (P.el) { P.el.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%)`; P.el.style.zIndex = Math.round(P.y); P.el.style.visibility = ''; } P.bo.style.transform = `translate(${px.toFixed(1)}px,${(py - (P.el ? 20 : 2)).toFixed(1)}px) translate(-50%,-100%)`;
    }
    REN.render(sc, cam);
  };
  E.toca = (x, y) => { const u = E.ox + x / E.esc, v = E.oy + y / E.esc, L = E.P.filter(P => P.listo && Math.abs(P.x - u) < D.alto * .36 && v < P.y + 12 && v > P.y - P.h * 1.05).sort((a, b) => b.y - a.y); if (!L.length) return null; L[0].salto = 1.4; return L[0]; };
  E.fin = () => { E.vivo = false; for (const m of mats) m.dispose && m.dispose(); sombra.dispose(); nom.remove(); if (REN.domElement.parentNode === caja) REN.domElement.remove(); sc.clear(); REN.renderLists.dispose(); };
  E.dibuja = dibuja; requestAnimationFrame(reloj); return E;
}
export function quita() { if (ACT) { ACT.fin(); ACT = null; } }
window.__plaza = { monta, quita, LUGAR, get act() { return ACT; } }; dispatchEvent(new Event('plaza-lista'));
