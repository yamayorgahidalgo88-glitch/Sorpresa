// Fotos y emojis de las skins, sacados de su modelo 3D. PASO 1 de 2 (el 2 es tools/fotos_skins.py).
// Uso (desde la raíz): (cd bestiario && python3 -m http.server 8124 &) ; NODE_PATH=$(npm root -g) node tools/fotos_skins.js <carpeta> [tipo_id ...]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const root = path.join(__dirname, '..', 'bestiario'), out = process.argv[2], only = process.argv.slice(3);
const src = fs.readFileSync(path.join(root, 'js/game.js'), 'utf8'), block = src.slice(src.indexOf('const SKINS = {'), src.indexOf('\n};', src.indexOf('const SKINS = {')));
const skins = [...block.matchAll(/^  (\w+): \[\{ id: '(\w+)'.*?tex: 'glb:(\w+)'/gm)].map(m => ({ t: m[1], id: m[2], tex: 'glb:' + m[3] })).filter(k => !only.length || only.includes(k.t + '_' + k.id));
const importmap = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/<script type="importmap">[\s\S]*?<\/script>/)[0];
const page = `<!doctype html><base href="/"><body style="margin:0">${importmap}<canvas id=c width=900 height=900></canvas><script type="module">
import { createCharacter, setupScene, THREE } from '/js/models.js';
const q = new URLSearchParams(location.search), c = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(900, 900, false);
const S = new THREE.Scene(); setupScene(R, S, { shadows: false });
const rig = createCharacter(q.get('t'), q.get('tex')); S.add(rig.root);
const cam = new THREE.OrthographicCamera(-1.4, 1.4, 1.4, -1.4, .1, 50), el = 6 * Math.PI / 180, cy = .85; cam.position.set(0, cy + 10 * Math.sin(el), 10 * Math.cos(el)); cam.lookAt(0, cy, 0);
const step = (s, o) => { for (let i = 0; i < 4; i++) rig.update(s / 4, o); R.render(S, cam); return c.toDataURL('image/png'); };
const wait = () => { let ok = false; rig.root.traverse(o => { if (o.isMesh && o.geometry.attributes.position?.count > 500) ok = true; }); if (!ok) return setTimeout(wait, 200);
  setTimeout(() => { window.shots = () => { let still; for (let i = 0; i < 12; i++) still = step(1 / 12, {}); const fr = []; for (let i = 0; i < 24; i++) fr.push(step(1 / 12, { cheer: true })); return { still, fr }; }; }, 1500); };
wait();
</script>`;
(async () => {
  const dir = path.join(root, '_tmp'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'skinfoto.html'), page); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await (await b.newContext({ viewport: { width: 900, height: 900 } })).newPage();
  p.on('pageerror', e => console.log(e.message));
  const save = (n, u) => fs.writeFileSync(path.join(out, n), Buffer.from(u.split(',')[1], 'base64'));
  for (const k of skins) {
    await p.goto(`http://127.0.0.1:8124/_tmp/skinfoto.html?t=${k.t}&tex=${k.tex}`); await p.waitForFunction('window.shots', null, { timeout: 90000 });
    const r = await p.evaluate(() => window.shots()), n = k.t + '_' + k.id;
    save(n + '.png', r.still); r.fr.forEach((u, i) => save(`${n}.${String(i).padStart(2, '0')}.png`, u)); console.log(n);
  }
  await b.close(); fs.unlinkSync(path.join(dir, 'skinfoto.html'));
})();
