/* GREVOS · APARTADO SOCIAL: la plaza (fuente, amigos y clan) y el salón del clan. Encima de la imagen va un lienzo 3D transparente con el agua, el fuego y las banderas
   en movimiento y con personajes que pasean, se paran a hablar y miran cosas. Todo en coordenadas de la imagen original (941 × 1672, y hacia abajo).
   PERSPECTIVA: `tapa` son las siluetas de lo dibujado (casa, fuente, farolas…) con la altura «y» del suelo donde se apoyan: al que pasa por detrás lo tapan y al que pasa por delante no.
   CHOQUES: cada personaje ocupa un óvalo en el suelo; nadie se pone encima de otro, se cruzan por la derecha y, si no caben, dan la vuelta. Las charlas están en js/charlas.js. */
import * as THREE from 'three';
const S = () => window.__sapi, R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], INCL = .6;
/* ---------- lugares: nodos por los que se anda, uniones, sitios para charlar y cosas que mirar ---------- */
export const LUGAR = {
  plaza: { img: 'assets/social/plaza.webp', W: 941, H: 1672, foco: .5, alto: 112, max: 7, an: [54, 36], no: [[490, 862, 214, 134]],
    nodos: { ne: [660, 722], tf: [490, 692], e: [745, 822], se: [668, 978], s: [548, 1040], so: [330, 1022], o: [232, 880], no: [312, 722], arr: [628, 655], s2: [425, 1125], s3: [446, 1232], esc: [458, 1330], baj: [388, 1425], pu: [290, 1525], fin: [185, 1610], c2: [785, 985], c3: [805, 890], f1: [505, 1300], f2: [600, 1362], f3: [705, 1382], f4: [790, 1362], t1: [276, 772], t2: [192, 846], t3: [262, 962], b1: [702, 592], b2: [730, 646] },
    unir: 'no-tf tf-ne tf-arr ne-e e-se se-s s-so so-o o-no arr-ne so-s2 s-s2 s2-s3 s3-esc esc-baj baj-pu pu-fin se-c2 c2-c3 c3-e s3-f1 f1-f2 f2-f3 f3-f4 no-t1 t1-o t2-o o-t3 t3-so arr-b2 ne-b2 b2-b1',
    mirar: [['t1', -1, -.35, 'tienda'], ['t2', -1, -.6, 'tienda'], ['t3', -1, .1, 'tienda'], ['b1', .45, -1, 'tablon'], ['arr', .7, -1, 'tablon'], ['tf', -.1, 1], ['tf', -.2, -1], ['so', .6, -1], ['e', -1, .1], ['s', -.3, -1], ['f1', .9, -.7], ['pu', 1, .7]],
    capas: [{ k: 0, y: 861, b: [350, 730, 630, 905], a: [[426, 848], [527, 865], [566, 813], [427, 783]] }, { k: 0, b: [0, 1425, 135, 1672] }, { k: 0, b: [330, 1545, 580, 1672] }, { k: 0, b: [845, 120, 941, 215] }, { k: 1, b: [343, 72, 432, 152] }, { k: 1, y: 1191, b: [764, 868, 840, 934] }, { k: 2, b: [254, 398, 328, 482] }, { k: 2, b: [492, 350, 548, 420] }, { k: 2, b: [636, 486, 684, 530] }],
    tapa: [   // [y del suelo, silueta]
      [860, '444,706 455,700 462,713 471,690 485,687 498,692 503,709 515,697 528,697 534,711 531,742 545,741 556,743 561,733 577,728 600,737 601,757 630,778 637,795 645,790 663,789 684,806 686,830 693,850 692,880 680,905 655,928 621,947 620,960 560,983 520,985 512,975 510,987 450,988 390,977 340,957 305,920 288,880 288,855 300,850 293,830 293,818 320,815 337,805 345,790 362,780 360,765 370,752 400,745 440,745'],   // fuente
      [1190, '744,885 747,876 760,874 768,881 768,888 795,890 808,881 818,883 817,891 826,906 790,912 775,924 762,926 762,930 800,929 812,940 836,972 838,971 867,985 866,1015 888,1038 912,1070 906,1092 883,1108 881,1150 891,1157 890,1175 941,1190 940,1235 875,1275 835,1310 780,1330 760,1326 730,1337 700,1331 545,1266 540,1230 506,1205 507,1165 520,1150 508,1120 510,1095 545,1078 572,1086 593,1110 607,1096 606,1054 593,1054 592,1030 600,1014 640,985 700,945 736,935 746,935 746,900'],   // casa de los amigos con su cartel y su muro
      [1030, '812,925 815,895 830,865 855,847 890,840 941,845 941,1030 905,1030 880,1010 850,1008 835,985 822,955'], [1045, '198,1000 225,982 257,997 256,1035 232,1050 200,1033'],
      [1222, '300,1042 318,1042 327,1052 329,1068 348,1085 346,1095 340,1100 336,1125 341,1128 338,1142 326,1150 330,1190 342,1200 340,1218 318,1224 295,1216 292,1198 301,1186 302,1150 288,1145 283,1130 288,1122 282,1100 273,1090 275,1080 291,1066 290,1052'],
      [1500, '482,1375 505,1360 545,1328 570,1323 585,1327 630,1350 655,1375 661,1400 660,1425 675,1420 694,1435 695,1540 560,1560 500,1530 470,1510 452,1480 449,1440 455,1405 480,1393'],
      [1415, '860,1262 878,1256 895,1265 896,1280 912,1298 910,1310 903,1315 898,1332 900,1350 880,1360 880,1385 893,1395 888,1415 840,1412 836,1398 850,1380 852,1360 840,1350 840,1335 845,1330 843,1312 838,1300 840,1290 860,1275'],
      [1800, '342,1508 358,1497 378,1506 382,1530 381,1558 362,1570 345,1570 258,1640 260,1672 214,1672 214,1612 235,1603 256,1612 258,1622 340,1545'], [775, '0,672 40,700 205,640 208,680 243,700 245,755 150,800 0,830']],
    luz: [[253, 622, 120], [316, 1108, 130], [871, 1322, 130], [291, 450, 190], [519, 392, 170], [660, 512, 120], [394, 425, 170], [700, 1166, 150], [586, 122, 110]] },
  clan: { img: 'assets/social/clan.webp', W: 941, H: 1670, foco: .84, alto: 150, max: 10, an: [62, 44], no: [],
    nodos: { ent: [492, 1640], esc: [492, 1500], a: [480, 1320], b: [320, 1180], c: [265, 1010], d: [320, 850], e: [330, 730], f: [440, 645], g: [565, 645], h: [700, 675], m1: [378, 985], m2: [545, 1140], m3: [760, 1095], i: [640, 1235] },
    unir: 'ent-esc esc-a a-b b-c c-d d-e e-f f-g g-h b-m1 c-m1 b-m2 a-m2 a-i i-m2 i-m3 d-m1', mirar: [['f', 0, -1], ['h', .6, -1], ['m1', 1, -.35], ['m2', .35, -1], ['m3', -.6, -1]],
    tapa: [[900, '418,870 422,855 455,835 473,825 475,810 472,782 480,772 525,750 553,755 553,770 578,757 578,735 569,725 572,712 625,690 640,690 670,708 670,730 677,728 725,745 722,730 745,717 795,740 793,760 897,805 897,835 885,848 858,852 857,882 845,895 875,920 870,945 862,950 866,975 850,978 840,960 830,970 828,1000 810,1002 800,970 790,980 770,980 772,935 770,925 715,960 655,990 647,1020 645,1040 608,1060 575,1040 575,1020 580,1000 545,980 526,975 524,1010 512,1015 505,1000 500,1030 478,1033 470,1005 447,1010 450,985 443,970 447,955 443,925 443,915 420,895'],
      [1320, '725,1225 750,1230 775,1250 775,1290 728,1320 690,1300 675,1275 678,1255'], [1540, '288,1395 300,1388 370,1395 378,1410 377,1440 370,1500 362,1545 270,1545 272,1420'], [1540, '607,1385 700,1370 717,1430 717,1480 722,1530 630,1550 616,1500'],
      [1480, '805,1280 818,1277 838,1288 840,1305 877,1335 875,1350 865,1365 860,1420 865,1430 862,1445 815,1472 755,1435 755,1418 765,1410 762,1365 752,1350 755,1325 803,1300']],
    capas: [{ k: 2, b: [222, 296, 300, 398] }, { k: 2, b: [574, 282, 650, 380] }], luz: [[261, 372, 230], [612, 356, 230], [175, 1296, 200], [813, 1396, 200], [121, 455, 130], [851, 412, 130]] },
};
const FZ = 4;   // cuánto se separa en profundidad cada punto de «y»: así dos personajes cercanos no se atraviesan
const pts = t => t.split(' ').map(p => p.split(',').map(Number));
const dentroDe = (L, x, y) => { let d = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if ((L[i][1] > y) !== (L[j][1] > y) && x < (L[j][0] - L[i][0]) * (y - L[i][1]) / (L[j][1] - L[i][1]) + L[i][0]) d = !d; return d; };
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
// las cosas que venden los puestos: manzana, poción, gema, saquito y pan
function genero(mats) {
  const m = (c, e = 0) => { const q = new THREE.MeshStandardMaterial({ color: c, roughness: .45, emissive: c, emissiveIntensity: .18 + e }); mats.push(q); return q; }, me = (g, q, x = 0, y = 0, z = 0) => { mats.push(g); const o = new THREE.Mesh(g, q); o.position.set(x, y, z); return o; }, G = (...h) => { const g = new THREE.Group(); g.add(...h); return g; };
  const pan = me(new THREE.CapsuleGeometry(6, 13, 4, 10), m(0xd99a45)); pan.rotation.z = 1.2;
  return [G(me(new THREE.SphereGeometry(9, 14, 10), m(0xe23b32)), me(new THREE.CylinderGeometry(1, 1.3, 6, 6), m(0x6b4020), 0, 10), me(new THREE.SphereGeometry(3.4, 8, 6), m(0x5fb83a), 4, 11)),
    G(me(new THREE.SphereGeometry(8.5, 14, 10), m(0x9b4dff, .3)), me(new THREE.CylinderGeometry(3, 3.6, 8, 10), m(0xc9a4ff), 0, 10), me(new THREE.CylinderGeometry(3.6, 3.6, 4, 10), m(0x8a5a2c), 0, 15)),
    G(me(new THREE.OctahedronGeometry(10), m(0x35d0f0, .35))), G(me(new THREE.SphereGeometry(9, 12, 9), m(0xb98246)), me(new THREE.ConeGeometry(5, 9, 10), m(0xb98246), 0, 10), me(new THREE.TorusGeometry(3.6, 1.4, 6, 12), m(0xffc93d), 0, 7.5)), G(pan)];
}
let REN = null, ACT = null, BOLA = null;   // un solo lienzo 3D para los dos lugares
export function monta(caja, sitio, gente) {   // gente: [{ t, tex, n }]  (n = nombre que se ve encima)
  quita(); const D = LUGAR[sitio], bajo = !!window.__lowGfx;
  if (!REN) { REN = new THREE.WebGLRenderer({ alpha: true, antialias: !bajo }); REN.setClearColor(0, 0); REN.domElement.className = 'plz3d'; }
  REN.setPixelRatio(Math.min(bajo ? 1 : 2, devicePixelRatio || 1)); caja.appendChild(REN.domElement); BOLA = BOLA || bola();
  const nom = document.createElement('div'); nom.className = 'plznom'; caja.appendChild(nom);
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 0, -1, -9000, 9000), E = ACT = { sitio, D, sc, cam, caja, nom, vivo: true, P: [], esc: 1, ox: 0, oy: 0 };
  sc.add(new THREE.HemisphereLight(0xfff3e6, 0x8a78c0, 2.1)); const sol = new THREE.DirectionalLight(0xfff0dc, 2.3); sol.position.set(-4, 9, 8); sc.add(sol);
  const T = { value: 0 }, mats = [];
  const im = new Image(); im.onload = () => { if (!E.vivo) return;   // cada zona animada es un recorte de la imagen con su propio movimiento
    for (const C of D.capas) { const [x0, y0, x1, y1] = C.b, k = im.naturalWidth / D.W, cv = document.createElement('canvas'); cv.width = Math.round((x1 - x0) * k); cv.height = Math.round((y1 - y0) * k); cv.getContext('2d').drawImage(im, x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, 0, 0, cv.width, cv.height);
      const t = new THREE.CanvasTexture(cv); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; const A = [0, 1, 2, 3].map(i => new THREE.Vector2(...((C.a || [])[i] || [0, 0])));
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: t }, T, K: { value: C.k }, B: { value: new THREE.Vector4(x0, y0, x1, y1) }, A: { value: A } }, vertexShader: 'varying vec2 u; varying vec2 p; void main(){ u=uv; p=vec2(position.x,-position.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: GLSL });
      const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, -(y0 + y1) / 2, 0); const q = new THREE.Mesh(g, m); q.position.z = (C.y || 0) * FZ; q.renderOrder = -5; sc.add(q); mats.push(m, t, g); } }; im.src = D.img;
  E.luces = D.luz.map(([x, y, s]) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: BOLA, color: 0xffb040, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false })); m.position.set(x, -y, -2900); m.scale.setScalar(s); m.renderOrder = -4; m.userData = { s, f: R(0, 9) }; sc.add(m); mats.push(m.material); return m; });
  // siluetas invisibles: solo escriben la profundidad, y así tapan a quien pase por detrás (se ve la imagen del fondo)
  const TAPA = D.tapa.map(([y, t]) => [y, pts(t)]), hueco = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }); mats.push(hueco);
  for (const [y, L] of TAPA) { const g = new THREE.ShapeGeometry(new THREE.Shape(L.map(p => new THREE.Vector2(p[0], -p[1])))), q = new THREE.Mesh(g, hueco); q.position.z = y * FZ; q.renderOrder = -10; sc.add(q); mats.push(g); }
  // gotas de la fuente
  const got = []; if (sitio === 'plaza') { const g = new THREE.CircleGeometry(3.2, 8), m = new THREE.MeshBasicMaterial({ color: 0xc8f4ff, transparent: true, opacity: .9 }); mats.push(g, m); for (let i = 0; i < 26; i++) { const q = new THREE.Mesh(g, m); q.renderOrder = -3; q.position.z = 862 * FZ; q.userData = { t: 9 }; q.scale.setScalar(0); sc.add(q); got.push(q); } }
  // caminos
  const V = {}; for (const u of D.unir.split(' ')) { const [a, b] = u.split('-'); (V[a] = V[a] || []).push(b); (V[b] = V[b] || []).push(a); }
  const camino = (a, b) => { const de = { [a]: null }, Q = [a]; while (Q.length) { const x = Q.shift(); if (x === b) break; for (const y of V[x].slice().sort(() => Math.random() - .5)) if (!(y in de)) { de[y] = x; Q.push(y); } } const o = []; for (let x = b; x && x !== a; x = de[x]) o.unshift(x); return o; };
  const sombra = new THREE.MeshBasicMaterial({ map: BOLA, color: 0x1a0f3a, transparent: true, opacity: .5, depthWrite: false }), sg = new THREE.PlaneGeometry(1, 1); mats.push(sombra, sg);
  const nodos = Object.keys(D.nodos), libres = nodos.slice().sort(() => Math.random() - .5);
  gente.slice(0, bajo ? Math.min(7, D.max) : D.max).forEach((g, i) => setTimeout(() => { if (!E.vivo) return; let rig; try { rig = S().createCharacter(g.t, g.tex || null); } catch (e) { return; }
    const nd = libres[i % libres.length], [x, y] = D.nodos[nd], base = new THREE.Group(), inc = new THREE.Group(), gira = new THREE.Group(), adj = new THREE.Group(), som = new THREE.Mesh(sg, sombra); inc.rotation.x = INCL; adj.add(rig.root); gira.add(adj); inc.add(gira); base.add(inc); sc.add(base); sc.add(som); inc.visible = som.visible = false;
    const P = { ...g, rig, base, inc, gira, adj, som, nd, x, y, ruta: [], est: 'para', espera: R(.2, 3), dir: R(-1, 1), an: R(-1, 1), fr: 0, listo: false, vel: R(46, 66), salto: 0, rx: 34, ry: 26, atas: 0, frio: R(1, 5) };
    if (g.n) { P.el = document.createElement('b'); P.el.className = 'plzn o'; P.el.textContent = g.n; P.el.style.visibility = 'hidden'; nom.appendChild(P.el); }
    E.P.push(P); }, i * 130));   // de uno en uno: así no se atasca al entrar
  const boc = document.createElement('div'); boc.className = 'plzt'; boc.innerHTML = '<span></span><i></i>'; nom.appendChild(boc);   // el bocadillo (uno solo: habla una pareja cada vez)
  const mide = P => {   // tamaño: todos con una altura parecida, sin que salga ninguno enorme
    let hay = !!P.rig.mainSc; if (!hay) P.rig.root.traverse(o => { if (o.isMesh) hay = true; }); if (!hay || ++P.fr < 4) return; P.adj.scale.setScalar(1); P.adj.position.set(0, 0, 0);
    const an = P.inc.rotation.x, ay = P.gira.rotation.y, v = new THREE.Vector3(), b = new THREE.Box3(), cu = new THREE.Box3(); P.inc.rotation.x = 0; P.gira.rotation.y = 0; P.base.position.set(0, 0, 0); P.base.updateMatrixWorld(true);
    P.rig.root.traverseVisible(o => { if (!o.isMesh || !o.geometry.attributes.position) return; if (o.isSkinnedMesh) o.skeleton.update(); const A = o.geometry.attributes, f = o.isSkinnedMesh && A.skinIndex ? o.skeleton.bones.map(q => /hand|arm|fore|claw|mech|club|shard|spark|^pet|flecha/i.test(q.name)) : null, N = A.position.count, pa = Math.max(1, Math.floor(N / 1500));
      for (let i = 0; i < N; i += pa) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld); b.expandByPoint(v); let q = 0; if (f) for (let j = 0; j < 4; j++) if (f[A.skinIndex.getComponent(i, j)]) q += A.skinWeight.getComponent(i, j); if (q < .5) cu.expandByPoint(v); } });
    P.inc.rotation.x = an; P.gira.rotation.y = ay; if (b.isEmpty()) { P.fr = 0; return; } if (cu.isEmpty()) cu.copy(b); if (!isFinite(cu.max.y - cu.min.y + b.max.y + b.max.x)) { P.fr = 0; return; }   // el modelo aún no está colocado
    const al = cu.max.y - cu.min.y, an2 = Math.max(cu.max.x - cu.min.x, .01), s = Math.min(1 / al, 1.05 / an2, 1.35 / Math.max(b.max.y - b.min.y, .01)) * D.alto * (.92 + .16 * (P.t.charCodeAt(0) % 5) / 4), c = cu.getCenter(new THREE.Vector3());
    P.adj.scale.setScalar(s); P.adj.position.set(-c.x * s, -Math.min(0, b.min.y) * s, -c.z * s); P.h = al * s; P.an2 = an2 * s; P.rx = Math.max(25, Math.min(50, Math.max(an2, (cu.max.z - cu.min.z) * .8) * s * .5 + 4)); P.ry = P.rx * .72; P.listo = true; P.inc.visible = P.som.visible = true; P.pop = 0; };
  const mira = (P, dx, dy) => { P.dir = Math.atan2(dx, dy / Math.sin(INCL + .35)); };
  const ve = (P, nd) => { P.ruta = camino(P.nd, nd); if (!P.ruta.length) P.ruta = [nd]; P.est = 'anda'; P.atas = 0; };
  const cerca = (P, Q) => Math.hypot((P.x - Q.x) / (P.rx + Q.rx), (P.y - Q.y) / (P.ry + Q.ry));   // 1 = se tocan
  const tapado = P => TAPA.some(([y, L]) => y > P.y && (dentroDe(L, P.x, P.y - P.h * .8) || dentroDe(L, P.x, P.y - P.h * .35)));
  const EJES = D.unir.split(' ').map(u => u.split('-').map(n => D.nodos[n]));
  const acera = P => {   // que nadie se salga del camino ni pise la fuente
    let m = 1e9, bx = 0, by = 0; const [ax, ay] = D.an; for (const [a, b] of EJES) { const ux = (b[0] - a[0]) / ax, uy = (b[1] - a[1]) / ay, k = Math.max(0, Math.min(1, ((P.x - a[0]) / ax * ux + (P.y - a[1]) / ay * uy) / (ux * ux + uy * uy))), x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, d = Math.hypot((P.x - x) / ax, (P.y - y) / ay); if (d < m) { m = d; bx = x; by = y; } }
    if (m > 1) { P.x = bx + (P.x - bx) / m; P.y = by + (P.y - by) / m; }
    for (const [x, y, a, b] of D.no) { const d = Math.hypot((P.x - x) / (a + P.rx * .5), (P.y - y) / b); if (d < 1 && d > 0) { P.x = x + (P.x - x) / d; P.y = y + (P.y - y) / d; } }
  };
  const PAUSA = 5;   // segundos de silencio entre una conversación y la siguiente
  /* charlas: cuando dos se cruzan, a veces se paran y sueltan una de las suyas (js/charlas.js) */
  let CH = null, prox = 5, pausa = 1.5, MANO = null; const vistos = new Set(), dichas = {};
  const visible = P => { const x = (P.x - E.ox) * E.esc, y = (P.y - E.oy) * E.esc; return x > 34 && x < E.w - 34 && y > 90 && y < E.h - 120 && !tapado(P); };
  const libre = P => P.listo && P.frio <= 0 && (P.est === 'anda' || P.est === 'para');
  const habla = (P, Q) => { const L = window.__charlas; if (CH || !L || P.t === Q.t) return false; const k = [P.t, Q.t].sort().join(), ya = dichas[k] || (dichas[k] = []); if (ya.length >= 20) ya.length = 0; let i = 0; if (ya.length || Math.random() < .25) do i = Math.floor(Math.random() * 20); while (ya.includes(i)); const T = L.saca(P.t, Q.t, i); if (!T) return false; ya.push(i);
    CH = { p: [P, Q], T, n: -1, t: .5 }; for (const [a, b] of [[P, Q], [Q, P]]) { a.est = 'habla'; mira(a, b.x - a.x, Math.max(b.y - a.y, -12) + 16); } return true; };
  const calla = () => { boc.classList.remove('on'); for (const P of CH.p) { P.est = 'para'; P.espera = R(.2, .7); P.frio = R(7, 13); } CH = null; pausa = prox = PAUSA; };
  const hablando = dt => { if ((CH.t -= dt) > 0) return; const l = CH.T[++CH.n]; if (!l) return calla(); const P = CH.p[l[0]]; CH.t = 1.5 + l[1].length * .055; CH.q = P; boc.firstChild.textContent = l[1]; boc.classList.add('on'); CH.w = 0; if (/[!¡]/.test(l[1]) || Math.random() < .3) P.salto = .9; };
  const cruces = dt => {   // ¿alguien se acaba de cruzar con alguien?
    if (!CH) pausa -= dt;
    for (let i = 0; i < E.P.length; i++) for (let j = i + 1; j < E.P.length; j++) { const P = E.P[i], Q = E.P[j], k = i + '-' + j; if (!P.listo || !Q.listo) continue; const d = cerca(P, Q); if (d > 1.9) { vistos.delete(k); continue; } if (d > 1.35 || vistos.has(k)) continue; if (CH || pausa > 0 || !libre(P) || !libre(Q) || !visible(P) || !visible(Q)) continue; vistos.add(k); if (Math.random() < .75) habla(P, Q); }
    if (!CH && (prox -= dt) <= 0) { prox = R(5, 9); const L = E.P.filter(libre); if (L.length > 1) { const a = pick(L), b = L.filter(x => x !== a).sort((p, q) => cerca(p, a) - cerca(q, a))[0]; vistos.clear(); suelta(a); suelta(b); ve(a, b.nd); b.est = 'para'; b.espera = Math.max(b.espera, 5); } } };   // si hace rato que nadie habla, uno va a buscar a otro
  /* puestos de la tienda: coge una cosa del mostrador, la mira por los dos lados y la deja (o se la queda) · tablón: se queda leyendo */
  const GEN = sitio === 'plaza' ? genero(mats) : [], POBL = D.mirar.filter(m => m[3]).map(m => m[0]);
  const suelta = P => { if (P.cosa) { P.base.remove(P.cosa); P.cosa = null; } P.tc = 0; P.lee = null; P.adj.rotation.x = 0; };
  const curiosea = (P, dt) => {
    P.tl -= dt; const [dx, dy] = P.mi;
    if (P.lee === 'tablon') { if (P.tl <= 0) { P.tl = R(1, 2); const g = R(-.35, .35); mira(P, dx + g, dy); } P.adj.rotation.x = .05 * Math.sin(T.value * 1.7); return; }
    if (!P.cosa) { P.adj.rotation.x *= Math.max(0, 1 - dt * 6); if (P.tl > 0 || P.espera < 2.6) return; P.cosa = pick(GEN).clone(); P.cosa.scale.setScalar(0); P.base.add(P.cosa); P.tc = 0; P.gua = Math.random() < .35; mira(P, dx + R(-.3, .3), dy); return; }
    P.tc += dt; const t = P.tc, sube = Math.min(1, t / .7), vuelve = Math.max(0, Math.min(1, (t - 2.1) / .6)), l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, k = sube * (1 - vuelve), f = P.rx * (P.gua ? 1.6 - vuelve - .15 * sube : 1.6 - .15 * k), al = P.h * (P.gua ? .28 + .36 * sube - .2 * vuelve : .28 + .36 * k);
    P.adj.rotation.x = .24 * Math.sin(Math.min(1, t / .9) * Math.PI) + (P.gua ? 0 : .2 * Math.sin(vuelve * Math.PI)); P.cosa.position.set(ux * f, al - uy * f * .45, (uy >= 0 ? 60 : -60) + 40); P.cosa.rotation.y = t * 2.4; P.cosa.scale.setScalar(Math.min(1, t * 5) * (P.gua ? 1 - vuelve : 1 - Math.max(0, (t - 2.55) / .2)) * 1.4);
    if (t > 2.75) { if (P.gua) P.salto = .8; P.base.remove(P.cosa); P.cosa = null; P.tl = R(.4, 1.2); }
  };
  const llega = P => { P.est = 'para'; const M = pick(D.mirar.filter(m => m[0] === P.nd)); if (M && (M[3] || Math.random() < .8)) { P.est = 'mira'; P.espera = M[3] === 'tienda' ? R(8, 14) : M[3] ? R(6, 10) : R(3.5, 7); if (M[3]) { P.lee = M[3]; P.mi = [M[1], M[2]]; P.tl = R(.5, 1); } return mira(P, M[1], M[2]); } P.espera = R(.2, 2.2); if (Math.random() < .5) mira(P, R(-1, 1), 1); };
  const paso = (P, dt) => {
    P.frio -= dt;
    if (P.est === 'mano') { P.an += Math.atan2(Math.sin(P.dir - P.an), Math.cos(P.dir - P.an)) * Math.min(1, dt * 9); return; }
    if (P.est === 'cae') { const c = P.cae; c.t = Math.min(1, c.t + dt * 4); const k = c.t * (2 - c.t); P.x = c.x0 + (c.x - c.x0) * k; P.y = c.y0 + (c.y - c.y0) * k; if (c.t >= 1) { P.est = 'para'; P.espera = R(.8, 1.6); P.frio = 0; if (c.q) { if (CH) calla(); habla(P, c.q); } } return; }
    if (P.est === 'anda') { const [nx, ny] = D.nodos[P.ruta[0]], [px, py] = D.nodos[P.nd]; let ux = nx - px, uy = ny - py; const ul = Math.hypot(ux, uy); if (ul > 1) { ux /= ul; uy /= ul; } else ux = uy = 0;   // cada uno va por su derecha
      const fijo = P.ruta.length === 1 && POBL.includes(P.ruta[0]) ? 0 : 1, tx = nx - uy * P.rx * .85 * fijo, ty = ny + ux * P.ry * .8 * fijo; let dx = tx - P.x, dy = ty - P.y; const d = Math.hypot(dx, dy); if (d < 9 || (ul > 1 && (P.x - nx) * ux + (P.y - ny) * uy > -4 && d < 60)) { P.nd = P.ruta.shift(); P.atas = 0; if (!P.ruta.length) llega(P); return; }
      dx /= d; dy /= d; const v = P.vel * dt * (D.alto / 125) * (.72 + .28 * Math.abs(dx)); let gx = dx, gy = dy;
      for (const Q of E.P) { if (Q === P || !Q.listo) continue; const c = cerca(P, Q), qx = Q.x - P.x, qy = Q.y - P.y; if (c < 1.8 && qx * dx + qy * dy > 0) { const l = (dx * qy - dy * qx) > 0 ? -1 : 1, f = (1.8 - c) * 1.1; gx += -dy * l * f; gy += dx * l * f; } }   // se aparta un poco para no chocar
      const g = Math.hypot(gx, gy) || 1, x0 = P.x, y0 = P.y; P.x += gx / g * v; P.y += gy / g * v; P.qx = x0; P.qy = y0; P.qv = v; P.qd = [dx, dy]; mira(P, gx / g, gy / g); }
    else if (P.est !== 'habla') { P.espera -= dt; if (P.est === 'para' && P.espera > .5 && Math.random() < dt * .12) P.salto = 1; if (P.lee) curiosea(P, dt);
      if (P.espera <= 0 && !P.cosa) { if (P.lee) suelta(P); const o = nodos.filter(n => n !== P.nd && !E.P.some(q => q !== P && (q.ruta[q.ruta.length - 1] || q.nd) === n)), g = o.filter(n => POBL.includes(n)), y = POBL.includes(P.nd); ve(P, pick(g.length && !y && Math.random() < .4 ? g : o.length ? o : nodos)); } }
    P.salto = Math.max(0, P.salto - dt); let da = P.dir - P.an; da = Math.atan2(Math.sin(da), Math.cos(da)); P.an += da * Math.min(1, dt * 7);
  };
  const choques = dt => {
    const L = E.P.filter(P => P.listo && P.est !== 'mano' && P.est !== 'cae'), W = { anda: 1, para: .45, mira: .3, habla: .04 };
    for (let n = 0; n < 5; n++) { for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const P = L[i], Q = L[j], c = cerca(P, Q); if (c >= 1) continue; let ux = (P.x - Q.x) / (P.rx + Q.rx), uy = (P.y - Q.y) / (P.ry + Q.ry); if (c < .02) { ux = i % 2 ? .02 : -.02; uy = .01; } const l = Math.hypot(ux, uy), f = 1 - c, a = W[P.est], b = W[Q.est], X = ux / l * f * (P.rx + Q.rx), Y = uy / l * f * (P.ry + Q.ry); P.x += X * a / (a + b); P.y += Y * a / (a + b); Q.x -= X * b / (a + b); Q.y -= Y * b / (a + b); } for (const P of L) acera(P); }
    for (const P of L) if (P.est === 'anda' && P.qd) { const av = (P.x - P.qx) * P.qd[0] + (P.y - P.qy) * P.qd[1]; P.atas = av < P.qv * .35 ? P.atas + dt : Math.max(0, P.atas - dt * 2); if (P.atas > 1.1) { const v = V[P.nd].filter(n => n !== P.ruta[0]), at = P.ruta[0]; P.atas = 0; if (Math.random() < .6 && v.length) { P.ruta = [P.nd, pick(v)]; P.nd = at; } else { P.est = 'para'; P.espera = R(.5, 1.2); } } }   // no cabe: da media vuelta o espera
  };
  E.cerca = cerca; E.mueve = dt => { for (const P of E.P) if (P.listo) paso(P, dt); choques(dt); if (E.P.length > 1 && !MANO) cruces(dt); if (CH) hablando(dt); };
  /* COGER A UNO CON EL DEDO y llevarlo hasta otro para que hablen: se callan todos y se pone dorado aquel con el que hablaría si lo sueltas */
  const ORO = new THREE.Color(1, .72, .12), aro = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: BOLA, color: 0xffc928, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending })); aro.visible = false; aro.renderOrder = -1; sc.add(aro); mats.push(aro.material);
  const dora = (P, on) => P.rig.root.traverse(o => {
    if (!o.isMesh && !o.isSkinnedMesh) return;
    if (!on) { if (o.userData.sinOro) { [].concat(o.material).forEach(m => m.dispose()); o.material = o.userData.sinOro; delete o.userData.sinOro; } return; }
    if (o.userData.sinOro) return; o.userData.sinOro = o.material; const c = m => { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; if (q.color) q.color.lerp(ORO, .72).multiplyScalar(1.25); if (q.emissive) { q.emissive.copy(ORO); q.emissiveMap = null; q.emissiveIntensity = .42; } return q; }; o.material = Array.isArray(o.material) ? o.material.map(c) : c(o.material); });
  const apunta = Q => { if (MANO.q === Q) return; if (MANO.q) { dora(MANO.q, false); MANO.q.est = 'para'; MANO.q.espera = R(.5, 1.5); } MANO.q = Q; aro.visible = !!Q; if (Q) { suelta(Q); Q.est = 'para'; Q.espera = 1e9; dora(Q, true); Q.salto = .5; } };
  const punto = (x, y) => [E.ox + x / E.esc, E.oy + y / E.esc];
  E.coge = (x, y) => { const [u, v] = punto(x, y), P = E.P.filter(P => P.listo && Math.abs(P.x - u) < D.alto * .36 && v < P.y + 12 && v > P.y - P.h * 1.05).sort((a, b) => b.y - a.y)[0]; return P || null; };
  E.lleva = (P, x, y) => {
    if (!MANO) { MANO = { p: P, q: null }; if (CH) calla(); suelta(P); P.est = 'mano'; P.ruta = []; }
    const [u, v] = punto(x, y); P.x = u; P.y = v + P.h * .45; mira(P, 0, 1);
    const Q = E.P.filter(q => q !== P && q.listo && q.t !== P.t).map(q => [q, Math.hypot(q.x - P.x, (q.y - P.y) * 1.15)]).sort((a, b) => a[1] - b[1])[0]; apunta(Q && Q[1] < D.alto * 1.5 ? Q[0] : null); };
  E.deja = () => {
    if (!MANO) return; const P = MANO.p, Q = MANO.q; apunta(null); MANO = null; let x = P.x, y = P.y;
    if (Q) { const l = P.x < Q.x ? -1 : 1, a = [l, -l].map(k => { const o = { x: Q.x + k * (P.rx + Q.rx) * 1.08, y: Q.y + 2, rx: P.rx }; acera(o); return o; }).sort((a, b) => cerca(b, Q0(P, Q)) - cerca(a, Q0(P, Q)))[0]; P.nd = Q.nd; x = a.x; y = a.y; }
    else { let m = 1e9; for (const n of nodos) { const d = Math.hypot(D.nodos[n][0] - P.x, D.nodos[n][1] - P.y); if (d < m) { m = d; P.nd = n; } } const o = { x, y, rx: P.rx }; acera(o); x = o.x; y = o.y; }
    P.est = 'cae'; P.cae = { x0: P.x, y0: P.y, x, y, t: 0, q: Q }; if (Q) { Q.est = 'para'; Q.espera = 3; } };
  const Q0 = (P, Q) => ({ x: Q.x, y: Q.y, rx: Q.rx, ry: Q.ry });
  let ult = performance.now(), acu = 0; const reloj = now => { if (!E.vivo) return; requestAnimationFrame(reloj); acu += Math.max(0, now - ult) / 1000; ult = now; if (document.hidden || !caja.offsetParent) { acu = 0; return; } if (acu < (bajo ? .045 : .022)) return; const dt = Math.min(.07, acu); acu = 0; T.value += dt; dibuja(dt); };
  const dibuja = dt => {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; if (w !== E.w || h !== E.h) { E.w = w; E.h = h; REN.setSize(w, h, false); E.esc = Math.max(w / D.W, h / D.H); E.ox = (D.W - w / E.esc) * D.foco; E.oy = (D.H - h / E.esc) / 2; cam.left = E.ox; cam.right = E.ox + w / E.esc; cam.top = -E.oy; cam.bottom = -(E.oy + h / E.esc); cam.updateProjectionMatrix(); if (E.talla) E.talla(E); }
    for (const l of E.luces) { const k = .84 + .1 * Math.sin(T.value * 9 + l.userData.f) + .08 * Math.sin(T.value * 23 + l.userData.f * 3); l.scale.setScalar(l.userData.s * k); l.material.opacity = .34 * k; }
    for (const q of got) { const u = q.userData; u.t += dt; if (u.t > u.d || !u.d) { const c = pick([[426, 846], [527, 862], [566, 811]]); u.x = c[0]; u.y = c[1]; u.vx = R(-26, 26); u.vy = R(-62, -30); u.t = 0; u.d = R(.35, .6); q.scale.setScalar(R(.5, 1.2)); } q.position.x = u.x + u.vx * u.t; q.position.y = -(u.y + u.vy * u.t + 150 * u.t * u.t); }
    E.mueve(dt);
    for (const P of E.P) {
      P.rig.update(dt, { moving: P.est === 'anda', cheer: P.salto > 0 }); if (!P.listo) { mide(P); if (!P.listo) continue; } P.pop = Math.min(1, P.pop + dt * 3); const k = P.pop * (2 - P.pop);
      const al = P.est === 'mano' ? 16 : 0, zz = P.est === 'mano' || P.est === 'cae' ? D.H * FZ : P.y * FZ; P.base.position.set(P.x, -P.y + al, zz); P.base.scale.setScalar(k * (al ? 1.08 : 1)); P.gira.rotation.y = P.an; P.som.position.set(P.x, -P.y, zz - 110); if (MANO && MANO.q === P) { const f = 1 + .08 * Math.sin(T.value * 7); aro.position.set(P.x, -P.y, P.y * FZ - 105); aro.scale.set(P.an2 * 2.3 * f, P.an2 * 1.25 * f, 1); } P.som.scale.set(P.an2 * 1.25, P.an2 * .62, 1);
      const px = (P.x - E.ox) * E.esc, py = (P.y - al - E.oy - P.h * .9 - 8) * E.esc; if (P.el) { P.el.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%)`; P.el.style.zIndex = Math.round(P.y); P.el.style.visibility = ''; } if (CH && CH.q === P) { const w2 = CH.w || (CH.w = boc.offsetWidth), h2 = boc.offsetHeight, x = Math.max(6, Math.min(w - w2 - 6, px - w2 / 2)), y = Math.max(8, py - h2 - (P.el ? 26 : 8)); boc.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; boc.lastChild.style.left = Math.max(14, Math.min(w2 - 14, px - x)) + 'px'; }
    }
    REN.render(sc, cam);
  };
  E.toca = (x, y) => { const u = E.ox + x / E.esc, v = E.oy + y / E.esc, L = E.P.filter(P => P.listo && Math.abs(P.x - u) < D.alto * .36 && v < P.y + 12 && v > P.y - P.h * 1.05).sort((a, b) => b.y - a.y); if (!L.length) return null; L[0].salto = 1.4; return L[0]; };
  E.fin = () => { E.vivo = false; for (const m of mats) m.dispose && m.dispose(); sombra.dispose(); nom.remove(); if (REN.domElement.parentNode === caja) REN.domElement.remove(); sc.clear(); REN.renderLists.dispose(); };
  E.dibuja = dibuja; requestAnimationFrame(reloj); return E;
}
export function quita() { if (ACT) { ACT.fin(); ACT = null; } }
const chj = document.createElement('script'); chj.src = new URL('charlas.js' + new URL(import.meta.url).search, import.meta.url); document.head.appendChild(chj);
window.__plaza = { monta, quita, LUGAR, get act() { return ACT; } }; dispatchEvent(new Event('plaza-lista'));
