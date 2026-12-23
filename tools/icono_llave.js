// Icono 2D de una llave del laboratorio a partir de su modelo 3D (servidor en :8124 desde bestiario/).
// uso: NODE_PATH=$(npm root -g) node tools/icono_llave.js carpeta_salida historia olimpo ...   → llave_X.png (luego pasar a webp de 320)
const { chromium } = require('playwright'), fs = require('fs'), [out, ...ks] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  await p.goto('http://127.0.0.1:8124/'); await p.waitForFunction('window.__game', null, { timeout: 40000 });
  for (const k of ks) {
    const d = await p.evaluate(async k => {
      const v = [...performance.getEntriesByType('resource')].map(r => r.name).find(n => /js\/models\.js/.test(n)), { THREE, createProp, setupScene } = await import(v);
      const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(640, 640); r.setPixelRatio(1);
      const sc = new THREE.Scene(), g = createProp('llave_' + k, 1); sc.add(g, new THREE.HemisphereLight(0xffffff, 0x8877aa, 2.6)); const l = new THREE.DirectionalLight(0xffffff, 2.2); l.position.set(2, 4, 6); sc.add(l);
      for (let i = 0; i < 100; i++) { await new Promise(q => setTimeout(q, 100)); let n = 0; g.traverse(o => { if (o.isMesh) n++; }); if (n) break; }
      g.rotation.set(0, -.3, -.1); g.updateMatrixWorld(true); const bx = new THREE.Box3().setFromObject(g), c = bx.getCenter(new THREE.Vector3()), s = bx.getSize(new THREE.Vector3()), h = Math.max(s.x, s.y) * .53;
      const cam = new THREE.OrthographicCamera(c.x - h, c.x + h, c.y + h, c.y - h, .1, 50); cam.position.set(c.x, c.y, c.z + 10); await new Promise(q => setTimeout(q, 500)); r.render(sc, cam); return r.domElement.toDataURL('image/png');
    }, k);
    fs.writeFileSync(`${out}/llave_${k}.png`, Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close();
})();
