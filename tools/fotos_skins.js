// Fotos y emojis de las skins, sacados de su modelo 3D. PASO 1 de 2 (el 2 es tools/fotos_skins.py).
// Cada skin tiene un gesto de cabeza (GESTO) que casa con sus efectos (los dibuja el paso 2). GESTOS=1: solo rehace los emojis.
// Uso (desde la raíz): (cd bestiario && python3 -m http.server 8124 &) ; NODE_PATH=$(npm root -g) node tools/fotos_skins.js <carpeta> [tipo_id ...]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const root = path.join(__dirname, '..', 'bestiario'), out = process.argv[2], only = process.argv.slice(3);
const src = fs.readFileSync(path.join(root, 'js/game.js'), 'utf8'), block = src.slice(src.indexOf('const SKINS = {'), src.indexOf('\n};', src.indexOf('const SKINS = {')));
const skins = [...block.matchAll(/^  (\w+): \[\{ id: '(\w+)'.*?tex: 'glb:(\w+)'/gm)].map(m => ({ t: m[1], id: m[2], tex: 'glb:' + m[3] })).filter(k => !only.length || only.includes(k.t + '_' + k.id));
const importmap = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/<script type="importmap">[\s\S]*?<\/script>/)[0];
const GESTO = { sevora_galactica: 'enfado', carl_galactico: 'brillo', clomny_zombi: 'risa', syle_zombi: 'enfado', gabriel_zombi: 'enfado', cryo_superviviente: 'fuego', tanko_cueva: 'enfado', willson_neolitico: 'brillo', duno_fuego: 'fuego', sise_chaman: 'enfado', paira_heroe: 'brillo', bushi_heroe: 'enfado', peipo_heroe: 'risa', artur_heroe: 'fuego', kairo_productor: 'musica', treason_jeque: 'brillo', eiv_musical: 'musica', mauna_musical: 'musica', umbra_caballero: 'enfado', bolab_chocolate: 'enfado', ayew_remate: 'risa', baltor_nieve: 'fiesta', barny_grifo: 'musica', barwinn_herculeo: 'brillo', batisko_nieve: 'frio', cromwan_trueno: 'enfado', denton_mitico: 'brillo', dirk_bandido: 'risa', dollix_helado: 'amor', feiron_kraken: 'enfado', gloop_dulce: 'fiesta', glop_dulce: 'amor', istian_elfo: 'fiesta', jaspe_navidad: 'musica', jess_serif: 'enfado', kogi_lunar: 'brillo', nelu_ardiente: 'fuego', orion_lava: 'fuego', osko_fatuo: 'llanto', pomona_justiciera: 'brillo', rix_faraon: 'musica', rogue_lava: 'fuego' };
const page = `<!doctype html><base href="/"><body style="margin:0">${importmap}<canvas id=c width=900 height=900></canvas><script type="module">
import { createCharacter, setupScene, THREE } from '/js/models.js';
const q = new URLSearchParams(location.search), c = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(900, 900, false);
const S = new THREE.Scene(); setupScene(R, S, { shadows: false });
const rig = createCharacter(q.get('t'), q.get('tex')); S.add(rig.root);
const cam = new THREE.OrthographicCamera(-1.4, 1.4, 1.4, -1.4, .1, 50), el = 6 * Math.PI / 180, cy = .85; cam.position.set(0, cy + 10 * Math.sin(el), 10 * Math.cos(el)); cam.lookAt(0, cy, 0);
let head = null, neck = []; const Q = new THREE.Quaternion(), EU = new THREE.Euler(), V = new THREE.Vector3(), TAU = Math.PI * 2;
// gesto de cabeza: [inclinar adelante, girar, ladear] en radianes según el momento k (0-1) del bucle
const G = { risa: k => [-.22 + .16 * Math.sin(k * TAU * 6), 0, .1 * Math.sin(k * TAU)], fiesta: k => [-.1 * Math.abs(Math.sin(k * TAU * 2)), .15 * Math.sin(k * TAU), .16 * Math.sin(k * TAU * 2)], musica: k => [.06 * Math.sin(k * TAU * 4), .1 * Math.sin(k * TAU * 2), .24 * Math.sin(k * TAU * 2)],
  brillo: k => [-.12, .3 * Math.sin(k * TAU), .08 * Math.sin(k * TAU)], frio: k => [.14, .09 * Math.sin(k * TAU * 12), 0], enfado: k => [.16, .2 * Math.sin(k * TAU * 5) * (k > .35 ? 1 : .25), 0], amor: k => [-.04, 0, .26 * Math.sin(k * TAU)], fuego: k => [.12 - .22 * Math.max(0, Math.sin(k * TAU)), .05 * Math.sin(k * TAU * 9), 0], llanto: k => [.26 + .08 * Math.sin(k * TAU * 4), 0, .1 * Math.sin(k * TAU * 2)] }[q.get('g')];
const step = (s, o, k = null) => { for (let i = 0; i < 4; i++) { rig.jug = null; rig.update(s / 4, o); }
  if (!head) rig.root.traverse(o => { if (!head && o.isBone && /^head/i.test(o.name)) head = o; });
  let old = null; if (head && k !== null && G) { old = head.quaternion.clone(); const [x, y, z] = G(k); head.quaternion.multiply(Q.setFromEuler(EU.set(x, y, z))); }
  R.render(S, cam); if (head && k !== null) { rig.root.updateMatrixWorld(true); head.getWorldPosition(V).project(cam); neck.push([(V.x + 1) * 450, (1 - V.y) * 450]); }
  const u = c.toDataURL('image/png'); if (old) head.quaternion.copy(old); return u; };
const wait = () => { let ok = false; rig.root.traverse(o => { if (o.isMesh && o.geometry.attributes.position?.count > 500) ok = true; }); if (!ok) return setTimeout(wait, 200);
  setTimeout(() => { window.shots = () => { let still; for (let i = 0; i < 12; i++) still = step(1 / 12, {}); const fr = []; for (let i = 0; i < 24; i++) fr.push(step(1 / 12, { cheer: true }, i / 24)); return { still, fr, neck }; }; }, 1500); };
wait();
</script>`;
(async () => {
  const dir = path.join(root, '_tmp'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'skinfoto' + process.pid + '.html'), page); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await (await b.newContext({ viewport: { width: 900, height: 900 } })).newPage();
  p.on('pageerror', e => console.log(e.message));
  const save = (n, u) => fs.writeFileSync(path.join(out, n), Buffer.from(u.split(',')[1], 'base64'));
  for (const k of skins) {
    await p.goto(`http://127.0.0.1:8124/_tmp/skinfoto${process.pid}.html?t=${k.t}&tex=${k.tex}&g=${GESTO[k.t + '_' + k.id] || 'fiesta'}`); await p.waitForFunction('window.shots', null, { timeout: 90000 });
    const r = await p.evaluate(() => window.shots()), n = k.t + '_' + k.id;
    fs.writeFileSync(path.join(out, n + '.json'), JSON.stringify({ g: GESTO[n] || 'fiesta', neck: r.neck })); save(n + '.png', r.still); r.fr.forEach((u, i) => save(`${n}.${String(i).padStart(2, '0')}.png`, u)); console.log(n);
  }
  await b.close(); fs.unlinkSync(path.join(dir, 'skinfoto' + process.pid + '.html'));
})();
