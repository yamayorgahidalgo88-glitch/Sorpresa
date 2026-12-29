// Vistas de un personaje nuevo (las 8 de la carta), sacadas de su modelo 3D. PASO 1 de 2 (el 2 es tools/fotos_personaje.py <tipo> <carpeta>).
// Uso (servidor en :8124): NODE_PATH=$(npm root -g) node tools/fotos_vistas.js <tipo> <carpeta>
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), [, , T, D] = process.argv, root = path.join(__dirname, '..', 'bestiario');
const V = { pose: [-25, 12], front: [0, 6], left: [-90, 6], right: [90, 6], iso: [-35, 30], back: [180, 6], top: [0, 70], bottom: [0, -35] };
const im = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/<script type="importmap">[\s\S]*?<\/script>/)[0], f = path.join(root, '_tmp', 'vistas' + process.pid + '.html');
fs.mkdirSync(path.dirname(f), { recursive: true }); fs.mkdirSync(D, { recursive: true });
fs.writeFileSync(f, `<!doctype html><base href="/"><body style="margin:0">${im}<canvas id=c></canvas><script type="module">
import { createCharacter, setupScene, THREE } from '/js/models.js';
const c = document.getElementById('c'), R = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(1000, 1000, false);
const S = new THREE.Scene(); setupScene(R, S, { shadows: false }); const g = createCharacter('${T}', null); S.add(g.root); const cam = new THREE.PerspectiveCamera(20, 1, .1, 50), V = ${JSON.stringify(V)};
window.go = () => { for (let i = 0; i < 40; i++) g.update(1 / 30, {}); const o = {}; for (const k in V) { const [a, e] = V[k].map(x => x * Math.PI / 180); g.root.rotation.y = -a; cam.position.set(0, .75 + 7 * Math.sin(e), 7 * Math.cos(e)); cam.lookAt(0, .75, 0); R.render(S, cam); o[k] = c.toDataURL(); } return o; };
const w = () => { let ok; g.root.traverse(o => { if (o.isSkinnedMesh) ok = 1; }); ok ? setTimeout(() => window.ok = 1, 1500) : setTimeout(w, 200); }; w();
</script>`);
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1000, height: 1000 } }); p.on('pageerror', e => console.log(e.message));
  try { await p.goto('http://127.0.0.1:8124/_tmp/' + path.basename(f)); await p.waitForFunction('window.ok', null, { timeout: 60000 }); const o = await p.evaluate(() => window.go()); for (const k in o) fs.writeFileSync(path.join(D, k + '.png'), Buffer.from(o[k].split(',')[1], 'base64')); console.log('ok'); } finally { fs.unlinkSync(f); await b.close(); } })();
