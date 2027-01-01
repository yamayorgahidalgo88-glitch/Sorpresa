// Fotos de perfil, PASO 1 de 2: saca a cada personaje (y skin) de su modelo 3D a 1600 px. PASO 2: tools/fotos_caras.py (recorta la cara).
// Uso (servidor en :8124): NODE_PATH=$(npm root -g) node tools/fotos_caras.js <carpeta> [PARTE k/n por entorno] [tipo o tipo_skin ...]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), root = path.join(__dirname, '..', 'bestiario'), D = process.argv[2], solo = process.argv.slice(3), [pk, pn] = (process.env.PARTE || '0/1').split('/').map(Number);
const src = fs.readFileSync(path.join(root, 'js/game.js'), 'utf8'), i = src.indexOf('const SKINS = {'), blo = src.slice(i, src.indexOf('\n};', i));
const L = [...new Set([...src.matchAll(/^  (\w+): \{ name: '[^']*', cost: (\d+)/gm)].filter(m => +m[2] > 0).map(m => m[1]))].filter(t => fs.existsSync(path.join(root, 'assets/ava', t + '.webp'))).map(t => ({ n: t, t, tex: '' }));
L.push(...[...blo.matchAll(/^  (\w+): \[\{ id: '(\w+)'.*?tex: 'glb:(\w+)'/gm)].map(m => ({ n: m[1] + '_' + m[2], t: m[1], tex: 'glb:' + m[3] })));
const GIRO = { amonra: 6, ayew: 14, rix: 24, osko: 30, nelu: 10, paira: 0, peipo: -2, jess: -4, plumbo: -6 }, ALTO = { amonra: 1, peipo: -19, plumbo: 4, paira: -4, bolab: 2 };   // grados hacia un lado (por defecto -14) y altura de la cámara (7); van por el nombre exacto (tipo o tipo_skin)
const im = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/<script type="importmap">[\s\S]*?<\/script>/)[0], f = path.join(root, '_tmp', 'caras' + process.pid + '.html');
fs.mkdirSync(path.dirname(f), { recursive: true }); fs.mkdirSync(D, { recursive: true });
fs.writeFileSync(f, `<!doctype html><base href="/"><body style="margin:0">${im}<canvas id=c></canvas><script type="module">
import { createCharacter, setupScene, THREE } from '/js/models.js';
const q = new URLSearchParams(location.search), c = document.getElementById('c'), R = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(1600, 1600, false);
const S = new THREE.Scene(); setupScene(R, S, { shadows: false }); const g = createCharacter(q.get('t'), q.get('tex') || null); S.add(g.root);
const cam = new THREE.PerspectiveCamera(20, 1, .1, 50), a = +q.get('g') * Math.PI / 180, e = +q.get('e') * Math.PI / 180; cam.position.set(0, .85 + 7.4 * Math.sin(e), 7.4 * Math.cos(e)); cam.lookAt(0, .85, 0); g.root.rotation.y = -a;
window.go = () => { for (let i = 0; i < 40; i++) { g.jug = null; g.update(1 / 30, {}); } R.render(S, cam); return c.toDataURL(); };
const w = () => { let ok; g.root.traverse(o => { if (o.isMesh && o.geometry.attributes.position?.count > 500) ok = 1; }); ok ? setTimeout(() => window.ok = 1, 900) : setTimeout(w, 150); }; w();
</script>`);
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 800, height: 800 } }); p.on('pageerror', e => console.log(e.message));
  for (const k of L.filter(k => !solo.length || solo.includes(k.n)).filter((_, j) => j % pn === pk)) { try { await p.goto(`http://127.0.0.1:8124/_tmp/${path.basename(f)}?t=${k.t}&tex=${k.tex}&g=${GIRO[k.n] ?? -14}&e=${ALTO[k.n] ?? 7}`); await p.waitForFunction('window.ok', null, { timeout: 30000 }); fs.writeFileSync(path.join(D, k.n + '.png'), Buffer.from((await p.evaluate(() => window.go())).split(',')[1], 'base64')); } catch (e) { console.log('FALLO', k.n, e.message.slice(0, 80)); } }
  fs.unlinkSync(f); await b.close(); console.log('fin', pk); })();
