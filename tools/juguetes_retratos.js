// Retratos de la historia «Juguetes rotos»: node tools/juguetes_retratos.js <carpeta de los .glb> <carpeta de salida> [nombre]   (servidor :8124 en bestiario/)
// jokin: brazos delgaditos (los huesos de los brazos, encogidos). Fondo transparente, 700 px de alto.
const { chromium } = require('playwright'), fs = require('fs'), [dir, out, solo] = process.argv.slice(2);
const R = { jokin: { g: -16, p: 'idle' }, pesaF: { f: 'nv_pesaF', g: -14 }, pesaG: { f: 'nv_pesaG', g: -14 }, pesaP: { f: 'nv_pesaP', g: -14 }, gato_gris: { f: 'hist_gato_gris', g: -28 }, gato_negro: { f: 'hist_gato_negro', g: -28 }, gato_naranja: { f: 'hist_gato_naranja', g: -28 }, gato_blanco: { f: 'hist_gato_blanco', g: -28 }, robotT: { f: 'nv_totem', g: -14 } };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 900, height: 900 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 200)));
  await p.route('**/zz.html', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync(__dirname + '/../bestiario/index.html', 'utf8').match(/<script type="importmap">[\s\S]*?<\/script>/)[0] + '<body></body>' }));
  await p.route('**/mod/*.glb', r => { const n = r.request().url().split('/').pop(), f = `${dir}/${n}`; r.fulfill({ body: fs.readFileSync(fs.existsSync(f) ? f : __dirname + '/../bestiario/assets/models/' + n) }); });
  await p.goto('http://127.0.0.1:8124/zz.html');
  for (const [n, o] of Object.entries(R).filter(([n]) => !solo || n === solo)) {
    const d = await p.evaluate(async ([n, o]) => {
      const T = await import('three'), { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const g = await new Promise((r, j) => new GLTFLoader().load(`/mod/${o.f || n}.glb`, r, undefined, j)), S = new T.Scene(), m = g.scene; S.add(m);
      m.traverse(q => { if (q.isMesh) { const t = q.material.map; t.colorSpace = T.SRGBColorSpace; q.material = new T.MeshLambertMaterial({ map: t }); q.frustumCulled = false; } });
      if (g.animations.length) { const a = new T.AnimationMixer(m), c = g.animations.find(c => c.name === 'idle'); a.clipAction(c).play(); a.setTime(.01); }
      if (n === 'jokin') m.traverse(q => { if (/^arm/.test(q.name)) { q.scale.set(.5, .92, .5); } if (/^hand/.test(q.name)) q.scale.set(1.25, .8, 1.25); });
      m.rotation.y = o.g * Math.PI / 180; m.updateMatrixWorld(true);
      const B = new T.Box3(), v = new T.Vector3(); m.traverse(q => { if (q.isMesh) { const P = q.geometry.attributes.position; for (let i = 0; i < P.count; i += 3) { q.isSkinnedMesh ? q.getVertexPosition(i, v) : v.fromBufferAttribute(P, i); B.expandByPoint(v.applyMatrix4(q.matrixWorld)); } } });
      const c = B.getCenter(new T.Vector3()), z = B.getSize(new T.Vector3()), H = 700, W = Math.ceil(H * z.x / z.y * 1.0), r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(2); r.setSize(W, H);
      S.add(new T.HemisphereLight(0xffffff, 0xb8b0d8, 2.5)); const L = new T.DirectionalLight(0xfff4e0, 1.3); L.position.set(-2, 3, 4); S.add(L);
      const k = 1.02, cam = new T.OrthographicCamera(-z.x / 2 * k, z.x / 2 * k, z.y / 2 * k, -z.y / 2 * k, -20, 20); cam.position.set(c.x, c.y, c.z + 5); r.render(S, cam); const u = r.domElement.toDataURL('image/png'); r.dispose(); return u;
    }, [n, o]);
    fs.writeFileSync(`${out}/${n}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log(n);
  }
  await b.close();
})();
